/**
 * Precision cryptographic architecture schematic rendered with pure
 * @bitbaum/design-tokens CSS variables (zero hardcoded hex values).
 *
 * Visually explains the core guarantee in one glance:
 *   Upstream OAuth -> Private Root Keeper -> N Lives -> Unlinkable Per-App IDs
 */
export function TopologySchematic() {
  return (
    <figure className="het-schematic" aria-label="Cryptographic pairwise routing schematic">
      <div className="het-schematic-bar">
        <span className="het-schematic-title">ARCHITECTURE // PAIRWISE SUBJECT ISOLATION</span>
        <span className="het-schematic-spec">HMAC-SHA256 · RS256 · RFC 8414</span>
      </div>
      <div className="het-schematic-scroll" role="region" aria-label="Architecture diagram">
      <svg
        viewBox="0 0 920 264"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="het-schematic-svg"
        role="img"
        aria-label="One keeper links Google and GitHub privately, holds independent lives, and issues unlinkable pairwise subjects to Heidi, Loki, Solon, and OrangeCat"
      >
        {/* Column headers */}
        <text x="20" y="24" className="het-svg-label">01 / SIGN-IN METHODS</text>
        <text x="248" y="24" className="het-svg-label">02 / PRIVATE KEEPER VAULT</text>
        <text x="498" y="24" className="het-svg-label">03 / INDEPENDENT LIVES</text>
        <text x="720" y="24" className="het-svg-label">04 / UNLINKABLE APP IDS</text>

        {/* Subtle vertical zone dividers */}
        <line x1="224" y1="36" x2="224" y2="246" className="het-svg-rule" />
        <line x1="472" y1="36" x2="472" y2="246" className="het-svg-rule" />
        <line x1="696" y1="36" x2="696" y2="246" className="het-svg-rule" />

        {/* Connection paths: Providers -> Keeper */}
        <path d="M198 92 C226 92, 228 134, 258 134" className="het-svg-wire" />
        <path d="M198 164 C226 164, 228 134, 258 134" className="het-svg-wire" />

        {/* Connection paths: Keeper -> Lives */}
        <path d="M438 134 C468 134, 470 68, 498 68" className="het-svg-wire-active" />
        <path d="M438 134 C468 134, 470 120, 498 120" className="het-svg-wire" />
        <path d="M438 134 C468 134, 470 172, 498 172" className="het-svg-wire" />
        <path d="M438 134 C468 134, 470 224, 498 224" className="het-svg-wire" />

        {/* Connection paths: Lives -> Unlinkable App IDs */}
        <path d="M672 68 L720 68" className="het-svg-wire-active" />
        <path d="M672 120 L720 120" className="het-svg-wire" />
        <path d="M672 172 L720 172" className="het-svg-wire" />
        <path d="M672 224 L720 224" className="het-svg-wire" />

        {/* 01 Providers */}
        <rect x="20" y="68" width="178" height="48" rx="6" className="het-svg-node" />
        <text x="34" y="90" className="het-svg-node-title">Google OAuth</text>
        <text x="34" y="106" className="het-svg-node-sub">openid only · no email</text>

        <rect x="20" y="140" width="178" height="48" rx="6" className="het-svg-node" />
        <text x="34" y="162" className="het-svg-node-title">GitHub OAuth</text>
        <text x="34" y="178" className="het-svg-node-sub">no scope · no tokens</text>

        {/* 02 Private Keeper Vault */}
        <rect
          x="248"
          y="78"
          width="200"
          height="112"
          rx="8"
          strokeDasharray="4 4"
          className="het-svg-vault"
        />
        <rect x="260" y="96" width="176" height="76" rx="6" className="het-svg-node-core" />
        <circle cx="276" cy="116" r="4" className="het-svg-dot-live" />
        <text x="288" y="120" className="het-svg-node-title">Root Keeper</text>
        <text x="276" y="140" className="het-svg-node-sub">never leaves broker</text>
        <text x="276" y="156" className="het-svg-node-sub">0 bytes personal data</text>

        {/* 03 Lives */}
        <rect x="498" y="48" width="174" height="40" rx="6" className="het-svg-node-active" />
        <text x="512" y="66" className="het-svg-node-title">Root life</text>
        <text x="512" y="80" className="het-svg-node-sub">human · default</text>

        <rect x="498" y="100" width="174" height="40" rx="6" className="het-svg-node" />
        <text x="512" y="118" className="het-svg-node-title">Zurich Studio</text>
        <text x="512" y="132" className="het-svg-node-sub">organization · life_6f1…</text>

        <rect x="498" y="152" width="174" height="40" rx="6" className="het-svg-node" />
        <text x="512" y="170" className="het-svg-node-title">Alvaro</text>
        <text x="512" y="184" className="het-svg-node-sub">human · life_0a9b…</text>

        <rect x="498" y="204" width="174" height="40" rx="6" className="het-svg-node" />
        <text x="512" y="222" className="het-svg-node-title">Research Bot</text>
        <text x="512" y="236" className="het-svg-node-sub">agent · life_9d8c…</text>

        {/* 04 Unlinkable App IDs */}
        <rect x="720" y="48" width="180" height="40" rx="6" className="het-svg-node-active" />
        <text x="734" y="66" className="het-svg-node-title">Heidi</text>
        <text x="734" y="80" className="het-svg-node-sub">sub: dbwAzIhgVYqZ85…</text>

        <rect x="720" y="100" width="180" height="40" rx="6" className="het-svg-node" />
        <text x="734" y="118" className="het-svg-node-title">Loki</text>
        <text x="734" y="132" className="het-svg-node-sub">sub: sqmQhM+xvq+uVn…</text>

        <rect x="720" y="152" width="180" height="40" rx="6" className="het-svg-node" />
        <text x="734" y="170" className="het-svg-node-title">Solon</text>
        <text x="734" y="184" className="het-svg-node-sub">sub: eZXVQo/IBC1kI6…</text>

        <rect x="720" y="204" width="180" height="40" rx="6" className="het-svg-node" />
        <text x="734" y="222" className="het-svg-node-title">OrangeCat</text>
        <text x="734" y="236" className="het-svg-node-sub">sub: VhuCYGmA0QVK5k…</text>
      </svg>
      </div>
    </figure>
  );
}
