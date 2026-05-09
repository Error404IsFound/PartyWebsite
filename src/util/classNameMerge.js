/**
 * 
 * @param {unknown[]} items
 * @returns {string[]}
 */
function flatten(items) {
  const out = []
  for (const item of items) {
    if (item == null || item === false) continue
    if (Array.isArray(item)) out.push(...flatten(item))
    else if (typeof item === 'string') {
      const trimmed = item.trim()
      if (trimmed) out.push(trimmed)
    }
  }
  return out
}

/**
 * @example
 * className={ClassNameMerge.merge(['btn', isPrimary && 'btn--primary'])}
 * className={ClassNameMerge.merge('a', ['b', 'c'])}
 */
export class ClassNameMerge {
  /**
   * @param {...(string | false | null | undefined | (string | false | null | undefined)[])} parts
   * @returns {string}
   */
  static merge(...parts) {
    return flatten(parts).join(' ')
  }
}
