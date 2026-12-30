import {
  isLifeId,
  isRootPersona,
  LIFE_PREFIX,
  pairwiseSubject,
  sectorOf,
} from "@bitbaum/accountkit/heteronyms";

export { isLifeId, isRootPersona, LIFE_PREFIX, sectorOf };

export interface SubjectInput {
  secret: string;
  /** The app's redirect host, e.g. "fragheidi.ch". */
  sector: string;
  userId: string;
  /** A life under this account: `life_<uuid>`. Undefined or `userId` = the root. */
  persona?: string;
}

/**
 * Delegates byte-for-byte to `@bitbaum/accountkit/heteronyms` (`pairwiseSubject`),
 * keeping the broker's OIDC Core 8.1 derivation in the shared package.
 */
export function pairwiseSub({ secret, sector, userId, persona }: SubjectInput): string {
  return pairwiseSubject({ secret, sector, userId, lifeId: persona });
}
