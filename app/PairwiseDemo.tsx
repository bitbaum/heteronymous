"use client";

import { useEffect, useState } from "react";

interface DemoLife {
  id: string | null;
  name: string;
  kind: "human" | "agent" | "robot" | "organization" | "other";
}

const DEMO_APPS = [
  { id: "heidi", name: "Heidi", sector: "heidi.orangecat.ch" },
  { id: "loki", name: "Loki", sector: "loki.orangecat.ch" },
  { id: "solon", name: "Solon", sector: "solon.orangecat.ch" },
  { id: "orangecat", name: "OrangeCat", sector: "orangecat.ch" },
] as const;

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

const DEMO_SECRET = "heteronymous-playground-demo-secret";
const DEMO_KEEPER = "keeper_demo_01";

async function hmacBase64(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  const bytes = new Uint8Array(sig);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function makeLifeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `life_${crypto.randomUUID()}`;
  }
  const hex = () => Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0");
  return `life_${hex()}-${hex().slice(0, 4)}-4${hex().slice(0, 3)}-8${hex().slice(0, 3)}-${hex()}${hex().slice(0, 4)}`;
}

export function PairwiseDemo() {
  const [lives, setLives] = useState<DemoLife[]>(INITIAL_LIVES);
  const [activeIndex, setActiveIndex] = useState(0);
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<DemoLife["kind"]>("human");
  const [subs, setSubs] = useState<Record<string, string>>({});

  const active = lives[activeIndex] ?? lives[0]!;

  useEffect(() => {
    let cancelled = false;
    async function compute() {
      const next: Record<string, string> = {};
      for (const app of DEMO_APPS) {
        const input = active.id
          ? `${app.sector}.${DEMO_KEEPER}|persona|${active.id}`
          : `${app.sector}.${DEMO_KEEPER}`;
        next[app.id] = await hmacBase64(DEMO_SECRET, input);
      }
      if (!cancelled) setSubs(next);
    }
    void compute();
    return () => {
      cancelled = true;
    };
  }, [active]);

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

  return (
    <div className="het-demo" aria-label="Interactive pairwise subject demo">
      <div className="het-demo-head">
        <div>
          <span className="het-kicker">Interactive cryptography</span>
          <h2>One keeper, unlinkable IDs in every app</h2>
        </div>
        <p className="het-muted">
          Switch between lives below or add a new one. Every pair of <code>(life, app)</code> produces a
          different HMAC-SHA256 subject — no app can correlate your lives, and two apps cannot correlate you.
        </p>
      </div>

      <div className="het-life-pills" role="tablist" aria-label="Choose a life">
        {lives.map((life, index) => (
          <button
            key={life.id ?? "root"}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            className={`het-pill${index === activeIndex ? " het-pill-active" : ""}`}
            onClick={() => setActiveIndex(index)}
          >
            <span>{life.name}</span>
            <span className="het-tag">{life.kind}</span>
          </button>
        ))}
      </div>

      <div className="het-matrix" role="tabpanel">
        <div className="het-matrix-meta">
          <strong>{active.name}</strong>
          <code className="het-code-muted">{active.id ?? "root (keeper subject)"}</code>
        </div>
        <ul className="het-sub-list">
          {DEMO_APPS.map((app) => (
            <li key={app.id} className="het-sub-row">
              <div className="het-sub-app">
                <span className="het-sub-name">{app.name}</span>
                <span className="het-sub-sector">{app.sector}</span>
              </div>
              <code className="het-sub-val">{subs[app.id] ?? "computing…"}</code>
            </li>
          ))}
        </ul>
      </div>

      <form className="het-add-row" onSubmit={addLife}>
        <label className="sr-only" htmlFor="het-demo-name">
          New life name
        </label>
        <input
          id="het-demo-name"
          type="text"
          className="het-input"
          placeholder="Add another life (e.g. Pen Name, Lab Robot)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          maxLength={48}
        />
        <label className="sr-only" htmlFor="het-demo-kind">
          Kind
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
          Add life
        </button>
      </form>
    </div>
  );
}
