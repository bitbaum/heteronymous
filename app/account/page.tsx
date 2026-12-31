import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CLIENT_APPS } from "@/lib/clients";
import { isAliasHost, readConfig } from "@/lib/config";
import { pickLang } from "@/lib/copy";
import { getDb } from "@/lib/db/client";
import { HETERONYM_KINDS, listKeeperLives, MAX_LIVES } from "@/lib/lives";
import { getAuth } from "@/lib/server";
import { enabledUpstreams, UPSTREAMS } from "@/lib/upstreams";
import { CopyTextButton } from "../CopyTextButton";
import { HeteronymousShell } from "../HeteronymousShell";
import { ProviderIcon } from "../ProviderIcon";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Keeper Dashboard",
  description: "Connect your sign-in providers once and manage your independent heteronym lives.",
};

const SHOWCASE_APP_IDS = new Set(["heidi", "loki", "solon", "orangecat"]);
const LAUNCH_APP_IDS = ["heidi", "solon", "loki", "tlonix", "orangecat"] as const;

const ERROR_MESSAGES: Record<string, string> = {
  link_failed:
    "That provider could not be connected — usually because it was used before and already owns a separate keeper. Sign out, sign in with that provider, delete that duplicate keeper under Danger zone, then sign back in here and connect it.",
  account_already_linked_to_different_user:
    "That provider already belongs to another keeper. Sign out, sign in with that provider, delete that duplicate keeper under Danger zone, then sign back in here and connect it.",
  unlink_failed: "Could not disconnect that sign-in method.",
  last_provider: "Keep at least one connected sign-in method so you cannot lock yourself out.",
  invalid_name: "Enter a name between 1 and 80 characters.",
  invalid_kind: "Choose a valid identity kind.",
  limit_reached: "This keeper has reached the limit of 25 lives.",
  life_failed: "That change could not be completed.",
  delete_confirm: "Tick the confirmation box before deleting this keeper.",
  delete_failed: "Could not delete this keeper right now. Try signing in again first.",
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const reqHeaders = await headers();
  const config = readConfig(process.env);
  const reqHost = reqHeaders.get("x-forwarded-host") || reqHeaders.get("host");
  if (isAliasHost(reqHost, config.url)) redirect(`${config.url}/account`);
  const lang = pickLang(reqHeaders.get("accept-language"));
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: reqHeaders }).catch(() => null);
  if (!session?.user) redirect("/#sign-in");

  const params = await searchParams;
  const linkedParam = typeof params.linked === "string" ? params.linked : null;
  const unlinkedParam = typeof params.unlinked === "string" ? params.unlinked : null;
  const errorParam = typeof params.error === "string" ? params.error : null;
  const createdParam = params.created === "1";
  const updatedParam = params.updated === "1";
  const removedParam = params.removed === "1";

  const accounts = (await auth.api
    .listUserAccounts({ headers: reqHeaders })
    .catch(() => [])) as Array<{ id: string; providerId: string; accountId: string }>;
  const linkedIds = new Set(accounts.map((a) => a.providerId));
  const enabled = enabledUpstreams(process.env);
  const labelFor = (id: string) => UPSTREAMS.find((u) => u.id === id)?.label ?? id;

  // Compute subjects for all connected apps so keepers can inspect any app cleanly.
  const lives = await listKeeperLives(
    getDb(),
    session.user.id,
    config.pairwiseSecret,
    CLIENT_APPS,
  );

  const canUnlink = accounts.length >= 2;
  const unlinkedUpstreams = enabled.filter((u) => !linkedIds.has(u.id));
  const extraLifeCount = lives.length - 1;
  const launchApps = LAUNCH_APP_IDS.map((id) => CLIENT_APPS.find((a) => a.id === id)).filter(
    (a): a is NonNullable<typeof a> => Boolean(a),
  );

  return (
    <HeteronymousShell currentPath="/account" signedIn lang={lang}>
      <div className="het-container">
        <header className="het-dash-head">
          <div>
            <span className="het-kicker">KEEPER COMMAND CENTER // ZERO-PII VAULT</span>
            <h1>Your linked sign-ins and lives</h1>
            <p className="het-muted">
              Connect Google, GitHub and other providers once here so every one of them lands in
              this same keeper. Create as many independent lives as you need underneath.
            </p>
          </div>
          <form method="post" action="/account/sign-out">
            <button type="submit" className="het-btn-quiet">
              Sign out
            </button>
          </form>
        </header>

        <section className="het-telemetry-strip" aria-label="Keeper telemetry">
          <div className="het-stat-cell">
            <span className="het-stat-label">Linked providers</span>
            <strong className="het-stat-value tabular">
              {accounts.length} / {Math.max(enabled.length, accounts.length)}
            </strong>
          </div>
          <div className="het-stat-cell">
            <span className="het-stat-label">Active lives</span>
            <strong className="het-stat-value tabular">
              {lives.length} / {MAX_LIVES + 1}
            </strong>
          </div>
          <div className="het-stat-cell">
            <span className="het-stat-label">Connected apps</span>
            <strong className="het-stat-value tabular">{CLIENT_APPS.length}</strong>
          </div>
          <div className="het-stat-cell">
            <span className="het-stat-label">Personal data stored</span>
            <strong className="het-stat-value tabular">0 bytes</strong>
          </div>
        </section>

        {errorParam && ERROR_MESSAGES[errorParam] && (
          <p className="het-banner het-banner-error" role="alert">
            {ERROR_MESSAGES[errorParam]}
          </p>
        )}
        {linkedParam && (
          <p className="het-banner het-banner-ok" role="status">
            Connected {labelFor(linkedParam)}. Signing in with {labelFor(linkedParam)} now reaches
            this same keeper across every app.
          </p>
        )}
        {unlinkedParam && (
          <p className="het-banner het-banner-ok" role="status">
            Disconnected {labelFor(unlinkedParam)}.
          </p>
        )}
        {createdParam && (
          <p className="het-banner het-banner-ok" role="status">
            New life created with its own unlinkable pairwise IDs. Signing into any connected app
            will now let you pick which life enters.
          </p>
        )}
        {updatedParam && (
          <p className="het-banner het-banner-ok" role="status">
            Life updated. Its pairwise identifiers stayed unchanged.
          </p>
        )}
        {removedParam && (
          <p className="het-banner het-banner-ok" role="status">
            Life removed and its active app sessions revoked.
          </p>
        )}

        <div className="het-dash-grid">
          <div className="het-dash-col">
            <section className="het-panel" aria-labelledby="providers-heading">
              <span className="het-kicker">01 // LINK ONCE</span>
              <h2 id="providers-heading">Connected sign-in methods</h2>
              <p className="het-muted">
                Every provider listed below signs into this single root keeper. Unlinked providers
                never merge by email.
              </p>

              <ul className="het-list">
                {accounts.map((acc) => (
                  <li key={`${acc.providerId}:${acc.accountId}`} className="het-list-row">
                    <div className="het-provider-row">
                      <ProviderIcon id={acc.providerId} size={18} />
                      <div>
                        <strong>{labelFor(acc.providerId)}</strong>
                        <span className="het-sub-sector">Connected to root keeper</span>
                      </div>
                    </div>
                    {canUnlink ? (
                      <form method="post" action="/account/unlink">
                        <input type="hidden" name="provider" value={acc.providerId} />
                        <input type="hidden" name="account_id" value={acc.id} />
                        <button type="submit" className="het-btn-quiet">
                          Disconnect
                        </button>
                      </form>
                    ) : (
                      <span className="het-tag">Primary</span>
                    )}
                  </li>
                ))}
              </ul>

              {unlinkedUpstreams.length > 0 && (
                <div className="het-connect-more">
                  <h3>Connect another provider</h3>
                  <div className="providers">
                    {unlinkedUpstreams.map((u) => (
                      <form key={u.id} method="post" action="/start">
                        <input type="hidden" name="provider" value={u.id} />
                        <input type="hidden" name="mode" value="link" />
                        <button type="submit" className="het-provider-btn">
                          <ProviderIcon id={u.id} size={18} />
                          <span>Connect {u.label}</span>
                        </button>
                      </form>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="het-panel" aria-labelledby="launch-heading">
              <span className="het-kicker">03 // LIVE VERIFICATION</span>
              <h2 id="launch-heading">Sign in to a connected app</h2>
              <p className="het-muted">
                {extraLifeCount > 0
                  ? "Choose Google or GitHub on any product below — Heteronymous will show your life picker so you decide which life enters."
                  : "Create a second life on the right, then click any product below to test picking between lives during sign-in."}
              </p>
              <div className="het-launch-list">
                {launchApps.map((app) => (
                  <a key={app.id} href={app.origin} className="het-launch-link">
                    <span>
                      <strong>{app.name}</strong>
                      <span className="het-sub-sector">{new URL(app.origin).host}</span>
                    </span>
                    <span className="het-launch-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </section>
          </div>

          <section className="het-panel" aria-labelledby="lives-heading">
            <span className="het-kicker">02 // HETERONYMS</span>
            <h2 id="lives-heading">Your lives ({lives.length})</h2>
            <p className="het-muted">
              Each life has its own <code>life_&lt;uuid&gt;</code> namespace and receives completely
              different pairwise subjects per app. When you hold more than one life, signing in to
              any connected app lets you pick which life enters.
            </p>

            <ul className="het-lives-list">
              {lives.map((life) => {
                const flagshipSubs = life.subjects.filter((s) => SHOWCASE_APP_IDS.has(s.appId));
                return (
                  <li key={life.id ?? "root"} className="het-life-card">
                    <div className="het-life-top">
                      <div>
                        <strong>{life.name}</strong>
                        <span className="het-tag">{life.isRoot ? "root" : life.kind}</span>
                        {life.note && <span className="het-sub-sector">{life.note}</span>}
                      </div>
                      {!life.isRoot && life.id && (
                        <details className="het-remove-confirm">
                          <summary className="het-btn-quiet het-btn-sm">Remove</summary>
                          <form method="post" action="/account/lives" className="het-confirm-pop">
                            <input type="hidden" name="action" value="delete" />
                            <input type="hidden" name="life_id" value={life.id} />
                            <span className="het-note">
                              Revokes sessions for &ldquo;{life.name}&rdquo; permanently.
                            </span>
                            <button type="submit" className="het-btn-danger het-btn-sm">
                              Confirm remove
                            </button>
                          </form>
                        </details>
                      )}
                    </div>

                    <div className="het-life-subs">
                      {flagshipSubs.map((s) => (
                        <div key={s.appId} className="het-mini-sub">
                          <span className="het-mini-app">{s.appName}</span>
                          <span className="het-mini-right">
                            <code className="tabular">{s.sub.slice(0, 14)}…</code>
                            <CopyTextButton
                              value={s.sub}
                              ariaLabel={`Copy ${life.name} subject for ${s.appName}`}
                            />
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="het-life-drawers">
                      <details className="het-edit-life">
                        <summary>Inspect all {life.subjects.length} connected app IDs</summary>
                        <ul className="het-all-subs">
                          {life.subjects.map((s) => (
                            <li key={s.appId} className="het-all-sub-row">
                              <span>
                                <strong>{s.appName}</strong>{" "}
                                <span className="het-sub-sector">{s.sector}</span>
                              </span>
                              <span className="het-mini-right">
                                <code className="tabular">{s.sub.slice(0, 22)}…</code>
                                <CopyTextButton
                                  value={s.sub}
                                  ariaLabel={`Copy ${life.name} subject for ${s.appName}`}
                                />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </details>

                      {!life.isRoot && life.id && (
                        <details className="het-edit-life">
                          <summary>Edit name, kind, or note</summary>
                          <form method="post" action="/account/lives" className="het-form-fields">
                            <input type="hidden" name="action" value="update" />
                            <input type="hidden" name="life_id" value={life.id} />
                            <div className="het-field">
                              <label htmlFor={`edit-name-${life.id}`}>Name</label>
                              <input
                                id={`edit-name-${life.id}`}
                                name="name"
                                type="text"
                                required
                                maxLength={80}
                                defaultValue={life.name}
                                className="het-input"
                              />
                            </div>
                            <div className="het-field-row">
                              <div className="het-field">
                                <label htmlFor={`edit-kind-${life.id}`}>Kind</label>
                                <select
                                  id={`edit-kind-${life.id}`}
                                  name="kind"
                                  className="het-select"
                                  defaultValue={life.kind}
                                >
                                  {HETERONYM_KINDS.map((k) => (
                                    <option key={k} value={k}>
                                      {k}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="het-field">
                                <label htmlFor={`edit-note-${life.id}`}>Private note</label>
                                <input
                                  id={`edit-note-${life.id}`}
                                  name="note"
                                  type="text"
                                  maxLength={80}
                                  defaultValue={life.note ?? ""}
                                  placeholder="Only you see this"
                                  className="het-input"
                                />
                              </div>
                            </div>
                            <div>
                              <button type="submit" className="het-btn-secondary">
                                Save changes
                              </button>
                            </div>
                          </form>
                        </details>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            <form method="post" action="/account/lives" className="het-create-life">
              <input type="hidden" name="action" value="create" />
              <h3>Create a new life</h3>
              <div className="het-form-fields">
                <div className="het-field">
                  <label htmlFor="life-name">Name</label>
                  <input
                    id="life-name"
                    name="name"
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Zurich Studio, Pen Name, Research Bot…"
                    className="het-input"
                  />
                </div>
                <div className="het-field-row">
                  <div className="het-field">
                    <label htmlFor="life-kind">Kind</label>
                    <select id="life-kind" name="kind" className="het-select" defaultValue="human">
                      {HETERONYM_KINDS.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="het-field">
                    <label htmlFor="life-note">Private note (optional)</label>
                    <input
                      id="life-note"
                      name="note"
                      type="text"
                      maxLength={80}
                      placeholder="Only you see this"
                      className="het-input"
                    />
                  </div>
                </div>
                <button type="submit" className="het-btn-primary">
                  Create life
                </button>
              </div>
            </form>
          </section>
        </div>

        <details
          className="het-panel het-danger-card"
          open={errorParam === "delete_confirm" || errorParam === "delete_failed"}
        >
          <summary className="het-danger-summary">
            <span>Danger zone · Delete this keeper</span>
          </summary>
          <div className="het-danger-body">
            <p className="het-muted">
              Permanently removes this keeper, its connected providers, sessions and heteronym
              lives. Apps will no longer recognize pairwise identifiers issued from this keeper. If
              you accidentally created a separate keeper with a second provider, delete that
              duplicate here so you can connect the provider onto your main keeper.
            </p>
            <form method="post" action="/account/delete" className="het-form-fields">
              <label className="het-confirm-check">
                <input type="checkbox" name="confirm" value="yes" required />
                <span>
                  I understand this permanently deletes this keeper and frees its providers.
                </span>
              </label>
              <div>
                <button type="submit" className="het-btn-danger">
                  Delete this keeper
                </button>
              </div>
            </form>
          </div>
        </details>
      </div>
    </HeteronymousShell>
  );
}
