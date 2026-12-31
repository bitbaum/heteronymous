import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CLIENT_APPS } from "@/lib/clients";
import { isAliasHost, readConfig } from "@/lib/config";
import { pickLang } from "@/lib/copy";
import { getDb } from "@/lib/db/client";
import { HETERONYM_KINDS, listKeeperLives } from "@/lib/lives";
import { getAuth } from "@/lib/server";
import { enabledUpstreams, UPSTREAMS } from "@/lib/upstreams";
import { HeteronymousShell } from "../HeteronymousShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Keeper Dashboard",
  description: "Connect your sign-in providers once and manage your independent heteronym lives.",
};

const SHOWCASE_APP_IDS = new Set(["heidi", "loki", "solon", "orangecat"]);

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

  const previewApps = CLIENT_APPS.filter((a) => SHOWCASE_APP_IDS.has(a.id));
  const lives = await listKeeperLives(
    getDb(),
    session.user.id,
    config.pairwiseSecret,
    previewApps,
  );

  const canUnlink = accounts.length >= 2;
  const unlinkedUpstreams = enabled.filter((u) => !linkedIds.has(u.id));

  return (
    <HeteronymousShell currentPath="/account" signedIn lang={lang}>
      <div className="het-container">
        <header className="het-dash-head">
          <div>
            <span className="het-kicker">Keeper dashboard</span>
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
          <section className="het-card" aria-labelledby="providers-heading">
            <span className="het-kicker">Step 1 · Link once</span>
            <h2 id="providers-heading">Connected sign-in methods</h2>
            <p className="het-muted">
              Every provider listed below signs into this single root keeper. Unlinked providers
              never merge by email.
            </p>

            <ul className="het-list">
              {accounts.map((acc) => (
                <li key={`${acc.providerId}:${acc.accountId}`} className="het-list-row">
                  <div>
                    <strong>{labelFor(acc.providerId)}</strong>
                    <span className="het-sub-sector">Connected</span>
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
                      <button type="submit" className="acct-auth-button-quiet">
                        Connect {u.label}
                      </button>
                    </form>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="het-card" aria-labelledby="lives-heading">
            <span className="het-kicker">Step 2 · Heteronyms</span>
            <h2 id="lives-heading">Your lives ({lives.length})</h2>
            <p className="het-muted">
              Each life has its own <code>life_&lt;uuid&gt;</code> namespace and receives completely
              different pairwise subjects per app. When you hold more than one life, signing in to
              any connected app lets you pick which life enters.
            </p>

            <ul className="het-lives-list">
              {lives.map((life) => (
                <li key={life.id ?? "root"} className="het-life-card">
                  <div className="het-life-top">
                    <div>
                      <strong>{life.name}</strong>
                      <span className="het-tag">{life.isRoot ? "root" : life.kind}</span>
                      {life.note && <span className="het-sub-sector">{life.note}</span>}
                    </div>
                    {!life.isRoot && life.id && (
                      <div className="het-life-actions">
                        <form method="post" action="/account/lives">
                          <input type="hidden" name="action" value="delete" />
                          <input type="hidden" name="life_id" value={life.id} />
                          <button type="submit" className="het-btn-quiet">
                            Remove
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                  <div className="het-life-subs">
                    {life.subjects.map((s) => (
                      <div key={s.appId} className="het-mini-sub">
                        <span>{s.appName}</span>
                        <code>{s.sub.slice(0, 18)}…</code>
                      </div>
                    ))}
                  </div>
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
                </li>
              ))}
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
          className="het-card het-danger-card"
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
