import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { redirectUri, type ClientApp } from "../lib/clients";
import { createKeeperLife, deleteKeeperLife, listKeeperLives, MAX_LIVES } from "../lib/lives";
import { BROKER, BROKER_ENV, Browser, choose, createBroker, Network, pkce, type Broker, type Identity } from "./harness";

const HEIDI: ClientApp = { id: "heidi", name: "Heidi", origin: "http://localhost:4201" };
const LOKI: ClientApp = { id: "loki", name: "Loki", origin: "http://localhost:4202" };

const KEEPER_GH: Identity = { id: "9001", login: "cato", name: "Cato", email: "cato@example.ch" };
const KEEPER_DISCORD: Identity = { id: "9002", login: "cato_d", name: "Cato D", email: "alt@example.ch" };

const network = new Network();
let broker: Broker;

beforeAll(async () => {
  network.install();
  broker = await createBroker(network, [HEIDI, LOKI]);
});
afterAll(() => network.uninstall());

async function oidcSubject(
  provider: "github" | "discord",
  who: Identity,
  app: ClientApp = HEIDI,
): Promise<string> {
  const browser = new Browser(network);
  const discovery = await (await fetch(`${BROKER}/.well-known/openid-configuration`)).json();
  const { verifier, challenge } = pkce();
  const authorize = new URL(discovery.authorization_endpoint);
  authorize.search = new URLSearchParams({
    response_type: "code",
    client_id: app.id,
    redirect_uri: redirectUri(app),
    scope: "openid profile email",
    state: "s",
    code_challenge: challenge,
    code_challenge_method: "S256",
  }).toString();
  const login = await browser.follow(authorize.toString(), () => false);
  const started = await choose(browser, login.url, provider);
  const back = network.upstreams.approve(started.headers.get("location")!, who);
  const done = await browser.follow(back, (u) => u.origin === app.origin);
  const code = new URL(done.url).searchParams.get("code")!;
  const tokens = await (
    await fetch(discovery.token_endpoint, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri(app),
        client_id: app.id,
        client_secret: broker.secrets.get(app.id)!,
        code_verifier: verifier,
      }).toString(),
    })
  ).json();
  const payload = JSON.parse(Buffer.from(tokens.id_token.split(".")[1], "base64url").toString());
  return payload.sub;
}

describe("explicit root-keeper linking and heteronym lives", () => {
  it("links GitHub and Discord onto one keeper so both issue the exact same pairwise subject", async () => {
    const browser = new Browser(network);

    // 1. Direct sign-in via GitHub lands on /account.
    const directStart = await browser.request(`${BROKER}/start`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: BROKER },
      body: new URLSearchParams({ provider: "github", mode: "direct" }).toString(),
    });
    expect(directStart.status).toBe(303);
    const ghCallback = network.upstreams.approve(directStart.headers.get("location")!, KEEPER_GH);
    const ghDone = await browser.follow(ghCallback, (u) => u.pathname === "/account");
    expect(new URL(ghDone.url).pathname).toBe("/account");

    // 2. Attempting to unlink the only provider is refused (never locks out).
    const refuseUnlink = await browser.request(`${BROKER}/account/unlink`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: BROKER },
      body: new URLSearchParams({ provider: "github" }).toString(),
    });
    expect(refuseUnlink.status).toBe(303);
    expect(refuseUnlink.headers.get("location")).toContain("error=last_provider");

    // 3. Explicitly link Discord onto the signed-in keeper.
    const linkStart = await browser.request(`${BROKER}/start`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: BROKER },
      body: new URLSearchParams({ provider: "discord", mode: "link" }).toString(),
    });
    expect(linkStart.status).toBe(303);
    const discCallback = network.upstreams.approve(linkStart.headers.get("location")!, KEEPER_DISCORD);
    const discDone = await browser.follow(discCallback, (u) => u.pathname === "/account");
    expect(discDone.url).toContain("linked=discord");

    // 4. Signing into Heidi with GitHub OR Discord now yields the EXACT same pairwise sub!
    const subViaGitHub = await oidcSubject("github", KEEPER_GH, HEIDI);
    const subViaDiscord = await oidcSubject("discord", KEEPER_DISCORD, HEIDI);
    expect(subViaDiscord).toBe(subViaGitHub);

    // 5. Unlinking Discord succeeds now that GitHub remains.
    const okUnlink = await browser.request(`${BROKER}/account/unlink`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: BROKER },
      body: new URLSearchParams({ provider: "discord" }).toString(),
    });
    expect(okUnlink.status).toBe(303);
    expect(okUnlink.headers.get("location")).toContain("unlinked=discord");
  });

  it("manages heteronym lives with unique unlinkable pairwise subjects per app and ownership isolation", async () => {
    const users = await broker.db.client.query<{ id: string }>(`select id from "user" limit 1`);
    const keeperId = users.rows[0]!.id;
    await broker.db.client.query(
      `insert into "user" (id, name, email) values ('other_keeper', 'Other', 'other@signin.invalid')`,
    );

    const studio = await createKeeperLife(broker.db.db, keeperId, {
      name: "Zurich Studio",
      kind: "organization",
      note: "Public studio",
    });
    const bot = await createKeeperLife(broker.db.db, keeperId, {
      name: "Research Bot",
      kind: "agent",
    });
    expect(studio.ok).toBe(true);
    expect(bot.ok).toBe(true);

    const lives = await listKeeperLives(
      broker.db.db,
      keeperId,
      BROKER_ENV.SIGNIN_PAIRWISE_SECRET,
      [HEIDI, LOKI],
    );
    expect(lives).toHaveLength(3);
    expect(lives[0]!.isRoot).toBe(true);

    // Every (life, app) pairwise subject is distinct and unlinkable.
    const allSubs = lives.flatMap((l) => l.subjects.map((s) => s.sub));
    expect(new Set(allSubs).size).toBe(6);

    // Another keeper cannot delete our life.
    if (studio.ok) {
      expect(await deleteKeeperLife(broker.db.db, "other_keeper", studio.id)).toBe(false);
      expect(await deleteKeeperLife(broker.db.db, keeperId, studio.id)).toBe(true);
    }

    // Invalid names/kinds are refused.
    expect(await createKeeperLife(broker.db.db, keeperId, { name: "   " })).toEqual({
      ok: false,
      error: "invalid_name",
    });
    expect(await createKeeperLife(broker.db.db, keeperId, { name: "Ok", kind: "invalid" })).toEqual({
      ok: false,
      error: "invalid_kind",
    });

    // Limit enforced cleanly.
    for (let i = 1; i < MAX_LIVES; i++) {
      const r = await createKeeperLife(broker.db.db, keeperId, { name: `Life ${i}` });
      expect(r.ok).toBe(true);
    }
    expect(await createKeeperLife(broker.db.db, keeperId, { name: "Too many" })).toEqual({
      ok: false,
      error: "limit_reached",
    });
  });

  it("deletes a duplicate keeper cleanly so its provider can then be linked onto another keeper", async () => {
    const dupIdentity: Identity = { id: "9099", login: "dup_d", name: "Dup", email: "dup@example.ch" };
    const dupBrowser = new Browser(network);

    // 1. User accidentally creates a separate keeper via Discord.
    const startDup = await dupBrowser.request(`${BROKER}/start`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: BROKER },
      body: new URLSearchParams({ provider: "discord", mode: "direct" }).toString(),
    });
    const dupCb = network.upstreams.approve(startDup.headers.get("location")!, dupIdentity);
    const dupDone = await dupBrowser.follow(dupCb, (u) => u.pathname === "/account");
    expect(new URL(dupDone.url).pathname).toBe("/account");

    // 2. Deleting without explicit confirmation is refused.
    const refuseDel = await dupBrowser.request(`${BROKER}/account/delete`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: BROKER },
      body: new URLSearchParams({}).toString(),
    });
    expect(refuseDel.status).toBe(303);
    expect(refuseDel.headers.get("location")).toContain("error=delete_confirm");

    // 3. Deleting with confirm=yes removes the duplicate keeper and clears cookies.
    const okDel = await dupBrowser.request(`${BROKER}/account/delete`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: BROKER },
      body: new URLSearchParams({ confirm: "yes" }).toString(),
    });
    expect(okDel.status).toBe(303);
    expect(okDel.headers.get("location")).toContain("deleted=1");

    // 4. Primary GitHub keeper can now link that exact Discord identity cleanly!
    const primaryBrowser = new Browser(network);
    const startPrimary = await primaryBrowser.request(`${BROKER}/start`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: BROKER },
      body: new URLSearchParams({ provider: "github", mode: "direct" }).toString(),
    });
    const primaryCb = network.upstreams.approve(startPrimary.headers.get("location")!, KEEPER_GH);
    await primaryBrowser.follow(primaryCb, (u) => u.pathname === "/account");

    const linkNow = await primaryBrowser.request(`${BROKER}/start`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: BROKER },
      body: new URLSearchParams({ provider: "discord", mode: "link" }).toString(),
    });
    const linkCb = network.upstreams.approve(linkNow.headers.get("location")!, dupIdentity);
    const linked = await primaryBrowser.follow(linkCb, (u) => u.pathname === "/account");
    expect(linked.url).toContain("linked=discord");
  });
});
