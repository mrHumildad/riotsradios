package com.mrhumildad.riotsradios.playback

/**
 * Counts presses of the headset's play/pause button: one press plays or
 * pauses, two skip to the next station, three to the previous one.
 *
 * A press waits [windowMs] for a follow-up before it counts as a single, so
 * play/pause lands that much later; a third press resolves at once. Media3's
 * own handler only knows the double press, which is why the service takes the
 * button over (see `RiotMediaService.onMediaButtonEvent`).
 */
class HeadsetTaps(
    private val windowMs: Long = DEFAULT_WINDOW_MS,
    private val scheduler: PlaybackSupervisor.Scheduler,
    private val onSingle: (keyCode: Int) -> Unit,
    private val onSkip: (step: Int) -> Unit,
) {
    private var count = 0
    private var firstKeyCode = 0
    private var cancel: (() -> Unit)? = null

    /** One press (key down, not a repeat) of [keyCode]. */
    fun press(keyCode: Int) {
        cancel?.invoke()
        cancel = null
        if (count == 0) firstKeyCode = keyCode
        count += 1
        if (count >= 3) {
            resolve()
            return
        }
        cancel = scheduler.schedule(windowMs) {
            cancel = null
            resolve()
        }
    }

    /** Drops a pending press without acting on it. */
    fun reset() {
        cancel?.invoke()
        cancel = null
        count = 0
    }

    private fun resolve() {
        val presses = count
        count = 0
        when (presses) {
            1 -> onSingle(firstKeyCode)
            2 -> onSkip(1)
            else -> onSkip(-1)
        }
    }

    companion object {
        const val DEFAULT_WINDOW_MS = 400L
    }
}
