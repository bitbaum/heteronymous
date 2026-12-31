import { authBucket, authLimits } from "@bitbaum/accountkit/auth";
import { clientIp, toHeaders } from "@bitbaum/limitkit";
import { makeSignature } from "better-auth/crypto";
import type { SigninAuth } from "./auth";
import {
  cleanupKeeperShadowSessions,
  cleanupKeeperShadowUsers,
  createKeeperLife,
  ensureShadowLifeUser,
  findKeeperLife,
  isShadowUserId,
} from "./lives";
import { upstreamById, withoutClaimsRequest } from "./upstreams";

type Env = Record<string, string | undefined>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- works with pg and pglite drizzle instances
type Db = any;

/**
 * Every HTTP path the service answers, framework-free: Next's route handlers
 * delegate here, and the tests drive it with plain Requests.
 *
 *   /.well-known/openid-configuration      discovery (issuer = SIGNIN_URL)
 *   /.well-known/oauth-authorization-server the same, RFC 8414
 *   /start                                 POST from the sign-in page: begin a provider
 *   /api/providers                         the providers switched on (a Next route, lib/upstreams.ts)
 *   /api/auth/oauth2/authorize | token | userinfo | end-session
 *   /api/auth/jwks                         the id_token signing keys
 *   /api/auth/callback/<provider>          where each provider sends people back
 */

/** App servers call these with client credentials; they share the box's one IP. */
const SERVER_TO_SERVER = new Set(["/oauth2/token", "/oauth2/userinfo", "/jwks", "/oauth2/introspect", "/oauth2/revoke"]);

function tooMany(retryAfterSeconds: number, headers: HeadersInit): Response {
  return Response.json(
    { error: "rate_limited", retryAfterSeconds },
    { status: 429, headers: { ...headers, "Cache-Control": "no-store" } },
  );
}

function limited(request: Request, bucket: "credential" | "auth"): Response | null {
  const key = `${bucket}:${clientIp(request.headers, { trustedProxies: 1 })}`;
  const result = authLimits[bucket].check(key);
  return result.allowed
    ? null
    : tooMany(result.retryAfterSeconds, toHeaders(result) as HeadersInit);
}

async function metadata(body: unknown): Promise<Response> {
  if (body instanceof Response) return body;
  return Response.json(body, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}

/**
 * Verify that a mutating form POST originates from this service's own origin.
 */
function sameOriginPost(origin: string, request: Request): boolean {
  const from = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  return from === origin && (!site || site === "same-origin");
}

function redirectWithCookies(location: string, source: Response): Response {
  const headers = new Headers({ Location: location, "Cache-Control": "no-store" });
  for (const cookie of source.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}

/**
 * The sign-in page posts here:
 * - OIDC app flow: `provider` + signed `oauth_query` (resumes app's authorize request).
 * - Direct Heteronymous sign-in: `provider` + `mode=direct` (lands on `/account`).
 * - Explicit root-keeper link: `provider` + `mode=link` while signed in (attaches
 *   another provider to this keeper so Google, GitHub, Discord, etc. share one root).
 */
async function start(
  auth: SigninAuth,
  env: Env,
  origin: string,
  request: Request,
): Promise<Response> {
  // Behind Caddy the request's own URL is the internal one; every redirect
  // is built from the public origin.
  const problem = (error: string) =>
    Response.redirect(`${origin}/problem?error=${encodeURIComponent(error)}`, 303);
  if (!sameOriginPost(origin, request)) return problem("start_failed");

  const form = await request.formData().catch(() => null);
  const provider = String(form?.get("provider") ?? "");
  const oauthQuery = String(form?.get("oauth_query") ?? "");
  const mode = String(form?.get("mode") ?? "");

  if (!upstreamById(provider, env)) return problem("unknown_provider");

  // Explicit linking of an additional provider to the signed-in keeper.
  if (!oauthQuery && mode === "link") {
    const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
    if (!session?.user) return Response.redirect(`${origin}/`, 303);
    let response: Response;
    try {
      response = await auth.api.linkSocialAccount({
        body: {
          provider,
          callbackURL: `/account?linked=${encodeURIComponent(provider)}`,
          errorCallbackURL: "/account?error=link_failed",
        },
        headers: request.headers,
        asResponse: true,
      });
    } catch {
      return Response.redirect(`${origin}/account?error=link_failed`, 303);
    }
    const answer = (await response.json().catch(() => null)) as { url?: string } | null;
    if (!response.ok || !answer?.url) {
      return Response.redirect(`${origin}/account?error=link_failed`, 303);
    }
    return redirectWithCookies(withoutClaimsRequest(answer.url), response);
  }

  // Direct sign-in to Heteronymous's own keeper dashboard.
  if (!oauthQuery && mode === "direct") {
    let response: Response;
    try {
      response = await auth.api.signInSocial({
        body: {
          provider,
          callbackURL: "/account",
          errorCallbackURL: "/problem",
        },
        headers: request.headers,
        asResponse: true,
      });
    } catch {
      return problem("start_failed");
    }
    const answer = (await response.json().catch(() => null)) as { url?: string } | null;
    if (!response.ok || !answer?.url) return problem("start_failed");
    return redirectWithCookies(withoutClaimsRequest(answer.url), response);
  }

  if (!oauthQuery) return problem("unknown_provider");

  // `oauth_query` is read by oauth-provider's hook on this endpoint (it checks
  // the signature); the core body type does not name it.
  const body = { provider, callbackURL: "/", errorCallbackURL: "/problem", oauth_query: oauthQuery };
  let response: Response;
  try {
    response = await auth.api.signInSocial({
      body: body as { provider: string; callbackURL: string; errorCallbackURL: string },
      headers: request.headers,
      asResponse: true,
    });
  } catch {
    return problem("start_failed");
  }
  const answer = (await response.json().catch(() => null)) as { url?: string } | null;
  if (!response.ok || !answer?.url) return problem("start_failed");
  return redirectWithCookies(withoutClaimsRequest(answer.url), response);
}

/** Unlink one provider from the signed-in keeper; never allows removing the last way in. */
async function unlinkProvider(
  auth: SigninAuth,
  origin: string,
  request: Request,
): Promise<Response> {
  if (!sameOriginPost(origin, request)) {
    return Response.redirect(`${origin}/account?error=unlink_failed`, 303);
  }
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  if (!session?.user) return Response.redirect(`${origin}/`, 303);
  const form = await request.formData().catch(() => null);
  const provider = String(form?.get("provider") ?? "").trim();
  const accountId = String(form?.get("account_id") ?? "").trim();
  if (!provider) return Response.redirect(`${origin}/account?error=unlink_failed`, 303);

  const accounts = await auth.api
    .listUserAccounts({ headers: request.headers })
    .catch(() => []);
  if (!Array.isArray(accounts) || accounts.length < 2) {
    return Response.redirect(`${origin}/account?error=last_provider`, 303);
  }
  const target = accounts.find(
    (a) =>
      (accountId && (a.id === accountId || a.accountId === accountId)) ||
      (!accountId && a.providerId === provider),
  );
  if (!target) return Response.redirect(`${origin}/account?error=unlink_failed`, 303);
  try {
    await auth.api.unlinkAccount({
      body: { accountId: target.id },
      headers: request.headers,
    });
  } catch {
    return Response.redirect(`${origin}/account?error=unlink_failed`, 303);
  }
  return Response.redirect(`${origin}/account?unlinked=${encodeURIComponent(target.providerId)}`, 303);
}

async function signOutKeeper(
  auth: SigninAuth,
  db: Db,
  origin: string,
  request: Request,
): Promise<Response> {
  if (!sameOriginPost(origin, request)) return Response.redirect(`${origin}/`, 303);
  try {
    if (db) {
      const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
      if (session?.user?.id) {
        await cleanupKeeperShadowSessions(db, session.user.id).catch(() => {});
      }
    }
    const response = await auth.api.signOut({
      headers: request.headers,
      asResponse: true,
    });
    return redirectWithCookies(`${origin}/`, response);
  } catch {
    return Response.redirect(`${origin}/`, 303);
  }
}

/**
 * Permanently delete the signed-in keeper, its linked provider rows, sessions
 * and heteronym lives (requires explicit `confirm=yes` and same-origin POST).
 * Useful both for full data deletion and for clearing an accidental duplicate
 * keeper so its provider can be connected onto the primary keeper.
 */
async function deleteKeeper(
  auth: SigninAuth,
  db: Db,
  origin: string,
  request: Request,
): Promise<Response> {
  if (!sameOriginPost(origin, request)) {
    return Response.redirect(`${origin}/account?error=delete_failed`, 303);
  }
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  if (!session?.user) return Response.redirect(`${origin}/`, 303);
  const form = await request.formData().catch(() => null);
  if (String(form?.get("confirm") ?? "") !== "yes") {
    return Response.redirect(`${origin}/account?error=delete_confirm`, 303);
  }
  const keeperId = session.user.id;
  try {
    const response = await auth.api.deleteUser({
      body: {},
      headers: request.headers,
      asResponse: true,
    });
    if (!response.ok) return Response.redirect(`${origin}/account?error=delete_failed`, 303);
    if (db) await cleanupKeeperShadowUsers(db, keeperId).catch(() => {});
    return redirectWithCookies(`${origin}/?deleted=1`, response);
  } catch {
    return Response.redirect(`${origin}/account?error=delete_failed`, 303);
  }
}

/**
 * Completes an OIDC postLogin life selection (`/choose-life`).
 *
 * - Empty `life_id` continues as the keeper's root life (exact pinned root `sub`).
 * - A verified `life_<uuid>` owned by this keeper continues via a server-only
 *   shadow session for `${keeperId}|persona|${lifeId}`, issuing the exact
 *   unlinkable pairwise `sub` without ever changing the browser's root cookie.
 */
async function chooseLife(
  auth: SigninAuth,
  db: Db,
  origin: string,
  request: Request,
): Promise<Response> {
  const problem = (error: string) =>
    Response.redirect(`${origin}/problem?error=${encodeURIComponent(error)}`, 303);
  if (!sameOriginPost(origin, request)) return problem("start_failed");

  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  if (!session?.user || isShadowUserId(session.user.id)) {
    return Response.redirect(`${origin}/#sign-in`, 303);
  }

  const form = await request.formData().catch(() => null);
  const oauthQuery = String(form?.get("oauth_query") ?? "");
  let lifeId = String(form?.get("life_id") ?? "").trim();
  const createName = String(form?.get("create_name") ?? "").trim();
  const createKind = String(form?.get("create_kind") ?? "human").trim();
  const createNote = String(form?.get("create_note") ?? "").trim();
  if (!oauthQuery) return problem("start_failed");

  const continueHeaders = new Headers({
    accept: "application/json",
    "content-type": "application/json",
    origin,
  });

  if (createName) {
    if (!db) return problem("life_failed");
    const created = await createKeeperLife(db, session.user.id, {
      name: createName,
      kind: createKind,
      note: createNote || null,
    });
    if (!created.ok) {
      return Response.redirect(
        `${origin}/choose-life?${oauthQuery}&life_error=${encodeURIComponent(created.error)}`,
        303,
      );
    }
    lifeId = created.id;
  }

  if (!lifeId) {
    const cookie = request.headers.get("cookie");
    if (cookie) continueHeaders.set("cookie", cookie);
  } else {
    if (!db) return problem("life_failed");
    const owned = await findKeeperLife(db, session.user.id, lifeId);
    if (!owned) return problem("life_failed");
    const shadowUserId = await ensureShadowLifeUser(db, session.user.id, owned.id, session.user.email);
    const ctx = await auth.$context;
    const shadowSession = await ctx.internalAdapter.createSession(shadowUserId);
    const sig = await makeSignature(shadowSession.token, ctx.secret);
    const signedCookie = encodeURIComponent(`${shadowSession.token}.${sig}`);
    continueHeaders.set("cookie", `${ctx.authCookies.sessionToken.name}=${signedCookie}`);
  }

  let response: Response;
  try {
    response = await auth.handler(
      new Request(`${origin}/api/auth/oauth2/continue`, {
        method: "POST",
        headers: continueHeaders,
        body: JSON.stringify({ postLogin: true, oauth_query: oauthQuery }),
      }),
    );
  } catch {
    return problem("life_failed");
  }
  const answer = (await response.json().catch(() => null)) as { url?: string } | null;
  if (!response.ok || !answer?.url) return problem("life_failed");
  // Never forward shadow session cookies to the browser; keep the browser on the root keeper.
  return new Response(null, {
    status: 303,
    headers: { Location: answer.url, "Cache-Control": "no-store" },
  });
}

export function createSigninHandler(auth: SigninAuth, env: Env = process.env, db?: Db) {
  const origin = new URL(String(auth.options.baseURL)).origin;
  return async function handle(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/.well-known/openid-configuration")
      return metadata(await auth.api.getOpenIdConfig({ headers: request.headers }));
    if (pathname === "/.well-known/oauth-authorization-server")
      return metadata(await auth.api.getOAuthServerConfig({ headers: request.headers }));
    if (pathname === "/start" && request.method === "POST")
      return limited(request, "credential") ?? start(auth, env, origin, request);
    if (pathname === "/choose-life/select" && request.method === "POST")
      return limited(request, "credential") ?? chooseLife(auth, db, origin, request);
    if (pathname === "/account/unlink" && request.method === "POST")
      return limited(request, "credential") ?? unlinkProvider(auth, origin, request);
    if (pathname === "/account/sign-out" && request.method === "POST")
      return limited(request, "auth") ?? signOutKeeper(auth, db, origin, request);
    if (pathname === "/account/delete" && request.method === "POST")
      return limited(request, "credential") ?? deleteKeeper(auth, db, origin, request);
    if (pathname.startsWith("/api/auth/")) {
      const path = pathname.slice("/api/auth".length);
      if (!SERVER_TO_SERVER.has(path)) {
        const bucket = authBucket(path) === "credential" ? "credential" : "auth";
        const refused = limited(request, bucket);
        if (refused) return refused;
      }
      return auth.handler(request);
    }
    return new Response("Not found", { status: 404 });
  };
}
