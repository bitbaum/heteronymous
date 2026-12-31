"use client";

import { useState } from "react";

interface CopyTextButtonProps {
  value: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
}

export function CopyTextButton({
  value,
  label = "Copy",
  ariaLabel = "Copy value",
  className = "het-copy-btn",
}: CopyTextButtonProps) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className={className} onClick={onCopy} aria-label={ariaLabel}>
      {copied ? "Copied" : label}
    </button>
  );
}
