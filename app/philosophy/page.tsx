import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { pickLang } from "@/lib/copy";
import { getAuth } from "@/lib/server";
import { CONCEPT_TO_CODE, IDENTITY_SPECTRUM, LINEAGE_THINKERS } from "@/lib/showcase";
import { HeteronymousShell } from "../HeteronymousShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Philosophy · The Art & Science of Identity",
  description:
    "Anonymous vs. pseudonymous vs. heteronymous, why identity does not require a profile, eight billion humans plus agents and robots, and the lineage from Pessoa and Chaum to Satoshi and Snowden.",
};

export default async function PhilosophyPage() {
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
    <HeteronymousShell currentPath="/philosophy" signedIn={signedIn} lang={lang}>
      <div className="het-container">
        <header className="het-page-head">
          <span className="het-kicker">The art &amp; science of identity</span>
          <h1>Anonymous, pseudonymous, heteronymous — and why you don’t need a profile</h1>
          <p className="het-lead">
            There are over eight billion humans on Earth, and soon tens of billions of studios,
            pen names, AI agents and robots acting alongside them. Trying to cram all of that into
            one email address and one public profile per human is a historical accident — not a law
            of computer science.
          </p>
        </header>

        <section className="het-section het-section-first" aria-labelledby="no-profile-heading">
          <div className="het-section-head">
            <div>
              <span className="het-kicker">First principle</span>
              <h2 id="no-profile-heading">Does identity have to have a profile? No.</h2>
            </div>
          </div>
          <div className="het-pillars">
            <article className="het-pillar">
              <span className="het-pillar-num">01</span>
              <h3>Authentication is not a social profile</h3>
              <p>
                Proving you are the returning owner of an account requires a cryptographic key or
                session — never a bio, headshot, real name, or public follower graph. Social
                profiles are optional UI that an app may offer when a community wants one.
              </p>
            </article>
            <article className="het-pillar">
              <span className="het-pillar-num">02</span>
              <h3>Zero profile at the broker</h3>
              <p>
                Heteronymous itself stores no name, no avatar, and no real email address. You can
                sign into a language tutor, a civic tool, and a developer workbench without handing
                any of them a single shared personal attribute.
              </p>
            </article>
            <article className="het-pillar">
              <span className="het-pillar-num">03</span>
              <h3>Context decides presentation</h3>
              <p>
                One of your lives can be completely profile-less. Another can be a public creative
                studio. A third can be an AI research agent with an audit log. None of them leaks
                into the others.
              </p>
            </article>
          </div>
        </section>

        <section id="spectrum" className="het-section" aria-labelledby="spectrum-heading">
          <div className="het-section-head">
            <div>
              <span className="het-kicker">Taxonomy</span>
              <h2 id="spectrum-heading">
                Master ID vs. Anonymous vs. Pseudonymous vs. Heteronymous
              </h2>
            </div>
            <p className="het-lead het-section-lead">
              Every identity model makes a trade-off between continuity, unlinkability, and
              accountability. Heteronymity is built to keep all three.
            </p>
          </div>
          <div className="het-table-wrap" role="region" aria-label="Identity spectrum" tabIndex={0}>
            <table className="het-table het-table-compact">
              <thead>
                <tr>
                  <th scope="col" className="het-sticky-col">
                    Model
                  </th>
                  <th scope="col">Continuity</th>
                  <th scope="col">Unlinkable across contexts</th>
                  <th scope="col">Accountability</th>
                  <th scope="col">Profile needed?</th>
                  <th scope="col">What it means in practice</th>
                </tr>
              </thead>
              <tbody>
                {IDENTITY_SPECTRUM.map((row) => {
                  const highlight = row.kind === "Heteronymous";
                  return (
                    <tr key={row.kind}>
                      <th scope="row" className={`het-sticky-col${highlight ? " het-col-ours" : ""}`}>
                        {row.kind}
                      </th>
                      <td className={highlight ? "het-col-ours" : undefined}>{row.continuity}</td>
                      <td className={highlight ? "het-col-ours" : undefined}>{row.unlinkable}</td>
                      <td className={highlight ? "het-col-ours" : undefined}>{row.accountable}</td>
                      <td className={highlight ? "het-col-ours" : undefined}>
                        {row.profileRequired}
                      </td>
                      <td className={highlight ? "het-col-ours" : undefined}>{row.meaning}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section id="scale" className="het-section" aria-labelledby="scale-heading">
          <div className="het-section-head">
            <div>
              <span className="het-kicker">Eight billion humans + billions of agents</span>
              <h2 id="scale-heading">One keeper, many lives — even one-human-one-vote</h2>
            </div>
          </div>
          <div className="het-highlights-grid">
            <article className="het-feature">
              <span className="het-kicker">Dialogue &amp; compartmentalization</span>
              <h3>A single mind contains multitudes</h3>
              <p>
                Real humans are not flat profiles: you are simultaneously a citizen, a learner, a
                founder, a writer, and the operator of tools and bots. Under Heteronymous, two of
                your lives can even hold separate accounts inside the same app and converse — while
                nothing public connects them.
              </p>
            </article>
            <article className="het-feature">
              <span className="het-kicker">Cryptographic fairness</span>
              <h3>Accountability without a master number</h3>
              <p>
                What about preventing sybil attacks when one person holds 25 lives?{" "}
                <code>@bitbaum/accountkit</code> derives a per-scope cryptographic{" "}
                <code>personTag</code> nullifier (<code>HMAC-SHA256</code> of scope + keeper). A
                civic poll or community vote can enforce one vote per keeper without ever learning
                who anyone is or linking votes across organizations.
              </p>
            </article>
          </div>
        </section>

        <section id="lineage" className="het-section" aria-labelledby="lineage-heading">
          <div className="het-section-head">
            <div>
              <span className="het-kicker">Intellectual lineage</span>
              <h2 id="lineage-heading">The thinkers behind these principles</h2>
            </div>
            <p className="het-lead het-section-lead">
              Heteronymous stands on forty years of literary theory, cryptography, and privacy
              engineering — documented ideas, never fabricated quotes.
            </p>
          </div>
          <div className="het-lineage-list">
            {LINEAGE_THINKERS.map((t) => (
              <article key={t.who} className="het-lineage-card">
                <div className="het-lineage-head">
                  <h3>{t.who}</h3>
                  <span className="het-tag">{t.era}</span>
                </div>
                <p className="het-muted">{t.idea}</p>
                <p className="het-lineage-rel">
                  <strong>In Heteronymous:</strong> {t.relation}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="in-code" className="het-section" aria-labelledby="code-heading">
          <div className="het-section-head">
            <div>
              <span className="het-kicker">Philosophy in production</span>
              <h2 id="code-heading">How every concept maps to open-source code</h2>
            </div>
            <Link href="/compare" prefetch={false} className="het-btn-secondary">
              Compare with 8 auth platforms →
            </Link>
          </div>
          <div className="het-mapping-grid">
            {CONCEPT_TO_CODE.map((item) => (
              <article key={item.concept} className="het-feature">
                <span className="het-kicker">{item.where}</span>
                <h3>{item.concept}</h3>
                <p>
                  <code>{item.code}</code>
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="het-cta-band">
          <div>
            <h2>See the cryptography work in your browser</h2>
            <p className="het-muted">
              Switch between lives in the live playground or open your keeper dashboard to manage
              your own linked providers and heteronyms.
            </p>
          </div>
          <div className="het-hero-actions">
            <Link href="/#playground" prefetch={false} className="het-btn-primary">
              Try pairwise IDs live →
            </Link>
            <Link
              href={signedIn ? "/account" : "/#sign-in"}
              prefetch={false}
              className="het-btn-secondary"
            >
              {signedIn ? "Open keeper dashboard" : "Sign in to your keeper"}
            </Link>
          </div>
        </section>
      </div>
    </HeteronymousShell>
  );
}
