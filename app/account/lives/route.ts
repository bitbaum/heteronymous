import { getAuth } from "@/lib/server";
import { getDb } from "@/lib/db/client";
import { createKeeperLife, deleteKeeperLife, updateKeeperLife } from "@/lib/lives";
import { readConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const origin = new URL(readConfig(process.env).url).origin;
  const from = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (from !== origin || (site && site !== "same-origin")) {
    return Response.redirect(`${origin}/account?error=life_failed`, 303);
  }

  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  if (!session?.user) return Response.redirect(`${origin}/`, 303);

  const form = await request.formData().catch(() => null);
  const action = String(form?.get("action") ?? "");

  if (action === "create") {
    const result = await createKeeperLife(getDb(), session.user.id, {
      name: String(form?.get("name") ?? ""),
      kind: String(form?.get("kind") ?? "human"),
      note: String(form?.get("note") ?? ""),
    });
    if (!result.ok) {
      return Response.redirect(`${origin}/account?error=${encodeURIComponent(result.error)}`, 303);
    }
    return Response.redirect(`${origin}/account?created=1`, 303);
  }

  if (action === "update") {
    const lifeId = String(form?.get("life_id") ?? "");
    const result = await updateKeeperLife(getDb(), session.user.id, lifeId, {
      name: String(form?.get("name") ?? ""),
      kind: String(form?.get("kind") ?? "human"),
      note: String(form?.get("note") ?? ""),
    });
    if (!result.ok) {
      const code = result.error === "not_found" ? "life_failed" : result.error;
      return Response.redirect(`${origin}/account?error=${encodeURIComponent(code)}`, 303);
    }
    return Response.redirect(`${origin}/account?updated=1`, 303);
  }

  if (action === "delete") {
    const lifeId = String(form?.get("life_id") ?? "");
    const ok = await deleteKeeperLife(getDb(), session.user.id, lifeId);
    return Response.redirect(`${origin}/account?${ok ? "removed=1" : "error=life_failed"}`, 303);
  }

  return Response.redirect(`${origin}/account?error=life_failed`, 303);
}
