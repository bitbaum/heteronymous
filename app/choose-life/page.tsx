import Link from "next/link";
import type { CSSProperties } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientApp } from "@/lib/clients";
import { readConfig } from "@/lib/config";
import { COPY, fill, pickLangFor } from "@/lib/copy";
import { getDb } from "@/lib/db/client";
import { HETERONYM_KINDS, isShadowUserId, listKeeperLives, MAX_LIVES } from "@/lib/lives";
import { requestingClientId, signedOAuthQuery, type PageSearchParams } from "@/lib/login";
import { getAuth } from "@/lib/server";
import { HeteronymousMark } from "../HeteronymousMark";

export const dynamic = "force-dynamic";

const LIFE_ERRORS: Record<string, string> = {
  invalid_name: "Enter a name between 1 and 80 characters.",
  invalid_kind: "Choose a valid identity kind.",
  limit_reached: "This keeper has reached the limit of 25 lives.",
};

/**
 * OIDC postLogin life picker: shown ONLY when a signed-in keeper holds more
 * than one life (root + at least one heteronym). Every action — selecting an
 * existing life OR creating a brand-new life inline — posts directly to
 * `/choose-life/select` with the signed `oauth_query` (zero JS required).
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
  const lifeError = typeof params.life_error === "string" ? params.life_error : null;
  const canCreate = lives.length - 1 < MAX_LIVES;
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

        <span className="het-kicker">{t.chooseLifeKicker}</span>
        <h1>{fill(t.continueTo, { app: app.name })}</h1>
        <p>{fill(t.chooseLifeIntro, { app: app.name })}</p>

        {lifeError && LIFE_ERRORS[lifeError] && (
          <p className="het-banner het-banner-error" role="alert">
            {LIFE_ERRORS[lifeError]}
          </p>
        )}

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
                      <span className="het-tag">
                        {life.isRoot ? t.chooseLifeRootTag : life.kind}
                      </span>
                    </span>
                    {life.note && <span className="het-choose-note">{life.note}</span>}
                    <code className="het-choose-sub">
                      {fill(t.chooseLifeIdLabel, { app: app.name })}: {sub.slice(0, 20)}…
                    </code>
                  </button>
                </form>
              </li>
            );
          })}
        </ul>

        {canCreate && (
          <details className="het-choose-create" open={Boolean(lifeError)}>
            <summary>{fill(t.chooseLifeCreateToggle, { app: app.name })}</summary>
            <form method="post" action="/choose-life/select" className="het-form-fields">
              <input type="hidden" name="oauth_query" value={query} />
              <div className="het-field">
                <label htmlFor="choose-create-name">{t.chooseLifeCreateName}</label>
                <input
                  id="choose-create-name"
                  name="create_name"
                  type="text"
                  required
                  maxLength={80}
                  placeholder={t.chooseLifeCreatePlaceholder}
                  className="het-input"
                />
              </div>
              <div className="het-field">
                <label htmlFor="choose-create-kind">{t.chooseLifeCreateKind}</label>
                <select
                  id="choose-create-kind"
                  name="create_kind"
                  className="het-select"
                  defaultValue="human"
                >
                  {HETERONYM_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="het-btn-primary">
                {t.chooseLifeCreateSubmit}
              </button>
            </form>
          </details>
        )}

        <p className="small">
          <Link href="/account" prefetch={false}>
            {t.chooseLifeManageLink}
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
