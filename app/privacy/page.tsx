import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { pickLang } from "@/lib/copy";
import { getAuth } from "@/lib/server";
import { HeteronymousShell } from "../HeteronymousShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Heteronymous stores, what it gives each app, and how to have it deleted.",
  robots: { index: true, follow: false },
};

/**
 * The privacy policy Meta (Facebook Login) and Apple ask for. Every sentence
 * here is what the code does, with the file that does it named in the comment
 * beside it. Change the code and this page together.
 */
export default async function Privacy() {
  const reqHeaders = await headers();
  const lang = pickLang(reqHeaders.get("accept-language"));
  let signedIn = false;
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({ headers: reqHeaders });
    signedIn = Boolean(session?.user);
  } catch {
    signedIn = false;
  }

  return (
    <HeteronymousShell currentPath="/privacy" signedIn={signedIn} lang={lang}>
      <div className="het-container">
        <article className="het-privacy-body">
          <span className="het-kicker">Code-backed privacy policy</span>
          <h1>Privacy</h1>
          <p className="het-lead">
            Heteronymous signs you in to bitbaum apps with an account you already have elsewhere
            (Google, Microsoft, Facebook, GitHub and others; the sign-in page shows the ones
            switched on). It keeps as little as it can, lets you link your own sign-in methods
            explicitly, and gives every app a different identifier for you.
          </p>

          <h2>What we ask the provider for</h2>
          {/* lib/upstreams.ts: disableDefaultScope on every provider. */}
          <p>
            Only who you are. Google, Slack and Twitch are asked for <code>openid</code>; Microsoft
            and LinkedIn for <code>openid</code> and <code>profile</code>; Facebook for{" "}
            <code>public_profile</code>; Discord for <code>identify</code>; GitLab for{" "}
            <code>read_user</code>; Reddit for <code>identity</code>; X for <code>users.read</code>{" "}
            and <code>tweet.read</code>; Apple and GitHub for no scope at all. We never ask for your
            email address. From the answer we keep one thing: the provider&apos;s identifier for
            you.
          </p>

          <h2>What we store</h2>
          {/* lib/db/schema.ts, lib/upstreams.ts pseudonymousUser, lib/auth.ts databaseHooks. */}
          <ul>
            <li>
              <strong>Accounts.</strong> One row per connected provider identity: the
              provider&apos;s name and its identifier for you. Your name and picture are not stored,
              and the email field holds a placeholder made from that identifier, which cannot
              receive mail. The provider&apos;s access, refresh and ID tokens are removed before the
              row is written. Two providers are never merged by email; you link another provider
              only while signed in.
            </li>
            <li>
              <strong>Heteronym lives.</strong> If you create additional lives on your keeper
              dashboard, we store the private label, kind and optional note you gave each life, plus
              its generated <code>life_&lt;uuid&gt;</code> identifier.
            </li>
            <li>
              <strong>Sessions.</strong> While you are signed in here, a session row holds a random
              token, its expiry (24 hours, renewed at most once an hour while you use it) and your
              browser&apos;s user-agent string. Your IP address is not recorded.
            </li>
            <li>
              <strong>Tokens for apps.</strong> When an app signs you in, we store the access token
              (valid for one hour) and refresh token (valid for 30 days) we issued to that app, so
              they can be checked and revoked.
            </li>
            <li>
              <strong>Short-lived records.</strong> A sign-in in progress keeps its state and the
              one-time code for the app for a few minutes; the code expires after ten minutes.
            </li>
          </ul>
          <p>Nothing about what you do inside any app is sent here or stored here.</p>

          <h2>What each app receives</h2>
          {/* lib/subject.ts pairwiseSub, lib/auth.ts appScopedEmail. */}
          <p>
            A <strong>pairwise subject</strong>: an identifier computed from the app&apos;s address
            and your account (or chosen life) here, different for every app. Two apps comparing
            their records cannot tell they hold the same person. An app that asks for an email
            address gets a placeholder made for that app alone, which cannot receive mail. The app
            is also told the name of the provider you chose (&quot;Google&quot;, &quot;GitHub&quot;),
            so that its account page can show you how you signed in. No app receives your name, your
            picture, your provider identifier or your provider&apos;s email.
          </p>

          <h2>Cookies</h2>
          <p>
            Only the cookies sign-in needs: your session here, set when you sign in, so that a
            second bitbaum app can sign you in without asking the provider again, and the state of a
            sign-in while it is in progress. There are no analytics or advertising cookies.
          </p>

          <h2>Deleting your data</h2>
          {/* lib/auth.ts user.deleteUser; account, session and heteronym_life rows cascade with the user. */}
          <p>
            You can delete your keeper yourself at any time from your{" "}
            <Link href="/account" prefetch={false}>
              keeper dashboard
            </Link>{" "}
            (Danger zone), or write to{" "}
            <a href="mailto:cato@orangecat.ch?subject=Heteronymous%20data">cato@orangecat.ch</a>.
            Deleting your keeper removes its provider identities, lives and sessions with it, and
            every app&apos;s identifier for you stops working. Each app keeps its own account for
            you; delete that in the app itself.
          </p>
        </article>
      </div>
    </HeteronymousShell>
  );
}
