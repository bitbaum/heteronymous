import Link from "next/link";
import type { CSSProperties } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientApp } from "@/lib/clients";
import { readConfig } from "@/lib/config";
import { COPY, fill, pickLangFor } from "@/lib/copy";
import { getDb } from "@/lib/db/client";
import { isShadowUserId, listKeeperLives } from "@/lib/lives";
import { requestingClientId, signedOAuthQuery, type PageSearchParams } from "@/lib/login";
import { getAuth } from "@/lib/server";
import { HeteronymousMark } from "../HeteronymousMark";

export const dynamic = "force-dynamic";

/**
 * OIDC postLogin life picker: shown ONLY when a signed-in keeper holds more
 * than one life (root + at least one heteronym). Each button posts directly to
 * `/choose-life/select` with the signed `oauth_query` — zero JavaScript needed.
 */
export default async function ChooseLifePage({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>;
}) {
  const params = await searchParams;
  const reqHeaders = await headers();
  const lang = pickLangFor(params.ui_locales, reqHeaders.get("accept-language"));
  const t = COPY[lang];
  const query = signedOAuthQuery(params);
  const app = clientApp(requestingClientId(params));

  if (!query || !app) redirect("/account");

  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: reqHeaders }).catch(() => null);
  if (!session?.user || isShadowUserId(session.user.id)) redirect("/#sign-in");

  const config = readConfig(process.env);
  const lives = await listKeeperLives(getDb(), session.user.id, config.pairwiseSecret, [app]);
  const style = app.accent ? ({ "--client-accent": app.accent } as CSSProperties) : undefined;

  return (
    <div className="het-oauth-wrap" lang={lang}>
      <main className="signin het-choose-card" style={style}>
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

        <span className="het-kicker">Choose a life</span>
        <h1>{fill(t.continueTo, { app: app.name })}</h1>
        <p>
          Pick which life signs in to {app.name}. Each life receives its own unlinkable pairwise
          identifier — {app.name} cannot tell two of your lives belong to the same keeper.
        </p>

        <ul className="het-choose-list">
          {lives.map((life) => {
            const sub = life.subjects[0]?.sub ?? "";
            return (
              <li key={life.id ?? "root"}>
                <form method="post" action="/choose-life/select">
                  <input type="hidden" name="oauth_query" value={query} />
                  <input type="hidden" name="life_id" value={life.id ?? ""} />
                  <button type="submit" className="het-choose-btn">
                    <span className="het-choose-head">
                      <strong>{life.name}</strong>
                      <span className="het-tag">{life.isRoot ? "root" : life.kind}</span>
                    </span>
                    {life.note && <span className="het-choose-note">{life.note}</span>}
                    <code className="het-choose-sub">
                      {app.name} ID: {sub.slice(0, 20)}…
                    </code>
                  </button>
                </form>
              </li>
            );
          })}
        </ul>

        <p className="small">
          <Link href="/account" prefetch={false}>
            Manage or create lives →
          </Link>
        </p>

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
