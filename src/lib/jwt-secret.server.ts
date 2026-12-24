import { randomBytes } from "node:crypto";

const state = globalThis as typeof globalThis & { clauseGraphDevSigningKey?: Uint8Array };

export function getJwtSigningKey(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) {
    if (
      secret.length < 32 ||
      /clausegraph-super-production|replace[-_ ]|change[-_ ]?me/i.test(secret)
    ) {
      throw new Error("JWT_SECRET must be a unique random secret of at least 32 characters.");
    }
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET is required in production.");
  }
  // Development sessions expire on process restart; there is no public default key.
  state.clauseGraphDevSigningKey ??= randomBytes(48);
  return state.clauseGraphDevSigningKey;
}
