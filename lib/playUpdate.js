/**
 * Native in-app updates through Google Play Core.
 *
 * The same method the Retro Soccer Dealer app uses (its `src/appUpdate.js`):
 * ask Play whether a newer build exists, instead of comparing a version file
 * the site publishes. Play knows the release that is actually live on the
 * track, so the Android prompt no longer depends on (and can no longer miss)
 * a web deploy.
 *
 * Native-only, deliberately — a browser tab has no Play Core. The plugin is
 * imported lazily behind the Capacitor bridge check, so the web bundle never
 * carries it and a tab never touches it.
 *
 * Force semantics are Play's: `updatePriority` in the Play Console decides the
 * flow (0–5). When Play allows an immediate update we start its full-screen
 * flow; otherwise we open the app's store listing, which is the manual
 * equivalent. The player itself is never blocked — the notice is a strip, not
 * a gate.
 *
 * Everything here fails closed: a missing Play Store, an offline device or a
 * plugin error means "no update", so playback never depends on the answer.
 * Every call is also bounded in time: Play Core talks to the Store over IPC and
 * can simply never answer, and an unbounded await would leave the notice's
 * button spinning with nothing to show for it.
 */

import { isNativeApp } from './appUpdate.js'

/** How long Play gets to answer an update query before we stop waiting. */
const INFO_TIMEOUT_MS = 3000

/** How long Play gets to hand the listener to the store listing. */
const STORE_TIMEOUT_MS = 5000

/**
 * Play's own full-screen flow is interactive — the listener reads it, taps,
 * and Play installs — so this is a generous ceiling, not a latency budget.
 */
const INTERACTIVE_TIMEOUT_MS = 60000

class PlayTimeoutError extends Error {}

/** Reject with {@link PlayTimeoutError} if `promise` has not settled in `ms`. */
function withTimeout(promise, ms) {
  let timer
  const timeout = new Promise((resolve, reject) => {
    timer = setTimeout(() => reject(new PlayTimeoutError('Play did not answer in time')), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

let modulePromise = null

/** Lazy-load the plugin so a web bundle never carries it. */
function loadAppUpdate() {
  if (!modulePromise) modulePromise = import('@capawesome/capacitor-app-update')
  return modulePromise
}

/**
 * Ask Play whether a newer version is available.
 *
 * @returns {Promise<{ available: boolean, immediateAllowed: boolean, availableVersionCode: string|null }>}
 *   `available` is true only when Play reports UPDATE_AVAILABLE; any error
 *   resolves to `available: false` so the player keeps working offline.
 */
export async function checkForPlayUpdate() {
  const none = { available: false, immediateAllowed: false, availableVersionCode: null }
  if (!isNativeApp()) return none
  try {
    const mod = await loadAppUpdate()
    const info = await withTimeout(mod.AppUpdate.getAppUpdateInfo(), INFO_TIMEOUT_MS)
    return {
      available: info.updateAvailability === mod.AppUpdateAvailability.UPDATE_AVAILABLE,
      immediateAllowed: Boolean(info.immediateUpdateAllowed),
      availableVersionCode: info.availableVersionCode ?? null,
    }
  } catch (err) {
    console.warn('[playUpdate] check failed:', err?.message || err)
    return none
  }
}

/**
 * Start the update. Prefers Play's blocking in-app flow; when that is not
 * allowed (or the listener cancels it) falls back to opening the app's Play
 * listing so the notice always has a working action.
 *
 * @returns {Promise<{ ok: true, via: 'update' | 'store' } | { ok: false, error: string }>}
 */
export async function startPlayUpdate() {
  if (!isNativeApp()) return { ok: false, error: 'unsupported' }
  try {
    const mod = await loadAppUpdate()

    // Best-effort query: if Play does not answer in time we skip the preference
    // for the immediate flow and let the listing do the work.
    let info = null
    try {
      info = await withTimeout(mod.AppUpdate.getAppUpdateInfo(), INFO_TIMEOUT_MS)
    } catch (err) {
      console.warn('[playUpdate] update query unanswered, using the listing:', err?.message || err)
    }

    // No update after all (already updated in the background): nothing to do.
    if (info && info.updateAvailability !== mod.AppUpdateAvailability.UPDATE_AVAILABLE) {
      return { ok: true, via: 'store' }
    }

    if (info?.immediateUpdateAllowed) {
      const result = await withTimeout(
        mod.AppUpdate.performImmediateUpdate(),
        INTERACTIVE_TIMEOUT_MS,
      )
      // OK = the listener accepted and Play is installing. CANCELED/FAILED leave
      // the notice up, so the button can simply be tapped again.
      if (result.code === mod.AppUpdateResultCode.OK) return { ok: true, via: 'update' }
    }

    await withTimeout(mod.AppUpdate.openAppStore(), STORE_TIMEOUT_MS)
    return { ok: true, via: 'store' }
  } catch (err) {
    console.warn('[playUpdate] update failed:', err?.message || err)
    return { ok: false, error: String(err && err.message ? err.message : err) }
  }
}
