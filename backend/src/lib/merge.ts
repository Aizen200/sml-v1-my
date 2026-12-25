/**
 * Lays `override` over `base`, keeping exactly the shape of `base`.
 *
 * Wherever `override` has a value of the same kind (text, list, object) at the
 * same place, that value wins; anything missing or of the wrong kind falls back
 * to `base`, and keys `base` doesn't have are dropped. Lists only take the
 * override when their lengths match, since the site pairs them with data by
 * position.
 *
 * The seed lays the database's (possibly API-edited) dictionary over the one
 * in prisma/data, so keys added there are filled in without losing edits.
 * (The website has its own copy, for laying the API's dictionary over its
 * bundled fallback.)
 */
export function mergeShape<T>(base: T, override: unknown): T {
  if (typeof base === 'string') {
    return (typeof override === 'string' ? override : base) as T
  }
  if (Array.isArray(base)) {
    if (!Array.isArray(override) || override.length !== base.length) return base
    return base.map((item, i) => mergeShape(item, override[i])) as T
  }
  if (base && typeof base === 'object') {
    if (!override || typeof override !== 'object' || Array.isArray(override)) return base
    const source = override as Record<string, unknown>
    const out: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(base as Record<string, unknown>)) {
      out[key] = mergeShape(value, source[key])
    }
    return out as T
  }
  return base
}
