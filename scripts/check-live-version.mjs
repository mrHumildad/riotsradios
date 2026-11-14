// Fail when the published version.json is behind package.json.
//
// Pages publishes itself: a push to main runs the Deploy workflow, which builds
// the site and writes version.json from the same package.json field. A push
// whose head commit carries [skip ci] skips every workflow, so the site can sit
// a release behind while tests and builds stay green — and the in-app update
// notice has nothing newer to offer. This is the alarm for that case: it reads
// the published file and compares it with the version on main.
//
// Run locally with `npm run check:version`; VERSION_URL overrides the URL.

import { readFile } from 'node:fs/promises'
import { APP_VERSION_URL, isNewerVersion, parseVersion } from '../lib/appUpdate.js'

const ATTEMPTS = 3
const RETRY_MS = 1500

const fail = (message) => {
  console.log(`::error::${message}`)
  process.exitCode = 1
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// A plain fetch would let the CDN hand back a cached copy; the query string
// makes Pages (and any proxy in front of it) serve the file as it is now.
function bustedUrl(url) {
  if (!url.startsWith('http')) return url
  return `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`
}

async function readPublished(url) {
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const response = await fetch(bustedUrl(url), { cache: 'no-cache' })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const payload = await response.json()
      return typeof payload?.version === 'string' ? payload.version.trim() : ''
    } catch (error) {
      if (attempt === ATTEMPTS) throw error
      await sleep(RETRY_MS)
    }
  }
  return ''
}

const { version: declared } = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8'),
)
const url = process.env.VERSION_URL || APP_VERSION_URL

let published
try {
  published = await readPublished(url)
} catch (error) {
  fail(`cannot read ${url}: ${error.message}. If Pages is unreachable this is a network problem, not a stale deploy.`)
  process.exit()
}

if (!parseVersion(published)) {
  fail(`${url} does not publish a version (got ${JSON.stringify(published)}).`)
} else if (isNewerVersion(declared, published)) {
  fail(
    `Pages is behind: ${url} publishes ${published}, package.json says ${declared}. ` +
      `The Deploy workflow did not run for the release commit — check it was not pushed ` +
      `with [skip ci], then redeploy with \`npm run deploy\` or \`gh workflow run deploy.yml\`.`,
  )
} else if (isNewerVersion(published, declared)) {
  fail(
    `Pages publishes ${published}, newer than the ${declared} in package.json: main is ` +
      `behind what is deployed.`,
  )
} else {
  console.log(`Pages publishes ${published}, matching package.json.`)
}
