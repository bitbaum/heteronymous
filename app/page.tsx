import type { CSSProperties } from "react";
import { headers } from "next/headers";
import { COPY, fill, listOf, pickLangFor } from "@/lib/copy";
import { clientApp } from "@/lib/clients";
import { isAliasHost, readConfig } from "@/lib/config";
import {
  allWaysHref,
  hintedUpstream,
  requestingClientId,
  signedOAuthQuery,
  toSearchParams,
  type PageSearchParams,
} from "@/lib/login";
import { enabledUpstreams } from "@/lib/upstreams";
import { getAuth } from "@/lib/server";
import { CAPABILITY_GROUPS, COMPARISON_ROWS, WHY_PILLARS } from "@/lib/showcase";
import { PairwiseDemo } from "./PairwiseDemo";

export const dynamic = "force-dynamic";

const GUARANTEES = [
  {
    title: "One keeper, many full lives",
    body: "Hold separate identities for yourself, a studio, a pen name, an AI agent or a robot — each a full account that can even converse with your other lives.",
  },
  {
    title: "Pairwise IDs, never a master number",
    body: "Every app receives an HMAC-SHA256 subject scoped to its host and your active life. Two apps comparing databases cannot tell they hold the same keeper.",
  },
  {
    title: "Connect providers once, never silently",
    body: "Link Google, GitHub, Discord, passkeys and email explicitly on your root keeper. Signed-out logins never silently merge accounts by email.",
  },
  {
    title: "Zero personal data collected",
    body: "Upstream providers are asked only who signed in — never your legal name, email, or avatar. What is not stored cannot be leaked or demanded.",
  },
  {
    title: "Atomic handovers & clean independence",
    body: "Hand an identity over to someone else with a single-use SHA-256 link that strips all prior sessions and keeper links before assigning their address.",
  },
  {
    title: "One package for every product",
    body: "Powered by open-source @bitbaum/accountkit (MIT) on Drizzle and Postgres: passkeys, 2FA, Lightning login, device pairing, and heteronym circles.",
  },
] as const;

/**
 * Dual-purpose entry:
 * 1. When reached from an app's OAuth authorize redirect (`oauth_query` present):
 *    renders the focused, app-branded sign-in step (zero JS required).
 * 2. When visited directly: renders the Heteronymous public landing page,
 *    direct keeper sign-in, and interactive pairwise proof playground.
 */
export default async function Home({ searchParams }: { searchParams: Promise<PageSearchParams> }) {
  const params = await searchParams;
  const reqHeaders = await headers();
  const lang = pickLangFor(params.ui_locales, reqHeaders.get("accept-language"));
  const t = COPY[lang];
  const query = signedOAuthQuery(params);
  const app = clientApp(requestingClientId(params));
  const upstreams = enabledUpstreams(process.env);
  const hinted = hintedUpstream(params, upstreams);
  const shown = hinted ? [hinted] : upstreams;
  const sig = String(toSearchParams(params).get("sig") ?? "")
    .replace(/[^A-Za-z0-9_-]/g, "")
    .slice(0, 32);

  if (!query || !app) {
    const config = readConfig(process.env);
    const reqHost = reqHeaders.get("x-forwarded-host") || reqHeaders.get("host");
    const onAliasHost = isAliasHost(reqHost, config.url);
    let signedIn = false;
    if (!onAliasHost) {
      try {
        const auth = await getAuth();
        const session = await auth.api.getSession({ headers: reqHeaders });
        signedIn = Boolean(session?.user);
      } catch {
        signedIn = false;
      }
    }

    const deletedParam = params.deleted === "1";

    return (
      <main className="het-page" lang={lang}>
        <header className="het-nav">
          <a href="/" className="het-wordmark">
            Heteronymous
          </a>
          <nav className="het-nav-links" aria-label="Primary">
            <a href="#playground">Playground</a>
            <a href="#why">Why heteronymity</a>
            <a href="#capabilities">AccountKit</a>
            <a href="#compare">Compare</a>
            <a href="/privacy">{t.privacy}</a>
            {signedIn && (
              <a href="/account" className="het-nav-cta">
                Your lives
              </a>
            )}
          </nav>
        </header>

        {deletedParam && (
          <p className="het-banner het-banner-ok" role="status">
            Keeper deleted. Its sign-in providers are free to connect onto your main keeper.
          </p>
        )}

        <section className="het-hero">
          <div className="het-hero-copy">
            <span className="het-kicker">Open-source identity · @bitbaum/accountkit</span>
            <h1>{t.landingTitle}</h1>
            <p className="het-lead">{t.landingBody}</p>
            <div className="het-hero-actions">
              {signedIn ? (
                <a href="/account" className="het-btn-primary">
                  Manage your lives &amp; linked sign-ins →
                </a>
              ) : (
                <a href="#sign-in" className="het-btn-primary">
                  Connect your sign-in methods
                </a>
              )}
              <a href="#playground" className="het-btn-secondary">
                Try pairwise IDs live
              </a>
            </div>
          </div>

          <aside id="sign-in" className="het-card het-auth-card" aria-label="Keeper access">
            {signedIn ? (
              <div className="het-stack">
                <h2>Keeper session active</h2>
                <p className="het-muted">
                  Link Google, GitHub and other providers once, or create independent lives with
                  unlinkable per-app identifiers.
                </p>
                <a href="/account" className="het-btn-primary">
                  Open keeper dashboard →
                </a>
                <form method="post" action="/account/sign-out">
                  <button type="submit" className="het-btn-quiet">
                    Sign out
                  </button>
                </form>
              </div>
            ) : (
              <div className="het-stack">
                <h2>Sign in to your keeper</h2>
                <p className="het-muted">
                  Sign in once to connect Google, GitHub and other methods to one root, and manage
                  your heteronyms.
                </p>
                {onAliasHost ? (
                  <>
                    <a href={`${config.url}/#sign-in`} className="het-btn-primary">
                      Open keeper sign-in →
                    </a>
                    <p className="het-note">
                      Sign-in runs on the active OIDC issuer origin so existing provider callbacks
                      stay uninterrupted.
                    </p>
                  </>
                ) : upstreams.length === 0 ? (
                  <p className="het-note">
                    No upstream OAuth provider is configured in this environment yet. Use the live
                    playground below or start from a connected bitbaum app.
                  </p>
                ) : (
                  <div className="providers">
                    {upstreams.map((u) => (
                      <form key={u.id} method="post" action="/start">
                        <input type="hidden" name="provider" value={u.id} />
                        <input type="hidden" name="mode" value="direct" />
                        <button type="submit" className="acct-auth-button-quiet">
                          {fill(t.continueWith, { provider: u.label })}
                        </button>
                      </form>
                    ))}
                  </div>
                )}
              </div>
            )}
          </aside>
        </section>

        <section id="playground" className="het-section">
          <PairwiseDemo />
        </section>

        <section id="why" className="het-section" aria-labelledby="why-heading">
          <span className="het-kicker">Why heteronymity now</span>
          <h2 id="why-heading">One master ID breaks human privacy — and the agentic era</h2>
          <p className="het-lead het-section-lead">
            The internet was built on an unspoken assumption: one person, one email, one profile
            everywhere. That assumption is failing humans and makes no sense at all once you also
            run studios, AI agents and robots.
          </p>
          <div className="het-pillars">
            {WHY_PILLARS.map((pillar) => (
              <article key={pillar.number} className="het-pillar">
                <span className="het-pillar-num">{pillar.number}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="capabilities" className="het-section" aria-labelledby="caps-heading">
          <span className="het-kicker">Powered by @bitbaum/accountkit</span>
          <h2 id="caps-heading">Every sign-in method and every edge case, in one package</h2>
          <p className="het-lead het-section-lead">
            Built on top of Better Auth, Drizzle ORM and Postgres so every product shares the exact
            same battle-tested sign-in, recovery, passkey, 2FA, linking and heteronym experience.
          </p>
          <div className="het-caps-grid">
            {CAPABILITY_GROUPS.map((group) => (
              <article key={group.title} className="het-cap-card">
                <span className="het-kicker">{group.kicker}</span>
                <h3>{group.title}</h3>
                <ul className="het-check-list">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="compare" className="het-section" aria-labelledby="compare-heading">
          <span className="het-kicker">How it compares</span>
          <h2 id="compare-heading">Heteronymous + AccountKit vs. mainstream auth platforms</h2>
          <p className="het-lead het-section-lead">
            We build directly on open-source Better Auth for low-level primitives and add what no
            hosted auth vendor ships: a zero-PII pairwise OIDC broker, native heteronym circles,
            atomic handovers, and 8-language ready-to-ship screens.
          </p>
          <div className="het-table-wrap" role="region" aria-label="Competitor comparison">
            <table className="het-table">
              <thead>
                <tr>
                  <th scope="col">Capability</th>
                  <th scope="col" className="het-col-ours">Heteronymous + AccountKit</th>
                  <th scope="col">Clerk</th>
                  <th scope="col">Auth0</th>
                  <th scope="col">Supabase Auth</th>
                  <th scope="col">Better Auth (raw)</th>
                  <th scope="col">Auth.js / NextAuth</th>
                  <th scope="col">Keycloak</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <th scope="row">{row.feature}</th>
                    <td className="het-col-ours">{row.heteronymous}</td>
                    <td>{row.clerk}</td>
                    <td>{row.auth0}</td>
                    <td>{row.supabase}</td>
                    <td>{row.betterAuth}</td>
                    <td>{row.authjs}</td>
                    <td>{row.keycloak}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="het-note het-table-note">
            Based on each platform’s default documented architecture and public tiers. Hosted
            vendors remain strong choices when you specifically need managed enterprise SAML/SCIM
            (Auth0) or turnkey SaaS org billing widgets (Clerk).
          </p>
        </section>

        <section className="het-section" aria-labelledby="guarantees-heading">
          <span className="het-kicker">Security guarantees</span>
          <h2 id="guarantees-heading">Built so no database can track you across apps</h2>
          <div className="het-grid">
            {GUARANTEES.map((item) => (
              <article key={item.title} className="het-feature">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="het-section het-dev" aria-labelledby="dev-heading">
          <div>
            <span className="het-kicker">For builders</span>
            <h2 id="dev-heading">Drop into any Postgres + Next.js app in five lines</h2>
            <p className="het-muted">
              Every bitbaum product runs on <code>@bitbaum/accountkit</code>: passkey autofill,
              clear sign-in guidance, TOTP 2FA, magic links + 6-digit codes, Lightning login,
              device pairing, step-up freshness, and one-click heteronym switching.
            </p>
            <div className="het-hero-actions">
              <a
                href="https://bitbaum.orangecat.ch/packages/accountkit/"
                className="het-btn-secondary"
              >
                Package page →
              </a>
              <a
                href="https://github.com/bitbaum/kits/tree/main/packages/accountkit"
                className="het-btn-secondary"
              >
                Source on GitHub
              </a>
            </div>
          </div>
          <pre className="het-code-block">
            <code>{`import { createAuthRuntime } from "@bitbaum/accountkit/auth/next";

export const { GET, POST, getSession } = createAuthRuntime({
  site: {
    url: "https://app.example.ch",
    title: "Example",
    slug: "example",
  },
  identify: "clear",
  heteronyms: { run },
  mail,
  getDatabase,
  isDatabaseConfigured,
});`}</code>
          </pre>
        </section>

        <footer className="het-footer">
          <span>Heteronymous · Identity without a master number</span>
          <div className="het-footer-links">
            <a href="/privacy">{t.privacy}</a>
            <a href="https://bitbaum.orangecat.ch/packages/accountkit/">@bitbaum/accountkit</a>
            <a href="https://github.com/bitbaum">bitbaum</a>
          </div>
        </footer>
      </main>
    );
  }

  // OAuth app sign-in flow: app-branded card, unchanged protocol.
  const style = app.accent ? ({ "--client-accent": app.accent } as CSSProperties) : undefined;
  return (
    <main className="signin" style={style} lang={lang}>
      <header className="client">
        {app.logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- another origin's icon, no optimiser
          <img className="client-logo" src={app.logo} alt="" width={40} height={40} />
        ) : (
          <span className="client-logo client-letter" aria-hidden="true">
            {app.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="client-name">{app.name}</span>
      </header>
      <h1>{fill(t.continueTo, { app: app.name })}</h1>
      <p>{fill(t.identifierNote, { app: app.name })}</p>
      {upstreams.length === 0 ? (
        <p>{fill(t.noProvider, { app: app.name })}</p>
      ) : (
        <div className="providers">
          {shown.map((u) => (
            <form key={u.id} method="post" action="/start" id={hinted ? "hinted" : undefined}>
              <input type="hidden" name="provider" value={u.id} />
              <input type="hidden" name="oauth_query" value={query} />
              <button type="submit" className="acct-auth-button-quiet">
                {fill(t.continueWith, { provider: u.label })}
              </button>
            </form>
          ))}
          {hinted ? (
            <>
              {upstreams.length > 1 && (
                <p className="small">
                  <a href={allWaysHref(params)}>{t.otherWays}</a>
                </p>
              )}
              <script
                dangerouslySetInnerHTML={{
                  __html: `(function(){var k="hinted:${sig}";try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1")}catch(e){}document.getElementById("hinted").submit()})()`,
                }}
              />
            </>
          ) : (
            <p className="note">
              {fill(t.sharedNameNote, {
                app: app.name,
                providers: listOf(
                  lang,
                  upstreams.map((u) => u.label),
                ),
              })}
            </p>
          )}
        </div>
      )}
      <p className="small">
        <a href={app.origin}>{fill(t.backTo, { app: app.name })}</a> ·{" "}
        <a href="/privacy">{t.privacy}</a>
      </p>
    </main>
  );
}
