import type { Metadata } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { pickLang } from "@/lib/copy";
import "./globals.css";

export const metadata: Metadata = {
  title: "Heteronymous — Identity without a master number",
  description:
    "Hold as many full, independent identities as you want under one keeper. Every app sees a different, unlinkable cryptographic identifier.",
};

const THEME_SCRIPT = `(function(){try{var m=window.matchMedia("(prefers-color-scheme: dark)");function u(){document.documentElement.classList.toggle("dark",m.matches)}u();m.addEventListener("change",u)}catch(e){}})();`;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = pickLang((await headers()).get("accept-language"));
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
