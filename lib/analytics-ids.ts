import { createHash } from "node:crypto";

/**
 * A stable UUID for a provider object, so a webhook replay produces the same
 * event id and the insert is ignored instead of double-counting.
 */
export function stableEventId(seed: string): string {
  const h = createHash("sha256").update(`dsw-analytics:${seed}`).digest("hex");
  const variant = ((parseInt(h[16], 16) & 3) | 8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
