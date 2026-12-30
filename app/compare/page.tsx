import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { pickLang } from "@/lib/copy";
import { getAuth } from "@/lib/server";
import { CAPABILITY_GROUPS, COMPARISON_ROWS } from "@/lib/showcase";
import { HeteronymousShell } from "../HeteronymousShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare & Capabilities",
  description:
    "How Heteronymous + @bitbaum/accountkit compare with Clerk, Auth0, Supabase Auth, Better Auth, Auth.js and Keycloak, plus every shipped auth capability.",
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
          <span className="het-kicker">Honest comparison · @bitbaum/accountkit</span>
          <h1>Heteronymous + AccountKit vs. mainstream auth platforms</h1>
          <p className="het-lead">
            We build directly on open-source Better Auth for low-level primitives and add what no
            hosted auth vendor ships: a zero-PII pairwise OIDC broker, native multi-life heteronym
            circles, atomic handovers, and 8-language ready-to-ship screens.
          </p>
        </header>

        <section id="compare" className="het-section het-section-first" aria-labelledby="table-heading">
          <h2 id="table-heading" className="sr-only">
            Platform comparison table
          </h2>
          <div className="het-table-wrap" role="region" aria-label="Platform comparison table" tabIndex={0}>
            <table className="het-table">
              <thead>
                <tr>
                  <th scope="col" className="het-sticky-col">
                    Capability
                  </th>
                  <th scope="col" className="het-col-ours">
                    Heteronymous + AccountKit
                  </th>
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
                    <th scope="row" className="het-sticky-col">
                      {row.feature}
                    </th>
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

        <section id="capabilities" className="het-section" aria-labelledby="caps-heading">
          <div className="het-section-head">
            <div>
              <span className="het-kicker">Full checklist</span>
              <h2 id="caps-heading">Every sign-in method and edge case in @bitbaum/accountkit</h2>
            </div>
            <p className="het-lead het-section-lead">
              Built on Better Auth, Drizzle ORM and Postgres so every product shares the exact same
              sign-in, recovery, passkey, 2FA, linking and heteronym experience.
            </p>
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
            <Link href={signedIn ? "/account" : "/#sign-in"} prefetch={false} className="het-btn-primary">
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
