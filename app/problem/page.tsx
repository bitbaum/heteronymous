import { headers } from "next/headers";
import { COPY, pickLang } from "@/lib/copy";
import type { PageSearchParams } from "@/lib/login";

export const dynamic = "force-dynamic";

/** Never prints the provider's own code; always offers a clear way back. */
export default async function Problem({ searchParams }: { searchParams: Promise<PageSearchParams> }) {
  const error = String((await searchParams).error ?? "");
  const lang = pickLang((await headers()).get("accept-language"));
  const t = COPY[lang];
  const words = (Object.keys(t.problem) as (keyof typeof t.problem)[]).includes(error as never)
    ? t.problem[error as keyof typeof t.problem]
    : t.problem.other;
  return (
    <main className="het-page" lang={lang}>
      <header className="het-nav">
        <a href="/" className="het-wordmark">
          Heteronymous
        </a>
        <nav className="het-nav-links" aria-label="Primary">
          <a href="/">Overview</a>
          <a href="/privacy">{t.privacy}</a>
        </nav>
      </header>
      <section className="het-card het-problem-card" aria-labelledby="problem-heading">
        <span className="het-kicker">Sign-in interrupted</span>
        <h1 id="problem-heading">{t.problemTitle}</h1>
        <p className="het-muted">{words}</p>
        <p className="het-muted">{t.problemAdvice}</p>
        <div className="het-hero-actions">
          <a href="/" className="het-btn-primary">
            Return to Heteronymous →
          </a>
        </div>
      </section>
    </main>
  );
}
