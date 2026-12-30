import { brandChrome, brandMetadata, defineBrand } from "@bitbaum/design-tokens/brand";

/**
 * The single source of truth for Heteronymous's identity, metadata, and
 * @bitbaum/sitekit chrome.
 */
export const brand = defineBrand({
  name: "Heteronymous",
  slug: "heteronymous",
  domain: "heteronymous.orangecat.ch",
  kicker: "Open-source identity · @bitbaum/accountkit",
  promise: "Identity without a master number.",
  promiseHow:
    "Hold as many independent lives as you want — human, studio, pen name, agent or robot — with unlinkable cryptographic IDs in every app.",
  contactEmail: "cato@orangecat.ch",
  sourceUrl: "https://github.com/bitbaum/kits/tree/main/packages/accountkit",
  footerNote:
    "Open-source pairwise identity broker & multi-life circles, powered by @bitbaum/accountkit.",
});

export const siteChrome = brandChrome(brand);
export const siteMetadata = brandMetadata(brand);
