import Link from "next/link";
import type { CSSProperties } from "react";
import { headers } from "next/headers";
import { COPY, fill, listOf, pickLangFor } from "@/lib/copy";
import { CLIENT_APPS, clientApp } from "@/lib/clients";
import { isAliasHost, readConfig } from "@/lib/config";
import {
  allWaysHref,
  hintedUpstream,
  requestingClientId,
  signedOAuthQuery,
  toSearchParams,
  type PageSearchParams,
} from "@/lib/login";
import { COMPARISON_ROWS, WHY_PILLARS } from "@/lib/showcase";
import { enabledUpstreams } from "@/lib/upstreams";
import { getAuth } from "@/lib/server";
import { CopySnippet } from "./CopySnippet";
import { CopyTextButton } from "./CopyTextButton";
import { HeteronymousMark } from "./HeteronymousMark";
import { HeteronymousShell } from "./HeteronymousShell";
import { PairwiseDemo } from "./PairwiseDemo";
import { ProviderIcon } from "./ProviderIcon";
import { TopologySchematic } from "./TopologySchematic";

export const dynamic = "force-dynamic";

const QUICK_HIGHLIGHTS = [
  {
    code: "01",
    kicker: "Sign-in methods",
    title: "Every way people sign in",
    body: "Passkeys with Conditional UI, Google, GitHub, OrangeCat, email + password, magic links + 6-digit codes, TOTP 2FA, Lightning, and desktop pairing.",
  },
  {
    code: "02",
    kicker: "Edge cases solved",
    title: "Zero dead ends",
    body: "Clear sign-in guidance, password recovery that repairs provider-first accounts, explicit provider linking, step-up freshness, and 8 built-in languages.",
  },
  {
    code: "03",
    kicker: "Heteronyms",
    title: "Up to 25 lives per keeper",
    body: "OIDC /choose-life picker, drop-in <HeteronymPanel />, and 1-click session switching across human, studio, pen-name, agent, or robot accounts with atomic SHA-256 handovers.",
  },
  {
    code: "04",
    kicker: "Owned stack",
    title: "MIT on your Postgres",
    body: "Built on Better Auth + Drizzle ORM + @bitbaum/limitkit with zero per-MAU fees, zero vendor lock-in, and zero personal data stored at the broker.",
  },
] as const;

const FEATURED_APP_IDS = new Set([
  "heidi",
  "loki",
  "solon",
  "tlonix",
  "substrata",
  "biaslens",
  "libhaven",
  "studio",
]);

const COMPARE_PREVIEW_ROWS = COMPARISON_ROWS.slice(0, 5);

const INSTALL_CMD = "pnpm add @bitbaum/accountkit";

const BUILDER_SNIPPET = `import { createAuthRuntime } from "@bitbaum/accountkit/auth/next";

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
});`;

/**
 * Dual-purpose entry:
 * 1. OAuth authorize redirect (`oauth_query` present): renders the focused,
 *    app-branded sign-in card (zero JS required beyond optional hint submit).
 * 2. Direct visit: renders the Heteronymous mission console, working keeper
 *    sign-in, cryptographic schematic, and live Web Crypto laboratory.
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
    const providerSummary =
      upstreams.length > 0 ? upstreams.map((u) => u.label).join(" + ") : "Local demo mode";

    return (
      <HeteronymousShell currentPath="/" signedIn={signedIn} lang={lang}>
        {/* Full-bleed obsidian flight deck hero (--surface-public) */}
        <div className="het-flight-deck">
          <div className="het-deck-inner">
            <div className="het-deck-telemetry" role="status" aria-label="Broker live status">
              <span className="het-deck-pill">
                <span className="het-dot-live" aria-hidden="true" />
                BROKER OPERATIONAL
              </span>
              <span className="het-deck-metric tabular">{CLIENT_APPS.length} REGISTERED APPS</span>
              <span className="het-deck-metric">{providerSummary.toUpperCase()}</span>
              <span className="het-deck-metric">0 BYTES PII STORED</span>
            </div>

            {deletedParam && (
              <p className="het-banner het-banner-ok" role="status">
                Keeper deleted. Its sign-in providers are free to connect onto your main keeper.
              </p>
            )}

            <section className="het-hero">
              <div className="het-hero-copy">
                <span className="het-kicker het-kicker-deck">
                  PAIRWISE OIDC BROKER // @BITBAUM/ACCOUNTKIT
                </span>
                <h1 className="font-display">{t.landingTitle}</h1>
                <p className="het-deck-lead">{t.landingBody}</p>
                <div className="het-hero-actions">
                  {signedIn ? (
                    <Link href="/account" prefetch={false} className="het-btn-primary">
                      Open keeper console →
                    </Link>
                  ) : (
                    <a href="#playground" className="het-btn-primary">
                      Run cryptography lab
                    </a>
                  )}
                  <Link href="/philosophy" prefetch={false} className="het-btn-deck-ghost">
                    Read the architecture →
                  </Link>
                </div>
              </div>

              <aside id="sign-in" className="het-deck-console" aria-label="Keeper access">
                <div className="het-console-bar">
                  <span>KEEPER ACCESS</span>
                  <span>RS256 · OIDC 1.0</span>
                </div>
                {signedIn ? (
                  <div className="het-stack het-console-body">
                    <span className="het-status-chip het-status-chip-deck">
                      <span className="het-dot-live" aria-hidden="true" />
                      Session active
                    </span>
                    <h2>Manage your keeper</h2>
                    <p className="het-deck-muted">
                      Link providers once to one root, inspect your 25 per-app pairwise subjects,
                      or create new lives.
                    </p>
                    <Link href="/account" prefetch={false} className="het-btn-primary">
                      Open keeper dashboard →
                    </Link>
                    <form method="post" action="/account/sign-out">
                      <button type="submit" className="het-btn-deck-ghost het-btn-full">
                        Sign out
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="het-stack het-console-body">
                    <h2>Sign in to your keeper</h2>
                    <p className="het-deck-muted">
                      Connect Google, GitHub and other providers once to one root, then choose which
                      life enters any app.
                    </p>
                    {onAliasHost ? (
                      <a href={`${config.url}/#sign-in`} className="het-btn-primary">
                        Open keeper sign-in →
                      </a>
                    ) : upstreams.length === 0 ? (
                      <p className="het-deck-note">
                        No upstream OAuth provider is configured in this environment yet. Use the
                        live cryptography lab below.
                      </p>
                    ) : (
                      <div className="providers">
                        {upstreams.map((u) => (
                          <form key={u.id} method="post" action="/start">
                            <input type="hidden" name="provider" value={u.id} />
                            <input type="hidden" name="mode" value="direct" />
                            <button type="submit" className="het-deck-provider-btn">
                              <ProviderIcon id={u.id} size={18} />
                              <span>{fill(t.continueWith, { provider: u.label })}</span>
                            </button>
                          </form>
                        ))}
                      </div>
                    )}
                    <p className="het-deck-note">
                      Zero personal data requested: we verify only who signed in — never your email,
                      name, or profile.
                    </p>
                  </div>
                )}
              </aside>
            </section>

            <TopologySchematic />
          </div>
        </div>

        <div className="het-container">
          <section id="playground" className="het-section het-section-first">
            <PairwiseDemo />
          </section>

          <section id="why" className="het-section" aria-labelledby="why-heading">
            <div className="het-section-head">
              <div>
                <span className="het-kicker">01 // FIRST PRINCIPLES</span>
                <h2 id="why-heading" className="font-display">
                  One master ID fails human privacy — and the agentic era
                </h2>
              </div>
              <Link href="/philosophy" prefetch={false} className="het-btn-secondary">
                Anonymous vs. Pseudonymous vs. Heteronymous →
              </Link>
            </div>
            <div className="het-pillars">
              {WHY_PILLARS.map((pillar) => (
                <article key={pillar.number} className="het-pillar">
                  <span className="het-pillar-num tabular">{pillar.number}</span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section
            id="compare-preview"
            className="het-section"
            aria-labelledby="compare-preview-heading"
          >
            <div className="het-section-head">
              <div>
                <span className="het-kicker">02 // BENCHMARK</span>
                <h2 id="compare-preview-heading" className="font-display">
                  How Heteronymous compares
                </h2>
              </div>
              <Link href="/compare" prefetch={false} className="het-btn-secondary">
                Full 9-platform comparison →
              </Link>
            </div>
            <div
              className="het-table-wrap"
              role="region"
              aria-label="Comparison preview"
              tabIndex={0}
            >
              <table className="het-table het-table-compact">
                <thead>
                  <tr>
                    <th scope="col" className="het-sticky-col">
                      Capability
                    </th>
                    <th scope="col" className="het-col-ours">
                      Heteronymous + AccountKit
                    </th>
                    <th scope="col">
                      <a
                        href="https://clerk.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="het-ext-link"
                      >
                        Clerk ↗
                      </a>
                    </th>
                    <th scope="col">
                      <a
                        href="https://auth0.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="het-ext-link"
                      >
                        Auth0 ↗
                      </a>
                    </th>
                    <th scope="col">
                      <a
                        href="https://supabase.com/auth"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="het-ext-link"
                      >
                        Supabase Auth ↗
                      </a>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_PREVIEW_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <th scope="row" className="het-sticky-col">
                        {row.feature}
                      </th>
                      <td className="het-col-ours">{row.heteronymous}</td>
                      <td>{row.clerk}</td>
                      <td>{row.auth0}</td>
                      <td>{row.supabase}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="apps" className="het-section" aria-labelledby="apps-heading">
            <div className="het-section-head">
              <div>
                <span className="het-kicker">03 // CONNECTED FLEET · {CLIENT_APPS.length} APPS</span>
                <h2 id="apps-heading" className="font-display">
                  One keeper across every bitbaum product
                </h2>
              </div>
              <p className="het-lead het-section-lead">
                Sign in with Google or GitHub on any connected product — every app receives its own
                unlinkable pairwise identifier and never sees your provider email.
              </p>
            </div>
            <div className="het-apps-grid">
              {CLIENT_APPS.filter((a) => FEATURED_APP_IDS.has(a.id)).map((item) => (
                <a key={item.id} href={item.origin} className="het-app-card">
                  <span className="het-app-row">
                    <strong>{item.name}</strong>
                    <span className="het-launch-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </span>
                  <span className="het-sub-sector">{new URL(item.origin).host}</span>
                </a>
              ))}
            </div>
          </section>

          <section id="builders" className="het-section" aria-labelledby="kit-heading">
            <div className="het-section-head">
              <div>
                <span className="het-kicker">04 // @BITBAUM/ACCOUNTKIT</span>
                <h2 id="kit-heading" className="font-display">
                  One open-source package for every product
                </h2>
              </div>
              <Link href="/compare" prefetch={false} className="het-btn-secondary">
                Full capability checklist →
              </Link>
            </div>

            <div className="het-spec-grid">
              {QUICK_HIGHLIGHTS.map((item) => (
                <article key={item.title} className="het-spec-cell">
                  <span className="het-kicker tabular">
                    {item.code} // {item.kicker}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>

            <div className="het-dev">
              <div>
                <span className="het-kicker">DROP-IN INTEGRATION</span>
                <h3>Add to any Postgres + Next.js app in five lines</h3>
                <p className="het-muted">
                  Install <code>@bitbaum/accountkit</code> once to get the broker, passkeys, clear
                  sign-in guidance, 2FA, recovery, Lightning login, and heteronym circles.
                </p>
                <div className="het-install-bar">
                  <code>$ {INSTALL_CMD}</code>
                  <CopyTextButton value={INSTALL_CMD} ariaLabel="Copy install command" />
                </div>
                <div className="het-hero-actions">
                  <a
                    href="https://bitbaum.orangecat.ch/packages/accountkit/"
                    className="het-btn-secondary"
                  >
                    Package docs →
                  </a>
                  <a
                    href="https://github.com/bitbaum/kits/tree/main/packages/accountkit"
                    className="het-btn-quiet"
                  >
                    Source on GitHub
                  </a>
                </div>
              </div>
              <CopySnippet code={BUILDER_SNIPPET} label="lib/auth/index.ts · @bitbaum/accountkit" />
            </div>
          </section>
        </div>
      </HeteronymousShell>
    );
  }

  // OAuth app sign-in flow: focused, app-branded card with Heteronymous trust footer.
  const style = app.accent ? ({ "--client-accent": app.accent } as CSSProperties) : undefined;
  return (
    <div className="het-oauth-wrap" lang={lang}>
      <main className="signin" style={style}>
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
                <button type="submit" className="het-provider-btn">
                  <ProviderIcon id={u.id} size={18} />
                  <span>{fill(t.continueWith, { provider: u.label })}</span>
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
        <footer className="het-oauth-foot">
          <span className="het-oauth-brand">
            <HeteronymousMark size={18} />
            <span>Heteronymous</span>
          </span>
          <span className="het-oauth-links">
            <a href={app.origin}>{fill(t.backTo, { app: app.name })}</a> ·{" "}
            <a href="/privacy">{t.privacy}</a>
          </span>
        </footer>
      </main>
    </div>
  );
}
