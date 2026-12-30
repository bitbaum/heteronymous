"use client";

import { useState } from "react";

export function CopySnippet({ code, label = "TypeScript · Next.js" }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="het-code-card">
      <div className="het-code-bar">
        <span className="het-code-label">{label}</span>
        <button type="button" className="het-copy-btn" onClick={onCopy}>
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <pre className="het-code-block">
        <code>{code}</code>
      </pre>
    </div>
  );
}
