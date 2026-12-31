import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter, SiteMasthead, type LinkProps } from "@bitbaum/sitekit/react";
import { brand, siteChrome } from "@/lib/brand";
import { HeteronymousMark } from "./HeteronymousMark";
import { ThemeToggle } from "./ThemeToggle";

function ShellLink(props: LinkProps) {
  return <Link prefetch={false} {...props} />;
}

export interface HeteronymousShellProps {
  currentPath: string;
  signedIn?: boolean;
  lang?: string;
  children: ReactNode;
}

/**
 * Shared application shell powered by @bitbaum/sitekit (`SiteMasthead` +
 * `SiteFooter`) and `@bitbaum/design-tokens/brand` (`brandChrome`), so every
 * page shares identical navigation, responsive mobile menu, skip links, and
 * branding.
 */
export function HeteronymousShell({
  currentPath,
  signedIn = false,
  lang = "en",
  children,
}: HeteronymousShellProps) {
  const brandNode = (
    <span className="het-brand-lockup">
      <HeteronymousMark size={26} />
      <span>{brand.name}</span>
    </span>
  );

  const actionNode = (
    <span className="het-nav-actions">
      <ThemeToggle />
      {signedIn ? (
        <Link href="/account" prefetch={false} className="het-nav-action het-nav-action-signed">
          Your lives
        </Link>
      ) : (
        <Link href="/#sign-in" prefetch={false} className="het-nav-action">
          Sign in
        </Link>
      )}
    </span>
  );

  return (
    <div className="het-shell" lang={lang}>
      <SiteMasthead
        appearance="application"
        chrome={siteChrome}
        Link={ShellLink}
        currentPath={currentPath}
        brandHref="/"
        brand={brandNode}
        brandShrink={false}
        mainId="main"
        menuStyle="links"
        collapseAt={1024}
        menuLabelStyle="auto"
        menuLabelFrom={380}
        sameTabHosts={["orangecat.ch", "*.orangecat.ch", "fragheidi.ch"]}
        navItems={[
          { path: "/", label: "Overview" },
          { path: "/philosophy", label: "Philosophy" },
          { path: "/compare", label: "Compare" },
          { path: "/privacy", label: "Privacy" },
          { href: "https://bitbaum.orangecat.ch/packages/accountkit/", label: "AccountKit" },
        ]}
        actions={actionNode}
      />

      <main id="main" className="het-main">
        {children}
      </main>

      <SiteFooter
        appearance="application"
        chrome={siteChrome}
        Link={ShellLink}
        currentPath={currentPath}
        brandHref="/"
        brand={brandNode}
        brandColumn
        footerColumns={4}
        footerNarrowFlow="column"
        year={2026}
        sameTabHosts={["orangecat.ch", "*.orangecat.ch", "fragheidi.ch"]}
        groups={[
          {
            label: "Product",
            links: [
              { href: "/", label: "Overview" },
              { href: "/philosophy", label: "Philosophy & taxonomy" },
              { href: "/#playground", label: "Pairwise playground" },
              { href: "/compare", label: "Compare platforms" },
              { href: "/account", label: "Keeper dashboard" },
            ],
          },
          {
            label: "Developers",
            links: [
              { href: "https://bitbaum.orangecat.ch/packages/accountkit/", label: "@bitbaum/accountkit" },
              { href: "https://github.com/bitbaum/kits/tree/main/packages/accountkit", label: "Source on GitHub" },
              { href: "/.well-known/openid-configuration", label: "OIDC Discovery" },
            ],
          },
          {
            label: "Trust",
            links: [
              { href: "/privacy", label: "Privacy policy" },
              { href: "https://fragheidi.ch", label: "Heidi" },
              { href: "https://loki.orangecat.ch", label: "Loki" },
              { href: "https://solon.orangecat.ch", label: "Solon" },
            ],
          },
        ]}
        copyright={
          <span>
            © 2026 {brand.name} · MIT open source · Built with @bitbaum/accountkit, @bitbaum/sitekit &amp; @bitbaum/design-tokens
          </span>
        }
      />
    </div>
  );
}
