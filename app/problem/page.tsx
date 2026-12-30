import Link from "next/link";
import { headers } from "next/headers";
import { COPY, pickLang } from "@/lib/copy";
import type { PageSearchParams } from "@/lib/login";
import { HeteronymousShell } from "../HeteronymousShell";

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
    <HeteronymousShell currentPath="/problem" lang={lang}>
      <div className="het-container">
        <section className="het-card het-problem-card" aria-labelledby="problem-heading">
          <span className="het-kicker">Sign-in interrupted</span>
          <h1 id="problem-heading">{t.problemTitle}</h1>
          <p className="het-muted">{words}</p>
          <p className="het-muted">{t.problemAdvice}</p>
          <div className="het-hero-actions">
            <Link href="/" prefetch={false} className="het-btn-primary">
              Return to Heteronymous →
            </Link>
          </div>
        </section>
      </div>
    </HeteronymousShell>
  );
}
