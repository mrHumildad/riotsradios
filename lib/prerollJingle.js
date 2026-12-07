/**
 * The 30-second RiotsRadio jingle that opens a preroll station.
 *
 * Kept out of the playback state machine on purpose: the jingle is a local file,
 * not a stream, and a missing or unplayable jingle must resolve immediately so
 * the station still starts. `play()` settles when the jingle ends, errors, is
 * cancelled, or reaches the 30-second cap.
 */

export const PREROLL_SECONDS = 30
export const PREROLL_MAX_MS = PREROLL_SECONDS * 1000

export function createPrerollJingle({
  src,
  maxMs = PREROLL_MAX_MS,
  createAudio = () => new Audio(),
} = {}) {
  let active = null

  function finish(state) {
    if (!state || active !== state) return
    active = null
    clearTimeout(state.timer)
    state.audio?.removeEventListener?.('ended', state.onEnd)
    state.audio?.removeEventListener?.('error', state.onEnd)
    try {
      state.audio?.pause?.()
      state.audio?.removeAttribute?.('src')
      state.audio?.load?.()
    } catch {
      /* a broken element must not keep the stream from starting */
    }
    state.resolve()
  }

  function cancel() {
    if (active) finish(active)
  }

  function play() {
    cancel()
    return new Promise((resolve) => {
      const state = { audio: null, timer: null, onEnd: null, resolve }
      active = state
      try {
        const audio = createAudio()
        state.audio = audio
        audio.preload = 'auto'
        audio.src = src
        state.onEnd = () => finish(state)
        audio.addEventListener('ended', state.onEnd)
        audio.addEventListener('error', state.onEnd)
        const played = audio.play()
        if (played && typeof played.catch === 'function') {
          played.catch(() => finish(state))
        }
      } catch {
        finish(state)
        return
      }
      /* The cap is a backstop for a file longer than 30 s; a normal ended event
         clears it first. */
      if (active === state) state.timer = setTimeout(() => finish(state), maxMs)
    })
  }

  return {
    play,
    cancel,
    isActive: () => Boolean(active),
  }
}
