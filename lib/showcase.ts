/**
 * Structured, factual content for the Heteronymous flagship showcase:
 * - Why heteronymity matters in the AI/agentic era
 * - Everything shipped in @bitbaum/accountkit
 * - Honest comparison against mainstream identity platforms
 */

export const WHY_PILLARS = [
  {
    number: "01",
    title: "The single-ID trap",
    body: "Most sign-in systems collapse every part of your life into one email address or master number. The moment two databases share that key, your language lessons, civic votes, work studio and personal messages become joinable into one permanent profile.",
  },
  {
    number: "02",
    title: "Many full lives, one accountable keeper",
    body: "Named after Fernando Pessoa’s heteronyms — distinct literary lives with their own voices and histories. Under one login you can hold separate, complete accounts for yourself, a pen name, a company studio, an AI agent or a robot. They can even converse with each other while nothing public connects them.",
  },
  {
    number: "03",
    title: "Built for the age of agents and robots",
    body: "AI agents and physical robots need real accounts with scoped permissions, audit trails and clean ownership transfers — without inheriting their keeper’s human identity. When a teammate or organization takes over a life, a single-use SHA-256 handover strips every prior link and session atomically.",
  },
] as const;

export const CAPABILITY_GROUPS = [
  {
    kicker: "Every way in",
    title: "Sign in how people actually want",
    items: [
      "Email & password with scrypt/bcrypt legacy migration",
      "Magic links paired with 6-digit cross-device codes",
      "Passkeys (WebAuthn) with Conditional UI autofill on email focus",
      "Google, GitHub, OrangeCat, Discord, Microsoft, Apple, X & more",
      "TOTP authenticator 2FA with single-use backup codes",
      "Lightning wallet login (LNURL-auth, zero payment)",
      "Desktop & CLI device pairing with human approval",
    ],
  },
  {
    kicker: "Edge cases solved",
    title: "Zero dead ends on real screens",
    items: [
      "Clear sign-in guidance (opt-in identify: \"clear\" tells unregistered vs wrong password vs no password set)",
      "Password recovery & reset that also repairs imported or provider-first accounts",
      "Provider-first accounts can add an email & password later without losing data",
      "Explicit provider linking while signed in — never silent email-collision takeovers",
      "Last-method protection so you can never lock yourself out",
      "15-minute step-up session freshness before sensitive changes",
      "Built-in UI copy in 8 languages (en, de, gsw, fr, it, ru, rm — formal & informal)",
    ],
  },
  {
    kicker: "Heteronyms",
    title: "First-class multi-identity circles",
    items: [
      "Create up to 25 full, independent lives (human, organization, agent, robot, other)",
      "One-click switching via signed HttpOnly Better Auth session cookies",
      "Drop-in <HeteronymPanel />, <AccountPanel heteronyms /> and useHeteronyms() hook",
      "One-level circles: a keeper holds lives; a life can never secretly nest another",
      "D6a permanent independence once a life takes its own login",
      "D9 atomic single-use SHA-256 handover cutting keeper links before assigning recipient email",
      "D6 circle-wide sign-out revoking every active life together",
    ],
  },
  {
    kicker: "Privacy & ops",
    title: "Owned infrastructure, zero lock-in",
    items: [
      "OIDC Core 8.1 pairwise HMAC-SHA256 subjects — two apps cannot correlate you",
      "Zero-PII broker: never requests or stores your legal name, avatar or upstream email",
      "Per-app .invalid email placeholders (RFC 2606) when an app requests email scope",
      "Per-scope cryptographic personTag nullifiers for one-keeper-one-vote governance",
      "Proxy-hop rate limiting via @bitbaum/limitkit across credential, mail and auth buckets",
      "100% open-source MIT on standard Postgres + Drizzle ORM",
    ],
  },
] as const;

export interface ComparisonRow {
  feature: string;
  heteronymous: string;
  clerk: string;
  auth0: string;
  supabase: string;
  betterAuth: string;
  authjs: string;
  keycloak: string;
}

export const COMPARISON_ROWS: readonly ComparisonRow[] = [
  {
    feature: "License & hosting",
    heteronymous: "MIT · self-hosted on your Postgres",
    clerk: "Proprietary SaaS",
    auth0: "Proprietary SaaS",
    supabase: "Apache-2.0 / hosted",
    betterAuth: "MIT · library (DIY UI)",
    authjs: "ISC · library (DIY UI)",
    keycloak: "Apache-2.0 · JVM server",
  },
  {
    feature: "Per-MAU pricing",
    heteronymous: "$0 (runs on your DB)",
    clerk: "Free tier, then per-MAU",
    auth0: "Free tier, then per-MAU",
    supabase: "Free tier, then per-MAU",
    betterAuth: "$0",
    authjs: "$0",
    keycloak: "$0 (extra JVM ops)",
  },
  {
    feature: "Native heteronyms (multi-life circles + atomic handover)",
    heteronymous: "Built in (DB, plugin, UI)",
    clerk: "Not built in",
    auth0: "Not built in",
    supabase: "Not built in",
    betterAuth: "Custom build",
    authjs: "Custom build",
    keycloak: "Not built in",
  },
  {
    feature: "Pairwise OIDC subjects across apps",
    heteronymous: "Built in by default",
    clerk: "Not built in",
    auth0: "Not built in",
    supabase: "Not built in",
    betterAuth: "Plugin config",
    authjs: "Not built in",
    keycloak: "Optional per client",
  },
  {
    feature: "Zero-PII OAuth broker (no upstream email stored)",
    heteronymous: "Yes (by design)",
    clerk: "Stores email & profile",
    auth0: "Stores email & profile",
    supabase: "Stores email & profile",
    betterAuth: "Stores email by default",
    authjs: "Stores email by default",
    keycloak: "Stores email by default",
  },
  {
    feature: "Explicit-only provider linking (blocks email takeover)",
    heteronymous: "Yes (enforced)",
    clerk: "Auto-links verified email",
    auth0: "Rule/Action config",
    supabase: "Auto-links by email",
    betterAuth: "Configurable",
    authjs: "Configurable",
    keycloak: "Configurable",
  },
  {
    feature: "Passkeys + 6-digit codes + TOTP + Lightning",
    heteronymous: "All built in",
    clerk: "Passkeys, OTP, TOTP (paid add-ons)",
    auth0: "Passkeys, OTP, TOTP (tiered)",
    supabase: "OTP, TOTP (no native passkeys)",
    betterAuth: "Plugins (no Lightning)",
    authjs: "Partial (no TOTP/Lightning)",
    keycloak: "WebAuthn, TOTP (no Lightning)",
  },
  {
    feature: "Ready UI + clear sign-in guidance + 8 languages",
    heteronymous: "Built in (en/de/gsw/fr/it/ru/rm)",
    clerk: "Hosted UI (localization)",
    auth0: "Universal Login",
    supabase: "Separate UI kit / DIY",
    betterAuth: "DIY UI",
    authjs: "Minimal default / DIY",
    keycloak: "Freemarker themes",
  },
  {
    feature: "Where each shines",
    heteronymous: "Privacy-first multi-app & agentic fleets",
    clerk: "Fast SaaS & org billing UI",
    auth0: "Enterprise SAML / SCIM",
    supabase: "All-in-one Supabase stack",
    betterAuth: "TypeScript auth engine (powers us)",
    authjs: "Lightweight OAuth sessions",
    keycloak: "Enterprise IAM federation",
  },
];
