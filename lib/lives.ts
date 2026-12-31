import { createHash, randomUUID } from "node:crypto";
import {
  HETERONYM_KINDS,
  isHeteronymKind,
  MAX_HETERONYMS,
  type HeteronymKind,
} from "@bitbaum/accountkit/heteronyms";
import { and, asc, eq, like } from "drizzle-orm";
import type { ClientApp } from "./clients";
import { redirectUri } from "./clients";
import { heteronymLife, session, user } from "./db/schema";
import { isLifeId, LIFE_PREFIX, pairwiseSub, sectorOf } from "./subject";

export { HETERONYM_KINDS, isHeteronymKind, type HeteronymKind };
export const MAX_LIVES = MAX_HETERONYMS;
export const SHADOW_SEPARATOR = "|persona|";

export interface LifeSubjectPreview {
  appId: string;
  appName: string;
  sector: string;
  sub: string;
}

export interface KeeperLife {
  id: string | null;
  name: string;
  kind: HeteronymKind;
  note: string | null;
  isRoot: boolean;
  subjects: LifeSubjectPreview[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- works with both pg and pglite drizzle instances
type Db = any;

export function isShadowUserId(userId: string): boolean {
  return userId.includes(SHADOW_SEPARATOR);
}

/**
 * The internal shadow user id representing one heteronym life of a root keeper.
 *
 * Choosing `${keeperId}|persona|${lifeId}` makes @better-auth/oauth-provider's
 * built-in pairwise subject (`HMAC(secret, "${sector}.${userId}")`) produce
 * byte-for-byte the exact `pairwiseSub({ secret, sector, userId: keeperId, persona: lifeId })`
 * derivation specified in lib/subject.ts.
 */
export function shadowUserIdOf(keeperId: string, lifeId: string): string {
  if (!keeperId || isShadowUserId(keeperId)) {
    throw new Error("shadowUserIdOf: keeperId must be a root user id");
  }
  if (!isLifeId(lifeId)) {
    throw new Error(`shadowUserIdOf: lifeId must match ${LIFE_PREFIX}<uuid>`);
  }
  return `${keeperId}${SHADOW_SEPARATOR}${lifeId}`;
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export function subjectsForLife(
  secret: string,
  userId: string,
  lifeId: string | undefined,
  apps: readonly ClientApp[],
): LifeSubjectPreview[] {
  return apps.map((app) => {
    const sector = sectorOf(redirectUri(app));
    return {
      appId: app.id,
      appName: app.name,
      sector,
      sub: pairwiseSub({ secret, sector, userId, persona: lifeId }),
    };
  });
}

export async function hasExtraLives(db: Db, userId: string): Promise<boolean> {
  if (!userId || isShadowUserId(userId)) return false;
  const rows = (await db
    .select({ id: heteronymLife.id })
    .from(heteronymLife)
    .where(eq(heteronymLife.userId, userId))
    .limit(1)) as Array<{ id: string }>;
  return rows.length > 0;
}

export async function findKeeperLife(
  db: Db,
  userId: string,
  lifeId: string,
): Promise<{ id: string; name: string; kind: HeteronymKind; note: string | null } | null> {
  if (!userId || isShadowUserId(userId) || !isLifeId(lifeId)) return null;
  const rows = (await db
    .select({
      id: heteronymLife.id,
      name: heteronymLife.name,
      kind: heteronymLife.kind,
      note: heteronymLife.note,
    })
    .from(heteronymLife)
    .where(and(eq(heteronymLife.id, lifeId), eq(heteronymLife.userId, userId)))
    .limit(1)) as Array<{ id: string; name: string; kind: string; note: string | null }>;
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    kind: isHeteronymKind(row.kind) ? row.kind : "human",
    note: row.note,
  };
}

export async function listKeeperLives(
  db: Db,
  userId: string,
  pairwiseSecret: string,
  apps: readonly ClientApp[],
  rootName = "Root life",
): Promise<KeeperLife[]> {
  const rows = (await db
    .select()
    .from(heteronymLife)
    .where(eq(heteronymLife.userId, userId))
    .orderBy(asc(heteronymLife.createdAt))) as Array<{
    id: string;
    name: string;
    kind: string;
    note: string | null;
  }>;

  const root: KeeperLife = {
    id: null,
    name: rootName,
    kind: "human",
    note: null,
    isRoot: true,
    subjects: subjectsForLife(pairwiseSecret, userId, undefined, apps),
  };

  const extras: KeeperLife[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    kind: isHeteronymKind(row.kind) ? row.kind : "human",
    note: row.note,
    isRoot: false,
    subjects: subjectsForLife(pairwiseSecret, userId, row.id, apps),
  }));

  return [root, ...extras];
}

export async function createKeeperLife(
  db: Db,
  userId: string,
  input: { name: string; kind?: string; note?: string | null },
): Promise<
  { ok: true; id: string } | { ok: false; error: "invalid_name" | "invalid_kind" | "limit_reached" }
> {
  const name = input.name.trim();
  if (!name || name.length > 80) return { ok: false, error: "invalid_name" };
  const kind = input.kind ? input.kind.trim() : "human";
  if (!isHeteronymKind(kind)) return { ok: false, error: "invalid_kind" };
  const note = input.note?.trim() ? input.note.trim().slice(0, 80) : null;

  const existing = (await db
    .select({ id: heteronymLife.id })
    .from(heteronymLife)
    .where(eq(heteronymLife.userId, userId))) as Array<{ id: string }>;
  if (existing.length >= MAX_LIVES) return { ok: false, error: "limit_reached" };

  const id = `${LIFE_PREFIX}${randomUUID()}`;
  await db.insert(heteronymLife).values({ id, userId, name, kind, note });
  return { ok: true, id };
}

export async function updateKeeperLife(
  db: Db,
  userId: string,
  lifeId: string,
  input: { name: string; kind?: string; note?: string | null },
): Promise<{ ok: true } | { ok: false; error: "invalid_name" | "invalid_kind" | "not_found" }> {
  if (!isLifeId(lifeId)) return { ok: false, error: "not_found" };
  const name = input.name.trim();
  if (!name || name.length > 80) return { ok: false, error: "invalid_name" };
  const kind = input.kind ? input.kind.trim() : "human";
  if (!isHeteronymKind(kind)) return { ok: false, error: "invalid_kind" };
  const note = input.note?.trim() ? input.note.trim().slice(0, 80) : null;

  const updated = (await db
    .update(heteronymLife)
    .set({ name, kind, note })
    .where(and(eq(heteronymLife.id, lifeId), eq(heteronymLife.userId, userId)))
    .returning({ id: heteronymLife.id })) as Array<{ id: string }>;
  return updated.length > 0 ? { ok: true } : { ok: false, error: "not_found" };
}

/**
 * Ensures the shadow `user` row for a heteronym life exists so OIDC token and
 * userinfo lookups resolve cleanly without storing any PII or upstream account.
 * Preserves the keeper's `.invalid` upstream domain so the `idp` label claim
 * ("Google", "GitHub", ...) still reaches the app accurately.
 */
export async function ensureShadowLifeUser(
  db: Db,
  keeperId: string,
  lifeId: string,
  keeperEmail?: string | null,
): Promise<string> {
  const shadowId = shadowUserIdOf(keeperId, lifeId);
  const rawDomain = String(keeperEmail ?? "").split("@")[1] ?? "";
  const domain = rawDomain.endsWith(".invalid") ? rawDomain : "signin.invalid";
  const digest = createHash("sha256").update(shadowId).digest("hex").slice(0, 28);
  const email = `life-${digest}@${domain}`;
  const now = new Date();
  await db
    .insert(user)
    .values({
      id: shadowId,
      name: "",
      email,
      emailVerified: false,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({ target: user.id });
  return shadowId;
}

export async function deleteKeeperLife(db: Db, userId: string, lifeId: string): Promise<boolean> {
  if (!isLifeId(lifeId)) return false;
  const removed = (await db
    .delete(heteronymLife)
    .where(and(eq(heteronymLife.id, lifeId), eq(heteronymLife.userId, userId)))
    .returning({ id: heteronymLife.id })) as Array<{ id: string }>;
  if (removed.length === 0) return false;
  // Cascade-delete any shadow user row (and its shadow sessions/tokens) for this life.
  await db.delete(user).where(eq(user.id, shadowUserIdOf(userId, lifeId)));
  return true;
}

export async function cleanupKeeperShadowSessions(db: Db, keeperId: string): Promise<void> {
  if (!keeperId || isShadowUserId(keeperId)) return;
  const pattern = `${escapeLike(keeperId)}${SHADOW_SEPARATOR}%`;
  await db.delete(session).where(like(session.userId, pattern));
}

export async function cleanupKeeperShadowUsers(db: Db, keeperId: string): Promise<void> {
  if (!keeperId || isShadowUserId(keeperId)) return;
  const pattern = `${escapeLike(keeperId)}${SHADOW_SEPARATOR}%`;
  await db.delete(user).where(like(user.id, pattern));
}
