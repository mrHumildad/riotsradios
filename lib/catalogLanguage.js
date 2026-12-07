/**
 * Snapshot-only catalog columns, carried into the published catalog.
 *
 * riotsradios-epg owns `stations.csv`, but two app-owned fields live in this
 * repository's snapshot:
 *
 * - `language`, because the LANG toggle needs `ca` and `eu` — languages no
 *   country code can express;
 * - `has_preroll`, because the 30-second jingle gate is a player policy, not a
 *   fact the EPG pipeline can extract.
 *
 * Until the published file carries a column, every sync re-appends it, filling
 * values by station id. Once upstream adopts it, the published file wins and the
 * overlay becomes a passthrough. `sync-catalog.mjs` applies `has_preroll` before
 * `language` so the snapshot's column order stays stable.
 */

import { parseCsv } from './parseCsv.js'

export const LANGUAGE_COLUMN = 'language'
export const PREROLL_COLUMN = 'has_preroll'

/** RFC 4180 output with minimal quoting: same style the catalog is authored in. */
function formatRow(cells) {
  return cells
    .map((cell) => {
      const value = cell ?? ''
      return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
    })
    .join(',')
}

function applyColumnOverlay(publishedCsv, snapshotCsv, column) {
  if (typeof publishedCsv !== 'string' || !publishedCsv.trim()) return publishedCsv

  const published = parseCsv(publishedCsv)
  if (published.length === 0) return publishedCsv

  const publishedHeaders = published[0].map((cell) => cell.trim())
  if (publishedHeaders.includes(column)) return publishedCsv

  const snapshot = parseCsv(snapshotCsv || '')
  if (snapshot.length === 0) return publishedCsv

  const snapshotHeaders = snapshot[0].map((cell) => cell.trim())
  const snapshotValue = snapshotHeaders.indexOf(column)
  const snapshotId = snapshotHeaders.indexOf('id')
  const publishedId = publishedHeaders.indexOf('id')
  if (snapshotValue === -1 || snapshotId === -1 || publishedId === -1) return publishedCsv

  const valueById = new Map()
  for (const row of snapshot.slice(1)) {
    const id = Number.parseInt((row[snapshotId] ?? '').trim(), 10)
    const value = (row[snapshotValue] ?? '').trim()
    if (Number.isInteger(id) && value) valueById.set(id, value)
  }

  const lines = [formatRow([...publishedHeaders, column])]
  for (const row of published.slice(1)) {
    const cells = [...row]
    /* A short row (an author forgot a trailing comma) must not shift the new
       value into the wrong column. */
    while (cells.length < publishedHeaders.length) cells.push('')
    const id = Number.parseInt((cells[publishedId] ?? '').trim(), 10)
    cells.push(valueById.get(id) || '')
    lines.push(formatRow(cells))
  }

  const body = lines.join('\n')
  return publishedCsv.endsWith('\n') ? `${body}\n` : body
}

export function applyLanguageOverlay(publishedCsv, snapshotCsv) {
  return applyColumnOverlay(publishedCsv, snapshotCsv, LANGUAGE_COLUMN)
}

/** Keep the snapshot's preroll markers when the published file has no column. */
export function applyPrerollOverlay(publishedCsv, snapshotCsv) {
  return applyColumnOverlay(publishedCsv, snapshotCsv, PREROLL_COLUMN)
}
