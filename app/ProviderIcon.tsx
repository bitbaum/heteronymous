import type { SVGProps } from "react";

interface ProviderIconProps extends SVGProps<SVGSVGElement> {
  id: string;
  size?: number;
}

/**
 * Crisp inline vector marks for upstream OAuth providers (zero network fetches,
 * inherits `currentColor` so both light and obsidian dark surfaces stay sharp).
 */
export function ProviderIcon({ id, size = 18, ...props }: ProviderIconProps) {
  const key = id.toLowerCase();
  const base: SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true,
    className: "het-provider-icon",
    ...props,
  };

  if (key === "google") {
    return (
      <svg {...base}>
        <path
          d="M21.35 11.1H12v3.2h5.35c-.45 2.3-2.45 3.7-5.35 3.7a6 6 0 1 1 0-12c1.55 0 2.95.55 4.05 1.5l2.45-2.45A9.46 9.46 0 0 0 12 2.5a9.5 9.5 0 1 0 0 19c5.5 0 9.15-3.85 9.15-9.25 0-.65-.07-1.15-.2-1.65l.4.5Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (key === "github") {
    return (
      <svg {...base}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.64-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.7.12 2.5.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.24C22 6.58 17.52 2 12 2Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (key === "apple") {
    return (
      <svg {...base}>
        <path
          d="M16.37 12.7c-.02-2.16 1.76-3.2 1.84-3.25-1-1.47-2.56-1.67-3.12-1.69-1.33-.13-2.6.78-3.28.78-.68 0-1.72-.76-2.83-.74-1.45.02-2.8.85-3.55 2.16-1.52 2.63-.39 6.52 1.09 8.65.72 1.04 1.58 2.21 2.71 2.17 1.09-.04 1.5-.7 2.82-.7 1.32 0 1.69.7 2.84.68 1.17-.02 1.91-1.06 2.63-2.1.83-1.21 1.17-2.38 1.19-2.44-.03-.01-2.32-.89-2.34-3.52ZM14.23 6.3c.6-.73 1-1.74.89-2.75-.86.03-1.91.58-2.52 1.3-.55.64-1.03 1.67-.9 2.66.96.07 1.93-.49 2.53-1.21Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (key === "discord") {
    return (
      <svg {...base}>
        <path
          d="M19.54 5.3A16.5 16.5 0 0 0 15.4 4a11.3 11.3 0 0 0-.52 1.08 15.3 15.3 0 0 0-5.76 0A11.3 11.3 0 0 0 8.6 4a16.5 16.5 0 0 0-4.14 1.3C1.83 9.25 1.12 13.1 1.48 16.9a16.7 16.7 0 0 0 5.06 2.58c.41-.56.77-1.15 1.08-1.78a10.7 10.7 0 0 1-1.7-.82l.42-.33a11.8 11.8 0 0 0 11.32 0l.42.33c-.54.32-1.11.6-1.7.82.31.63.67 1.22 1.08 1.78a16.7 16.7 0 0 0 5.06-2.58c.42-4.4-.72-8.21-2.98-11.6ZM8.68 14.56c-.98 0-1.79-.91-1.79-2.02s.79-2.03 1.79-2.03 1.8.91 1.79 2.03c0 1.11-.79 2.02-1.79 2.02Zm6.64 0c-.98 0-1.79-.91-1.79-2.02s.79-2.03 1.79-2.03 1.8.91 1.79 2.03c0 1.11-.79 2.02-1.79 2.02Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (key === "microsoft") {
    return (
      <svg {...base}>
        <rect x="3" y="3" width="8.5" height="8.5" fill="currentColor" />
        <rect x="12.5" y="3" width="8.5" height="8.5" fill="currentColor" />
        <rect x="3" y="12.5" width="8.5" height="8.5" fill="currentColor" />
        <rect x="12.5" y="12.5" width="8.5" height="8.5" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg {...base}>
      <circle cx="9.5" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.75" />
      <path d="M14 12h7M18 12v3M21 12v2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
