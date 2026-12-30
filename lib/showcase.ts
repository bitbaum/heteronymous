/**
 * Structured, factual, source-backed content for Heteronymous:
 * - Why heteronymity matters (humans, profiles, studios, AI agents & robots)
 * - Philosophy & taxonomy (Anonymous vs. Pseudonymous vs. Heteronymous)
 * - Intellectual lineage (Pessoa, Chaum, Satoshi, Snowden, Cypherpunk tradition)
 * - Everything shipped in @bitbaum/accountkit
 * - Honest, linked comparison against 8 mainstream auth platforms
 */

export interface PlatformRef {
  id:
    | "clerk"
    | "auth0"
    | "supabase"
    | "betterAuth"
    | "authjs"
    | "keycloak"
    | "logto"
    | "ory";
  name: string;
  shortName: string;
  url: string;
  summary: string;
}

export const PLATFORMS: readonly PlatformRef[] = [
  {
    id: "clerk",
    name: "Clerk",
    shortName: "Clerk",
    url: "https://clerk.com",
    summary: "Polished hosted SaaS with drop-in React/Next.js components and B2B org billing UI.",
  },
  {
    id: "auth0",
    name: "Auth0",
    shortName: "Auth0",
    url: "https://auth0.com",
    summary: "Mature enterprise IAM with SAML/SCIM, compliance certifications, and Actions pipelines.",
  },
  {
    id: "supabase",
    name: "Supabase Auth",
    shortName: "Supabase Auth",
    url: "https://supabase.com/auth",
    summary: "Open-source GoTrue auth tightly integrated with Postgres Row Level Security (RLS).",
  },
  {
    id: "betterAuth",
    name: "Better Auth",
    shortName: "Better Auth",
    url: "https://www.better-auth.com",
    summary: "MIT TypeScript auth framework running directly on your database — the engine inside AccountKit.",
  },
  {
    id: "authjs",
    name: "Auth.js",
    shortName: "Auth.js",
    url: "https://authjs.dev",
    summary: "Lightweight open-source OAuth and session layer for web frameworks (DIY UI & MFA).",
  },
  {
    id: "logto",
    name: "Logto",
    shortName: "Logto",
    url: "https://logto.io",
    summary: "Modern open-source OIDC/OAuth identity server with pre-built UI and Account Center.",
  },
  {
    id: "ory",
    name: "Ory Kratos",
    shortName: "Ory Kratos",
    url: "https://www.ory.sh/kratos",
    summary: "API-first, headless Apache-2.0 identity engine separating identity state from app UI.",
  },
  {
    id: "keycloak",
    name: "Keycloak",
    shortName: "Keycloak",
    url: "https://www.keycloak.org",
    summary: "Self-hosted Apache-2.0 Java IAM server for enterprise OIDC, SAML, and LDAP federation.",
  },
] as const;

export const WHY_PILLARS = [
  {
    number: "01",
    title: "The single-ID trap",
    body: "Most sign-in systems collapse every part of your life into one email address or master number. The moment two databases share that key, your language lessons, civic votes, work studio and personal messages become joinable into one permanent dossier.",
  },
  {
    number: "02",
    title: "Many full lives, one accountable keeper",
    body: "Named after Fernando Pessoa’s heteronyms — distinct literary lives with their own voices and histories. Under one login you can hold separate, complete accounts for yourself, a pen name, a company studio, an AI agent or a robot — with or without a public profile.",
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
      "No forced profile: authentication stays strictly separate from social profiles",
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
  logto: string;
  ory: string;
  keycloak: string;
}

export const COMPARISON_ROWS: readonly ComparisonRow[] = [
  {
    feature: "License & hosting",
    heteronymous: "MIT · self-hosted on your Postgres",
    clerk: "Proprietary SaaS",
    auth0: "Proprietary SaaS",
    supabase: "Apache-2.0 / hosted",
    betterAuth: "MIT · TS library",
    authjs: "ISC · library",
    logto: "MPL-2.0 · Cloud / OSS",
    ory: "Apache-2.0 · Cloud / OSS",
    keycloak: "Apache-2.0 · JVM server",
  },
  {
    feature: "Per-user pricing",
    heteronymous: "$0 (runs on your DB)",
    clerk: "Free tier, then per-MRU",
    auth0: "Free tier, then per-MAU",
    supabase: "50k MAU free, then low overage",
    betterAuth: "$0",
    authjs: "$0",
    logto: "50k MAU cloud / $0 OSS",
    ory: "Usage cloud / $0 OSS",
    keycloak: "$0 (JVM ops overhead)",
  },
  {
    feature: "Native heteronyms (multi-life circles + handover)",
    heteronymous: "Built in (DB, plugin, UI)",
    clerk: "Not built in",
    auth0: "Not built in",
    supabase: "Not built in",
    betterAuth: "Custom build",
    authjs: "Custom build",
    logto: "Not built in",
    ory: "Custom build",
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
    logto: "Not built in",
    ory: "Via Hydra pairwise config",
    keycloak: "Optional per client",
  },
  {
    feature: "Zero-PII broker (no upstream email or profile stored)",
    heteronymous: "Yes (by design)",
    clerk: "Stores email & profile",
    auth0: "Stores email & profile",
    supabase: "Stores email & profile",
    betterAuth: "Stores email by default",
    authjs: "Stores email by default",
    logto: "Stores email & profile",
    ory: "Configurable schema",
    keycloak: "Stores email & profile",
  },
  {
    feature: "Explicit-only provider linking (blocks silent email merge)",
    heteronymous: "Yes (enforced)",
    clerk: "Auto-links verified email",
    auth0: "Rule/Action config",
    supabase: "Auto-links by email",
    betterAuth: "Configurable",
    authjs: "Configurable",
    logto: "Configurable",
    ory: "Configurable",
    keycloak: "Configurable",
  },
  {
    feature: "Passkeys + 6-digit codes + TOTP + Lightning",
    heteronymous: "All built in",
    clerk: "Passkeys, OTP, TOTP",
    auth0: "Passkeys, OTP, TOTP",
    supabase: "OTP, TOTP (no native passkeys)",
    betterAuth: "Plugins (no Lightning)",
    authjs: "Partial (no TOTP/Lightning)",
    logto: "Passkeys, OTP, TOTP",
    ory: "WebAuthn, TOTP (no Lightning)",
    keycloak: "WebAuthn, TOTP (no Lightning)",
  },
  {
    feature: "Ready UI + clear guidance + 8 languages",
    heteronymous: "Built in (en/de/gsw/fr/it/ru/rm)",
    clerk: "Drop-in UI components",
    auth0: "Universal Login",
    supabase: "Minimal / BYO UI",
    betterAuth: "Headless / BYO UI",
    authjs: "Minimal / BYO UI",
    logto: "Pre-built UI & Account Center",
    ory: "Headless API (BYO UI)",
    keycloak: "Freemarker themes",
  },
  {
    feature: "Where each shines",
    heteronymous: "Privacy-first multi-app & agentic fleets",
    clerk: "Fast SaaS & org billing UI",
    auth0: "Enterprise SAML / SCIM",
    supabase: "Postgres + RLS backend stack",
    betterAuth: "TS auth engine (powers us)",
    authjs: "Simple framework OAuth",
    logto: "Modern OSS multi-tenant IAM",
    ory: "Zero-trust headless APIs",
    keycloak: "On-prem LDAP / enterprise IAM",
  },
] as const;

export const BORROWED_AND_NEXT = {
  studied: [
    {
      from: "Better Auth",
      url: "https://www.better-auth.com",
      what: "We build directly on Better Auth’s TypeScript engine, Drizzle adapter, WebAuthn passkeys, and OAuth2/OIDC provider rather than reinventing auth primitives.",
    },
    {
      from: "Clerk & Logto",
      url: "https://clerk.com",
      what: "Drop-in account panels, smooth multi-session switching, and a dedicated Account Center so every app gets a consistent UX without rebuilding forms.",
    },
    {
      from: "Ory Kratos",
      url: "https://www.ory.sh/kratos",
      what: "Clean separation between cryptographic identity and application data — no app is forced into a bloated social profile schema.",
    },
    {
      from: "Keycloak",
      url: "https://www.keycloak.org",
      what: "Standards-compliant OIDC Core 8.1 pairwise subject derivation and PKCE S256 across an entire fleet of apps.",
    },
  ],
  roadmap: [
    "Scoped delegation tokens so an agent or robot life can carry time-bounded permissions without holding its keeper’s session.",
    "Optional B2B organization roles & enterprise SAML/SCIM bridges for teams adopting @bitbaum/accountkit.",
    "Synced passkey backup diagnostics & hardware-key step-up policies for high-sensitivity actions.",
    "Self-hosted federation so independent communities can run their own Heteronymous brokers with the exact same open protocol.",
  ],
} as const;

export interface SpectrumEntry {
  kind: string;
  continuity: string;
  unlinkable: string;
  accountable: string;
  profileRequired: string;
  meaning: string;
}

export const IDENTITY_SPECTRUM: readonly SpectrumEntry[] = [
  {
    kind: "Master ID / Real name",
    continuity: "Permanent",
    unlinkable: "No — every DB joins on one key",
    accountable: "Yes (legal identity)",
    profileRequired: "Usually forced",
    meaning: "One email, phone number, or government ID reused across every service. Maximum surveillance leverage.",
  },
  {
    kind: "Anonymous",
    continuity: "None",
    unlinkable: "Yes",
    accountable: "No",
    profileRequired: "No",
    meaning: "No persistent handle at all. Useful for one-off reading or whistleblowing, but impossible to build reputation, own work, or continue a conversation.",
  },
  {
    kind: "Pseudonymous",
    continuity: "Single mask",
    unlinkable: "Only if never reused",
    accountable: "Within one mask",
    profileRequired: "Optional",
    meaning: "One alternate name over the same voice (Samuel Clemens → Mark Twain, or a reused handle). Still collapses into one graph whenever reused across contexts.",
  },
  {
    kind: "Heteronymous",
    continuity: "Independent per life",
    unlinkable: "Yes — cryptographic per (life, app)",
    accountable: "Yes (one keeper, optional per-scope nullifier)",
    profileRequired: "No — strictly optional per app",
    meaning: "Multiple complete, distinct lives under one keeper — human, pen name, studio, agent, or robot — unlinkable across apps and across lives, able to converse, and cleanly transferable.",
  },
  {
    kind: "Profile",
    continuity: "App-local surface",
    unlinkable: "Depends on underlying ID",
    accountable: "Display layer only",
    profileRequired: "Is the profile",
    meaning: "Avatar, bio, and display name. A presentation layer inside a specific community — never a prerequisite for authentication.",
  },
  {
    kind: "Agent / Robot",
    continuity: "Full independent life",
    unlinkable: "Yes — isolated from human keeper",
    accountable: "Auditable & transferable",
    profileRequired: "No",
    meaning: "A non-human actor with its own real account, scoped keys, and atomic handover when stewardship changes — never impersonating its human keeper.",
  },
] as const;

export interface LineageEntry {
  who: string;
  era: string;
  idea: string;
  relation: string;
}

export const LINEAGE_THINKERS: readonly LineageEntry[] = [
  {
    who: "Fernando Pessoa",
    era: "Lisbon, 1888–1935",
    idea: "Distinguished heteronyms from mere pseudonyms: Alberto Caeiro, Ricardo Reis, and Álvaro de Campos were not pen names for Pessoa’s own voice, but independent literary lives with their own biographies, philosophies, and styles — even debating each other in print.",
    relation:
      "Gives Heteronymous both its name and its core design rule: one accountable keeper can hold up to 25 full, independent lives that never collapse into a single persona.",
  },
  {
    who: "David Chaum",
    era: "Communications of the ACM, 1985",
    idea: "In “Security Without Identification: Transaction Systems to Make Big Brother Obsolete”, Chaum warned against the “dossier society” and invented unlinkable digital pseudonyms — a distinct cryptographic identifier for every organization you deal with.",
    relation:
      "Directly implemented in our OIDC Core 8.1 HMAC-SHA256 pairwise subjects: two apps comparing databases cannot tell they hold the same keeper.",
  },
  {
    who: "Satoshi Nakamoto",
    era: "Bitcoin Whitepaper, Section 10 (2008)",
    idea: "Separated an invention’s authority from any real-world legal person and prescribed generating a fresh key pair for each transaction to prevent linkage — while candidly warning that reusing or combining inputs still leaks ownership via graph analysis.",
    relation:
      "Why Heteronymous refuses to reuse a global email or master ID across apps, and why unlinked providers never silently merge behind the scenes.",
  },
  {
    who: "Edward Snowden",
    era: "2013 disclosures",
    idea: "Demonstrated that modern mass surveillance relies primarily on metadata graphs — who interacts with which service, where, and when — rather than only reading message content.",
    relation:
      "Why our broker requests zero upstream email, name, or avatar, drops provider tokens before storage, disables IP tracking on broker sessions, and issues RFC 2606 .invalid placeholders.",
  },
  {
    who: "John McAfee & the Cypherpunk tradition",
    era: "1990s–2020s",
    idea: "Advocated radical individual sovereignty over keys, devices, and digital boundaries rather than surrendering a single unified dossier to centralized identity gatekeepers.",
    relation:
      "Why everything here is MIT open source, self-hostable on standard Postgres, supports passkeys and Lightning LNURL-auth, and lets any life take its own login and become permanently independent.",
  },
] as const;

export const CONCEPT_TO_CODE = [
  {
    concept: "Chaum’s unlinkable pseudonyms",
    code: "pairwiseSubject() · HMAC-SHA256(secret, sector + userId + lifeId)",
    where: "packages/accountkit/src/heteronyms/proofs.ts",
  },
  {
    concept: "Pessoa’s heteronyms",
    code: "createHeteronyms() + <HeteronymPanel /> + /api/auth/heteronyms/*",
    where: "packages/accountkit/src/heteronyms/",
  },
  {
    concept: "Identity without a forced profile",
    code: "pseudonymousUser() · zero upstream email, name, or avatar stored",
    where: "lib/upstreams.ts",
  },
  {
    concept: "One-keeper-one-vote without a master ID",
    code: "personTag() · per-scope cryptographic nullifier",
    where: "packages/accountkit/src/heteronyms/proofs.ts",
  },
  {
    concept: "Clean agent & robot stewardship transfer",
    code: "D9 atomic single-use SHA-256 handover stripping prior keeper links",
    where: "packages/accountkit/src/heteronyms/index.ts",
  },
] as const;
