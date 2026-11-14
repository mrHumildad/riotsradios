import { useEffect, useState } from 'react'
import { version as currentVersion } from '../package.json'
import { PLAY_STORE_URL, checkForUpdate, isNativeApp } from '../lib/appUpdate.js'
import { checkForPlayUpdate, startPlayUpdate } from '../lib/playUpdate.js'

/* A newer release is available.
 *
 * Two sources, one strip. Android asks Google Play (Play Core, the same method
 * the Dealer app uses): Play knows the build that is live on the track, so the
 * prompt no longer waits on — or misses — a web deploy. The web build compares
 * the published `version.json` with the version it was built with and reloads
 * into the new deploy.
 *
 * LATER hides the strip until the next launch — the player never blocks
 * playback for an update. If Play's flow fails outright the action falls back
 * to the store listing, so there is always something that works. */
function UpdateNotice() {
  const native = isNativeApp()
  const [latest, setLatest] = useState(null)
  const [play, setPlay] = useState(null)
  const [dismissed, setDismissed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let live = true
    if (native) {
      checkForPlayUpdate().then((info) => {
        if (live && info.available) setPlay(info)
      })
    } else {
      checkForUpdate({ current: currentVersion }).then((next) => {
        if (live) setLatest(next)
      })
    }
    return () => {
      live = false
    }
  }, [native])

  const handlePlayUpdate = async () => {
    if (busy) return
    setBusy(true)
    setFailed(false)
    const result = await startPlayUpdate()
    // Success hands over to Play (its own flow, or the listing); a failure
    // leaves the button as the manual store link instead of a dead end.
    if (!result.ok) setFailed(true)
    setBusy(false)
  }

  if (dismissed) return null
  if (native ? !play : !latest) return null

  return (
    <div className="update-notice" role="status" aria-live="polite">
      <span className="update-notice-text">
        <span className="update-notice-key">New version</span>
        <span className="update-notice-versions">
          {native ? `Google Play · you have v${currentVersion}` : `v${latest} · you have v${currentVersion}`}
        </span>
      </span>
      <span className="update-notice-actions">
        {native ? (
          failed ? (
            <a
              className="update-notice-btn update-notice-btn--primary"
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Play Store
            </a>
          ) : (
            <button
              type="button"
              className="update-notice-btn update-notice-btn--primary"
              onClick={handlePlayUpdate}
              disabled={busy}
            >
              {busy ? 'Updating…' : 'Update'}
            </button>
          )
        ) : (
          <button
            type="button"
            className="update-notice-btn update-notice-btn--primary"
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        )}
        <button
          type="button"
          className="update-notice-btn"
          onClick={() => setDismissed(true)}
        >
          Later
        </button>
      </span>
    </div>
  )
}

export default UpdateNotice
