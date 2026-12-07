/* The language filter as a step through the catalog's languages.
   Step 0 is every language; steps 1..n are the languages in order. The globe
   key returns to step 0 and the two-character readout steps to the next one,
   wrapping from the last language back to all. */

/** The step the globe key sets: every language. */
export const ALL_LANGUAGES_STEP = 0

/** What a step shows: the active code ('' for all) and the code the next
    step would show. A step left over from a longer list wraps into range. */
export function languageAtStep(languages, step) {
  const list = Array.isArray(languages) ? languages : []
  const count = list.length + 1
  const index = ((Number(step) || 0) % count + count) % count
  const nextIndex = (index + 1) % count
  return {
    index,
    active: index > 0 ? list[index - 1] : '',
    next: nextIndex > 0 ? list[nextIndex - 1] : '',
  }
}

/** The step after this one: all → first → … → last → all. */
export function nextLanguageStep(languages, step) {
  return (languageAtStep(languages, step).index + 1) % ((Array.isArray(languages) ? languages.length : 0) + 1)
}
