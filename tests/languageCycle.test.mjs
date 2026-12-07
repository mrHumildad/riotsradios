import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_LANGUAGES_STEP, languageAtStep, nextLanguageStep } from '../lib/languageCycle.js'

const LANGS = ['en', 'es', 'nl']

test('language cycle: step 0 is every language', () => {
  assert.equal(ALL_LANGUAGES_STEP, 0)
  assert.deepEqual(languageAtStep(LANGS, ALL_LANGUAGES_STEP), { index: 0, active: '', next: 'en' })
})

test('language cycle: the readout steps all → each language → all', () => {
  const seen = []
  let step = ALL_LANGUAGES_STEP
  for (let i = 0; i < LANGS.length + 3; i++) {
    seen.push(languageAtStep(LANGS, step).active)
    step = nextLanguageStep(LANGS, step)
  }
  assert.deepEqual(seen, ['', 'en', 'es', 'nl', '', 'en'])
})

test('language cycle: the last language says all comes next', () => {
  assert.deepEqual(languageAtStep(LANGS, 3), { index: 3, active: 'nl', next: '' })
})

test('language cycle: a step from a longer list wraps into range', () => {
  // e.g. the feed view drops languages without posts while a later one is on
  assert.equal(languageAtStep(['en'], 3).index, 1)
  assert.equal(nextLanguageStep(['en'], 3), 0)
})

test('language cycle: no languages keeps every language', () => {
  assert.deepEqual(languageAtStep([], 5), { index: 0, active: '', next: '' })
  assert.equal(nextLanguageStep([], 0), 0)
  assert.deepEqual(languageAtStep(undefined, 1), { index: 0, active: '', next: '' })
})
