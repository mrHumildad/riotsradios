import test from 'node:test'
import assert from 'node:assert/strict'
import { headerLogoLink, WEB_APP_URL, AUTHOR_PAGE_URL } from '../lib/appLinks.js'
import { PLAY_STORE_URL } from '../lib/appUpdate.js'

test('header logo: the web player links to the Play Store listing', () => {
  const link = headerLogoLink(false)
  assert.equal(link.href, PLAY_STORE_URL)
  assert.match(
    link.href,
    /^https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.mrhumildad\.riotsradios$/,
  )
  assert.match(link.label, /Google Play/)
})

test('header logo: the Android app links to the web player', () => {
  const link = headerLogoLink(true)
  assert.equal(link.href, WEB_APP_URL)
  assert.equal(link.href, 'https://mrhumildad.github.io/riotsradios/')
  assert.match(link.label, /web player/)
})

test('header logo: with no Capacitor bridge (tests, browsers) it is the web case', () => {
  assert.equal(headerLogoLink().href, PLAY_STORE_URL)
})

test('footer credit: links to the GitHub Pages user root', () => {
  assert.equal(AUTHOR_PAGE_URL, 'https://mrhumildad.github.io/')
})
