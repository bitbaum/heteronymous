import { randomUUID } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import type { ClientApp } from "./clients";
import { redirectUri } from "./clients";
import { heteronymLife } from "./db/schema";
import { isLifeId, LIFE_PREFIX, pairwiseSub, sectorOf } from "./subject";

export const HETERONYM_KINDS = ["human", "agent", "robot", "organization", "other"] as const;
export type HeteronymKind = (typeof HETERONYM_KINDS)[number];
export const MAX_LIVES = 25;

export function isHeteronymKind(value: unknown): value is HeteronymKind {
  return typeof value === "string" && (HETERONYM_KINDS as readonly string[]).includes(value);
}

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
): Promise<{ ok: true; id: string } | { ok: false; error: "invalid_name" | "invalid_kind" | "limit_reached" }> {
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

export async function deleteKeeperLife(db: Db, userId: string, lifeId: string): Promise<boolean> {
  if (!isLifeId(lifeId)) return false;
  const removed = (await db
    .delete(heteronymLife)
    .where(and(eq(heteronymLife.id, lifeId), eq(heteronymLife.userId, userId)))
    .returning({ id: heteronymLife.id })) as Array<{ id: string }>;
  return removed.length > 0;
}
