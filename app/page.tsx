import type { CSSProperties } from "react";
import { headers } from "next/headers";
import { COPY, fill, listOf, pickLangFor } from "@/lib/copy";
import { clientApp } from "@/lib/clients";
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
    let signedIn = false;
    try {
      const auth = await getAuth();
      const session = await auth.api.getSession({ headers: reqHeaders });
      signedIn = Boolean(session?.user);
    } catch {
      signedIn = false;
    }

    return (
      <main className="het-page" lang={lang}>
        <header className="het-nav">
          <a href="/" className="het-wordmark">
            Heteronymous
          </a>
          <nav className="het-nav-links" aria-label="Primary">
            <a href="#playground">Playground</a>
            <a href="https://bitbaum.orangecat.ch/packages/accountkit/">AccountKit</a>
            <a href="/privacy">{t.privacy}</a>
            {signedIn && (
              <a href="/account" className="het-nav-cta">
                Your lives
              </a>
            )}
          </nav>
        </header>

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
                {upstreams.length === 0 ? (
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

        <section className="het-section" aria-labelledby="guarantees-heading">
          <span className="het-kicker">Architecture</span>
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
              TOTP 2FA, magic links + 6-digit codes, Lightning login, device pairing, step-up
              freshness, and heteronym circles.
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
            <code>{`import { createHeteronyms } from "@bitbaum/accountkit/heteronyms";
import { createAuthRuntime } from "@bitbaum/accountkit/auth/next";

export const { GET, POST, getSession } = createAuthRuntime({
  site: {
    url: "https://app.example.ch",
    title: "Example",
    slug: "example",
  },
  identify: "clear",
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
