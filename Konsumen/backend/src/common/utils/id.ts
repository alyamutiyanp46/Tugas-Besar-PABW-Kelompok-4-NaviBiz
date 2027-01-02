import { randomUUID } from 'node:crypto';

/** ID unik dengan prefix agar konsisten dengan data seed (mis. ord_xxx, addr_xxx). */
export function newId(prefix: string): string {
  return `${prefix}_${randomUUID()}`;
}
