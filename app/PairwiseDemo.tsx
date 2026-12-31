"use client";

import { useEffect, useState } from "react";

interface DemoLife {
  id: string | null;
  name: string;
  kind: "human" | "agent" | "robot" | "organization" | "other";
}

interface DemoApp {
  id: string;
  name: string;
  sector: string;
}

const INITIAL_APPS: DemoApp[] = [
  { id: "heidi", name: "Heidi", sector: "fragheidi.ch" },
  { id: "loki", name: "Loki", sector: "loki.orangecat.ch" },
  { id: "solon", name: "Solon", sector: "solon.orangecat.ch" },
  { id: "orangecat", name: "OrangeCat", sector: "orangecat.ch" },
];

const INITIAL_LIVES: DemoLife[] = [
  { id: null, name: "Root life", kind: "human" },
  {
    id: "life_6f1c2b9e-3d4a-4e5f-8a7b-0c1d2e3f4a5b",
    name: "Zurich Studio",
    kind: "organization",
  },
  {
    id: "life_0a9b8c7d-6e5f-4a3b-9c2d-1e0f9a8b7c6d",
    name: "Alvaro",
    kind: "human",
  },
  {
    id: "life_9d8c7b6a-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
    name: "Research Bot",
    kind: "agent",
  },
];

const VOTE_SCOPES = [
  { id: "solon:zurich-budget-2026", label: "Zurich Budget 2026" },
  { id: "solon:geneva-climate-2026", label: "Geneva Climate 2026" },
  { id: "heidi:community-grant-q1", label: "Heidi Grant Q1" },
] as const;

const DEMO_SECRET = "heteronymous-playground-demo-secret";
const DEMO_KEEPER = "keeper_demo_01";

async function hmacBytes(secret: string, message: string): Promise<Uint8Array> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return new Uint8Array(sig);
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hammingDistance(a: Uint8Array, b: Uint8Array): number {
  let diff = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    let x = a[i]! ^ b[i]!;
    while (x) {
      diff += x & 1;
      x >>= 1;
    }
  }
  return diff;
}

function makeLifeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `life_${crypto.randomUUID()}`;
  }
  const hex = () => Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0");
  return `life_${hex()}-${hex().slice(0, 4)}-4${hex().slice(0, 3)}-8${hex().slice(0, 3)}-${hex()}${hex().slice(0, 4)}`;
}

function normalizeHost(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0]?.trim() ?? "";
  if (!cleaned || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(cleaned)) return null;
  return cleaned;
}

export function PairwiseDemo() {
  const [mode, setMode] = useState<"pairwise" | "nullifier">("pairwise");
  const [lives, setLives] = useState<DemoLife[]>(INITIAL_LIVES);
  const [apps, setApps] = useState<DemoApp[]>(INITIAL_APPS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<DemoLife["kind"]>("human");
  const [customDomain, setCustomDomain] = useState("");
  const [voteScope, setVoteScope] = useState<string>(VOTE_SCOPES[0].id);
  const [subs, setSubs] = useState<Record<string, { b64: string; diffBits: number | null }>>({});
  const [nullifier, setNullifier] = useState<string>("");
  const [scopeSubs, setScopeSubs] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const active = lives[activeIndex] ?? lives[0]!;

  useEffect(() => {
    let cancelled = false;
    async function compute() {
      const next: Record<string, { b64: string; diffBits: number | null }> = {};
      for (const app of apps) {
        const rootBytes = await hmacBytes(DEMO_SECRET, `${app.sector}.${DEMO_KEEPER}`);
        if (!active.id) {
          next[app.id] = { b64: bytesToBase64(rootBytes), diffBits: null };
        } else {
          const lifeBytes = await hmacBytes(
            DEMO_SECRET,
            `${app.sector}.${DEMO_KEEPER}|persona|${active.id}`,
          );
          next[app.id] = {
            b64: bytesToBase64(lifeBytes),
            diffBits: hammingDistance(rootBytes, lifeBytes),
          };
        }
      }
      if (!cancelled) setSubs(next);
    }
    void compute();
    return () => {
      cancelled = true;
    };
  }, [active, apps]);

  useEffect(() => {
    if (mode !== "nullifier") return;
    let cancelled = false;
    async function computeNullifier() {
      const tagBytes = await hmacBytes(DEMO_SECRET, `person:${voteScope}:${DEMO_KEEPER}`);
      const perLife: Record<string, string> = {};
      for (const life of lives) {
        const input = life.id
          ? `solon.orangecat.ch.${DEMO_KEEPER}|persona|${life.id}`
          : `solon.orangecat.ch.${DEMO_KEEPER}`;
        perLife[life.id ?? "root"] = bytesToBase64(await hmacBytes(DEMO_SECRET, input));
      }
      if (!cancelled) {
        setNullifier(bytesToHex(tagBytes));
        setScopeSubs(perLife);
      }
    }
    void computeNullifier();
    return () => {
      cancelled = true;
    };
  }, [mode, voteScope, lives]);

  function addLife(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const created: DemoLife = { id: makeLifeId(), name: trimmed.slice(0, 48), kind: newKind };
    setLives((prev) => {
      const updated = [...prev, created];
      setActiveIndex(updated.length - 1);
      return updated;
    });
    setNewName("");
  }

  function addCustomApp(e: React.FormEvent) {
    e.preventDefault();
    const host = normalizeHost(customDomain);
    if (!host) return;
    if (apps.some((a) => a.sector === host)) {
      setCustomDomain("");
      return;
    }
    const label = host.split(".")[0] ?? host;
    const title = label.charAt(0).toUpperCase() + label.slice(1);
    setApps((prev) => [...prev, { id: host, name: title, sector: host }]);
    setCustomDomain("");
  }

  function removeCustomLife(index: number) {
    if (index === 0) return;
    setLives((prev) => prev.filter((_, i) => i !== index));
    setActiveIndex((cur) => (cur >= index ? Math.max(0, cur - 1) : cur));
  }

  async function copyVal(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1500);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <div className="het-lab" aria-label="Interactive cryptography lab">
      <div className="het-lab-top">
        <div>
          <span className="het-kicker">LIVE TELEMETRY // WEB CRYPTO HMAC-SHA256</span>
          <h2>Inspect the cryptography in real time</h2>
          <p className="het-muted">
            Computed locally in your browser using the exact derivation pinned in{" "}
            <code>lib/subject.ts</code> and <code>@bitbaum/accountkit/heteronyms</code>.
          </p>
        </div>

        <div className="het-mode-switch" role="tablist" aria-label="Cryptography mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "pairwise"}
            className={`het-mode-btn${mode === "pairwise" ? " het-mode-btn-active" : ""}`}
            onClick={() => setMode("pairwise")}
          >
            Pairwise App IDs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "nullifier"}
            className={`het-mode-btn${mode === "nullifier" ? " het-mode-btn-active" : ""}`}
            onClick={() => setMode("nullifier")}
          >
            One-Human-One-Vote Nullifier
          </button>
        </div>
      </div>

      {mode === "pairwise" ? (
        <>
          <div className="het-life-pills" role="tablist" aria-label="Choose a life">
            {lives.map((life, index) => (
              <div key={life.id ?? "root"} className="het-pill-group">
                <button
                  type="button"
                  role="tab"
                  aria-selected={index === activeIndex}
                  className={`het-pill${index === activeIndex ? " het-pill-active" : ""}`}
                  onClick={() => setActiveIndex(index)}
                >
                  <span>{life.name}</span>
                  <span className="het-tag">{life.kind}</span>
                </button>
                {index >= INITIAL_LIVES.length && (
                  <button
                    type="button"
                    className="het-pill-x"
                    onClick={() => removeCustomLife(index)}
                    aria-label={`Remove ${life.name}`}
                    title={`Remove ${life.name}`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="het-matrix" role="tabpanel">
            <div className="het-matrix-meta">
              <div className="het-matrix-who">
                <strong>{active.name}</strong>
                <span className="het-status-chip">
                  <span className="het-dot-live" aria-hidden="true" />
                  {active.id ? "Unlinkable from Root · ~50% bit avalanche" : "Baseline root subject"}
                </span>
              </div>
              <code className="het-code-muted">{active.id ?? "root (keeper subject)"}</code>
            </div>

            <ul className="het-sub-list">
              {apps.map((app) => {
                const entry = subs[app.id];
                const pct =
                  entry?.diffBits != null ? ((entry.diffBits / 256) * 100).toFixed(1) : null;
                return (
                  <li key={app.id} className="het-sub-row">
                    <div className="het-sub-app">
                      <span className="het-sub-name">{app.name}</span>
                      <span className="het-sub-sector">{app.sector}</span>
                    </div>
                    <div className="het-sub-actions">
                      {entry?.diffBits != null && (
                        <span
                          className="het-diff-badge tabular"
                          title="Hamming distance against Root life's subject on this app"
                        >
                          {entry.diffBits}/256 bits ({pct}%)
                        </span>
                      )}
                      <code className="het-sub-val tabular">{entry?.b64 ?? "computing…"}</code>
                      {entry?.b64 && (
                        <button
                          type="button"
                          className="het-copy-btn"
                          onClick={() => copyVal(app.id, entry.b64)}
                          aria-label={`Copy ${app.name} pairwise subject`}
                        >
                          {copiedId === app.id ? "Copied" : "Copy"}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="het-lab-forms">
            <form className="het-add-row" onSubmit={addLife}>
              <label className="sr-only" htmlFor="het-demo-name">
                New life name
              </label>
              <input
                id="het-demo-name"
                type="text"
                className="het-input"
                placeholder="Add a life (e.g. Pen Name, Lab Robot)…"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={48}
              />
              <label className="sr-only" htmlFor="het-demo-kind">
                New life kind
              </label>
              <select
                id="het-demo-kind"
                className="het-select"
                value={newKind}
                onChange={(e) => setNewKind(e.target.value as DemoLife["kind"])}
              >
                <option value="human">human</option>
                <option value="organization">organization</option>
                <option value="agent">agent</option>
                <option value="robot">robot</option>
                <option value="other">other</option>
              </select>
              <button type="submit" className="het-btn-secondary">
                + Add life
              </button>
            </form>

            <form className="het-domain-row" onSubmit={addCustomApp}>
              <label className="sr-only" htmlFor="het-demo-domain">
                Test any app domain
              </label>
              <input
                id="het-demo-domain"
                type="text"
                className="het-input"
                placeholder="Test any app domain (e.g. myapp.ch)…"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                maxLength={64}
              />
              <button type="submit" className="het-btn-quiet">
                Derive domain
              </button>
            </form>
          </div>
        </>
      ) : (
        <div className="het-nullifier-view" role="tabpanel">
          <div className="het-scope-bar">
            <div className="het-life-pills" role="group" aria-label="Choose a voting scope">
              {VOTE_SCOPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`het-pill${voteScope === s.id ? " het-pill-active" : ""}`}
                  onClick={() => setVoteScope(s.id)}
                >
                  <span>{s.label}</span>
                  <span className="het-tag">{s.id}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="het-matrix">
            <div className="het-matrix-meta">
              <div className="het-matrix-who">
                <strong>Scope: {voteScope}</strong>
                <span className="het-status-chip">
                  <span className="het-dot-live" aria-hidden="true" />
                  1 keeper = 1 vote · 0 cross-scope link
                </span>
              </div>
              <code className="het-code-muted">HMAC-SHA256(&quot;person:&quot; + scope + &quot;:&quot; + keeper)</code>
            </div>

            <ul className="het-sub-list">
              {lives.map((life) => {
                const key = life.id ?? "root";
                const appSub = scopeSubs[key] ?? "computing…";
                return (
                  <li key={key} className="het-null-row">
                    <div className="het-sub-app">
                      <span className="het-sub-name">
                        {life.name} <span className="het-tag">{life.kind}</span>
                      </span>
                      <span className="het-sub-sector">Solon sub: {appSub.slice(0, 22)}…</span>
                    </div>
                    <div className="het-sub-actions">
                      <span className="het-diff-badge">Same nullifier</span>
                      <code className="het-sub-val tabular">{nullifier.slice(0, 32)}…</code>
                      {nullifier && (
                        <button
                          type="button"
                          className="het-copy-btn"
                          onClick={() => copyVal(`null-${key}`, nullifier)}
                          aria-label={`Copy personTag nullifier for ${life.name}`}
                        >
                          {copiedId === `null-${key}` ? "Copied" : "Copy"}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="het-note">
            Every life above holds a completely different public identity on Solon, yet inside{" "}
            <code>{voteScope}</code> all of them map to the exact same cryptographic nullifier —
            preventing double voting without revealing who you are. Switch scopes above to watch the
            nullifier rotate completely so no two organizations can correlate voters.
          </p>
        </div>
      )}
    </div>
  );
}
