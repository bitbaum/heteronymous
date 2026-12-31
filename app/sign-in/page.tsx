import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/server";

export const dynamic = "force-dynamic";

/** Friendly alias so direct visits to /sign-in never 404. */
export default async function SignInRedirectPage() {
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({ headers: await headers() });
    if (session?.user) redirect("/account");
  } catch {
    // Fall through to the sign-in box on /.
  }
  redirect("/#sign-in");
}
