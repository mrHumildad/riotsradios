import test from 'node:test'
import assert from 'node:assert/strict'

import { createPrerollJingle } from '../lib/prerollJingle.js'

class FakeAudio {
  constructor() {
    this.listeners = new Map()
    this.paused = false
    this.played = 0
    this.loaded = 0
    this.src = ''
  }
  addEventListener(type, fn) { this.listeners.set(type, fn) }
  removeEventListener(type) { this.listeners.delete(type) }
  play() { this.played += 1; return Promise.resolve() }
  pause() { this.paused = true }
  removeAttribute(name) { if (name === 'src') this.src = '' }
  load() { this.loaded += 1 }
  emit(type) { this.listeners.get(type)?.() }
}

const makeJingle = (options = {}) =>
  createPrerollJingle({ src: '/audio/jingle.mp3', createAudio: () => new FakeAudio(), ...options })

test('preroll jingle: plays the local file and releases it when it ends', async () => {
  const audio = new FakeAudio()
  const jingle = createPrerollJingle({ src: '/audio/jingle.mp3', createAudio: () => audio })

  const played = jingle.play()
  assert.equal(audio.src, '/audio/jingle.mp3')
  assert.equal(audio.played, 1)
  assert.equal(jingle.isActive(), true)

  audio.emit('ended')
  await played

  assert.equal(jingle.isActive(), false)
  assert.equal(audio.paused, true)
  assert.equal(audio.src, '')
})

test('preroll jingle: a missing or unplayable file lets the station start', async () => {
  const audio = new FakeAudio()
  const jingle = createPrerollJingle({ src: '/audio/missing.mp3', createAudio: () => audio })

  const played = jingle.play()
  audio.emit('error')
  await played

  assert.equal(jingle.isActive(), false)
})

test('preroll jingle: cancel settles the wait without starting anything else', async () => {
  const audio = new FakeAudio()
  const jingle = createPrerollJingle({ src: '/audio/jingle.mp3', createAudio: () => audio })

  const played = jingle.play()
  jingle.cancel()
  await played

  assert.equal(jingle.isActive(), false)
  assert.equal(audio.paused, true)
})

test('preroll jingle: the 30-second cap settles a file that never fires ended', async () => {
  const jingle = makeJingle({ maxMs: 10 })
  const played = jingle.play()
  await played
  assert.equal(jingle.isActive(), false)
})

test('preroll jingle: a second tap replaces the running jingle', async () => {
  const first = new FakeAudio()
  const second = new FakeAudio()
  const audios = [first, second]
  const jingle = createPrerollJingle({ src: '/audio/jingle.mp3', createAudio: () => audios.shift() })

  const firstPlayed = jingle.play()
  const secondPlayed = jingle.play()

  await firstPlayed
  assert.equal(first.paused, true)
  assert.equal(second.played, 1)

  second.emit('ended')
  await secondPlayed
  assert.equal(jingle.isActive(), false)
})
