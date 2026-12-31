import type { Metadata } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { siteMetadata } from "@/lib/brand";
import { pickLang } from "@/lib/copy";
import "./globals.css";

export const metadata: Metadata = {
  ...siteMetadata,
  title: {
    default: "Heteronymous — Identity without a master number",
    template: "%s · Heteronymous",
  },
};

const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("het-theme");var m=window.matchMedia("(prefers-color-scheme: dark)");function u(){var cur=localStorage.getItem("het-theme");var dark=cur==="dark"||(cur!=="light"&&m.matches);document.documentElement.classList.toggle("dark",dark)}if(s==="dark"||s==="light"){document.documentElement.classList.toggle("dark",s==="dark")}else{u()}m.addEventListener("change",u)}catch(e){}})();`;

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
