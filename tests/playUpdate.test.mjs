import test from 'node:test'
import assert from 'node:assert/strict'
import { checkForPlayUpdate, startPlayUpdate } from '../lib/playUpdate.js'

test('Play updates fail closed outside the Android bridge', async () => {
  // No Capacitor global here (Node has no window), so both calls must answer
  // without ever loading the plugin: no prompt, no store hop, no rejection.
  assert.deepEqual(await checkForPlayUpdate(), {
    available: false,
    immediateAllowed: false,
    availableVersionCode: null,
  })
  assert.deepEqual(await startPlayUpdate(), { ok: false, error: 'unsupported' })
})

test('a bridge without Play answers "no update" instead of throwing', async (t) => {
  // Simulates the Android WebView: the Capacitor global is there, but the
  // plugin has no native half loaded (a sideloaded build, or the Play Core
  // library missing), so the call reaches the plugin and fails.
  const originalWindow = globalThis.window
  const originalWarn = console.warn
  globalThis.window = { Capacitor: { isNativePlatform: () => true } }
  console.warn = () => {}
  t.after(() => {
    globalThis.window = originalWindow
    console.warn = originalWarn
  })

  const info = await checkForPlayUpdate()
  assert.equal(info.available, false)
  assert.equal(info.availableVersionCode, null)

  const result = await startPlayUpdate()
  assert.equal(result.ok, false)
  assert.equal(typeof result.error, 'string')
})
