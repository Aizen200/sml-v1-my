/**
 * Compares a translation against the English one and lists every place they
 * differ in structure: a missing or extra key, a string where a list should be,
 * a list of the wrong length. Values are not compared — only shape — so any
 * wording is accepted, but the website never receives a dictionary it can't read.
 */
export function shapeProblems(reference: unknown, candidate: unknown, path = ''): string[] {
  const at = path || '(root)'

  if (typeof reference === 'string') {
    return typeof candidate === 'string' ? [] : [`${at}: expected text`]
  }

  if (Array.isArray(reference)) {
    if (!Array.isArray(candidate)) return [`${at}: expected a list`]
    // lists are matched to the site's data by position, so the length is fixed
    if (candidate.length !== reference.length) {
      return [`${at}: expected ${reference.length} items, got ${candidate.length}`]
    }
    return reference.flatMap((item, i) => shapeProblems(item, candidate[i], `${path}[${i}]`))
  }

  if (reference && typeof reference === 'object') {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      return [`${at}: expected an object`]
    }
    const ref = reference as Record<string, unknown>
    const cand = candidate as Record<string, unknown>
    const problems: string[] = []
    for (const key of Object.keys(ref)) {
      const child = path ? `${path}.${key}` : key
      if (!(key in cand)) problems.push(`${child}: missing`)
      else problems.push(...shapeProblems(ref[key], cand[key], child))
    }
    for (const key of Object.keys(cand)) {
      if (!(key in ref)) problems.push(`${path ? `${path}.${key}` : key}: not in the English dictionary`)
    }
    return problems
  }

  return []
}
