/** Keeps the `data` envelope expected by the existing Alya UI while also
 * exposing top-level fields used by the other members' API clients. */
export function compatible<T>(value: T) {
  if (Array.isArray(value)) return { success: true, data: value, items: value };
  if (value && typeof value === 'object') return { ...(value as Record<string, unknown>), success: true, data: value };
  return { success: true, data: value };
}
