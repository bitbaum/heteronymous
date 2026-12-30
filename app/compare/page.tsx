import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { pickLang } from "@/lib/copy";
import { getAuth } from "@/lib/server";
import { BORROWED_AND_NEXT, CAPABILITY_GROUPS, COMPARISON_ROWS, PLATFORMS } from "@/lib/showcase";
import { HeteronymousShell } from "../HeteronymousShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare & Capabilities",
  description:
    "How Heteronymous + @bitbaum/accountkit compare with Clerk, Auth0, Supabase Auth, Better Auth, Auth.js, Logto, Ory Kratos and Keycloak — with direct links to every platform.",
};

export default async function ComparePage() {
  const reqHeaders = await headers();
  const lang = pickLang(reqHeaders.get("accept-language"));
  let signedIn = false;
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({ headers: reqHeaders });
    signedIn = Boolean(session?.user);
  } catch {
    signedIn = false;
  }

  return (
    <HeteronymousShell currentPath="/compare" signedIn={signedIn} lang={lang}>
      <div className="het-container">
        <header className="het-page-head">
          <span className="het-kicker">Honest comparison · 9 platforms · direct links</span>
          <h1>Heteronymous + AccountKit vs. mainstream auth platforms</h1>
          <p className="het-lead">
            Every platform column below links straight to its official site so you can explore and
            verify for yourself. We build directly on open-source{" "}
            <a href="https://www.better-auth.com" target="_blank" rel="noopener noreferrer">
              Better Auth
            </a>{" "}
            and add what no hosted vendor ships: a zero-PII pairwise OIDC broker, native multi-life
            heteronym circles, atomic handovers, and 8-language ready-to-ship screens.
          </p>
        </header>

        <section id="compare" className="het-section het-section-first" aria-labelledby="table-heading">
          <h2 id="table-heading" className="sr-only">
            Platform comparison table
          </h2>
          <div className="het-table-wrap" role="region" aria-label="Platform comparison table" tabIndex={0}>
            <table className="het-table het-table-wide">
              <thead>
                <tr>
                  <th scope="col" className="het-sticky-col">
                    Capability
                  </th>
                  <th scope="col" className="het-col-ours">
                    Heteronymous + AccountKit
                  </th>
                  {PLATFORMS.map((p) => (
                    <th key={p.id} scope="col">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="het-ext-link"
                      >
                        {p.shortName} ↗
                      </a>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <th scope="row" className="het-sticky-col">
                      {row.feature}
                    </th>
                    <td className="het-col-ours">{row.heteronymous}</td>
                    <td>{row.clerk}</td>
                    <td>{row.auth0}</td>
                    <td>{row.supabase}</td>
                    <td>{row.betterAuth}</td>
                    <td>{row.authjs}</td>
                    <td>{row.logto}</td>
                    <td>{row.ory}</td>
                    <td>{row.keycloak}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="het-note het-table-note">
            Based on each platform’s public documentation and pricing pages. Click any platform name
            above to inspect its live site and docs directly.
          </p>
        </section>

        <section id="explore" className="het-section" aria-labelledby="explore-heading">
          <div className="het-section-head">
            <div>
              <span className="het-kicker">Explore the ecosystem</span>
              <h2 id="explore-heading">Direct links to every platform we compared</h2>
            </div>
            <p className="het-lead het-section-lead">
              Good engineering starts by studying what already works well in the field.
            </p>
          </div>
          <div className="het-apps-grid">
            {PLATFORMS.map((p) => (
              <a
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="het-app-card"
              >
                <strong>{p.name} ↗</strong>
                <span className="het-sub-sector">{new URL(p.url).host}</span>
                <span className="het-app-desc">{p.summary}</span>
              </a>
            ))}
          </div>
        </section>

        <section id="lessons" className="het-section" aria-labelledby="lessons-heading">
          <div className="het-section-head">
            <div>
              <span className="het-kicker">Studied &amp; planned</span>
              <h2 id="lessons-heading">What we took from the best — and what’s next</h2>
            </div>
          </div>
          <div className="het-caps-grid">
            <article className="het-cap-card">
              <span className="het-kicker">Standing on shoulders</span>
              <h3>What we adopted instead of reinventing</h3>
              <ul className="het-check-list">
                {BORROWED_AND_NEXT.studied.map((item) => (
                  <li key={item.from}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="het-ext-link"
                    >
                      <strong>{item.from} ↗</strong>
                    </a>
                    : {item.what}
                  </li>
                ))}
              </ul>
            </article>
            <article className="het-cap-card">
              <span className="het-kicker">Open roadmap</span>
              <h3>What we could add next</h3>
              <ul className="het-check-list">
                {BORROWED_AND_NEXT.roadmap.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section id="capabilities" className="het-section" aria-labelledby="caps-heading">
          <div className="het-section-head">
            <div>
              <span className="het-kicker">Full checklist</span>
              <h2 id="caps-heading">Every sign-in method and edge case in @bitbaum/accountkit</h2>
            </div>
            <Link href="/philosophy" prefetch={false} className="het-btn-secondary">
              Read the identity philosophy →
            </Link>
          </div>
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

        <section className="het-cta-band">
          <div>
            <h2>Ready to connect your sign-in methods?</h2>
            <p className="het-muted">
              Try the live pairwise cryptography playground or sign into your keeper dashboard now.
            </p>
          </div>
          <div className="het-hero-actions">
            <Link
              href={signedIn ? "/account" : "/#sign-in"}
              prefetch={false}
              className="het-btn-primary"
            >
              {signedIn ? "Open keeper dashboard →" : "Sign in to your keeper →"}
            </Link>
            <Link href="/#playground" prefetch={false} className="het-btn-secondary">
              Try pairwise demo
            </Link>
          </div>
        </section>
      </div>
    </HeteronymousShell>
  );
}
