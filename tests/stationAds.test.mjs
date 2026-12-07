import test from 'node:test'
import assert from 'node:assert/strict'

import {
  ADS_BADGE,
  PREROLL_BADGE,
  appBadge,
  stationHasAds,
  stationHasPreroll,
} from '../lib/stations.js'

test('stationHasAds: truthy markers count, blank and junk do not', () => {
  assert.equal(stationHasAds({ has_ads: 'true' }), true)
  assert.equal(stationHasAds({ has_ads: ' TRUE ' }), true)
  assert.equal(stationHasAds({ has_ads: '1' }), true)
  assert.equal(stationHasAds({ has_ads: 'yes' }), true)
  assert.equal(stationHasAds({ has_ads: '' }), false)
  assert.equal(stationHasAds({ has_ads: '0' }), false)
  assert.equal(stationHasAds({ has_ads: 'false' }), false)
  assert.equal(stationHasAds({}), false)
  assert.equal(stationHasAds(undefined), false)
})

test('stationHasPreroll: its own marker, independent of has_ads', () => {
  assert.equal(stationHasPreroll({ has_preroll: 'true' }), true)
  assert.equal(stationHasPreroll({ has_preroll: ' YES ' }), true)
  assert.equal(stationHasPreroll({ has_preroll: '1' }), true)
  assert.equal(stationHasPreroll({ has_preroll: '', has_ads: 'true' }), false)
  assert.equal(stationHasPreroll({ has_ads: 'true' }), false)
  assert.equal(stationHasPreroll(undefined), false)
})

test('appBadge: CONTAINS ADS only for an ads marker', () => {
  const badge = appBadge({ has_ads: 'true' })
  assert.equal(badge?.label, 'CONTAINS ADS')
  assert.equal(badge?.tone, 'bad')
  assert.equal(appBadge({ has_ads: '' }), null)
  assert.equal(appBadge({ has_ads: 'true' }), ADS_BADGE)
})

test('appBadge: PREROLL AD is yellow and wins when both markers are set', () => {
  const badge = appBadge({ has_preroll: 'true' })
  assert.equal(badge?.label, 'PREROLL AD')
  assert.equal(badge?.tone, 'warn')
  assert.equal(appBadge({ has_preroll: 'true' }), PREROLL_BADGE)
  assert.equal(appBadge({ has_preroll: 'true', has_ads: 'true' }), PREROLL_BADGE)
})
