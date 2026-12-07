package com.mrhumildad.riotsradios.playback

import org.junit.Assert.assertEquals
import org.junit.Test

class HeadsetTapsTest {

    private val playPause = 85
    private val play = 126

    /* Deterministic clock: tasks run only when the test advances time. */
    private class FakeTime {
        var now = 0L
        private val tasks = mutableListOf<Triple<Long, () -> Unit, BooleanArray>>()

        val scheduler = PlaybackSupervisor.Scheduler { delayMs, action ->
            val cancelled = booleanArrayOf(false)
            tasks += Triple(now + delayMs, action, cancelled)
            val cancel: () -> Unit = { cancelled[0] = true }
            cancel
        }

        fun advance(ms: Long) {
            val target = now + ms
            while (true) {
                val next = tasks.filter { !it.third[0] && it.first <= target }.minByOrNull { it.first } ?: break
                tasks.remove(next)
                now = next.first
                next.second()
            }
            now = target
        }
    }

    private val time = FakeTime()
    private val events = mutableListOf<String>()
    private val taps = HeadsetTaps(
        windowMs = 400,
        scheduler = time.scheduler,
        onSingle = { events += "single:$it" },
        onSkip = { events += if (it > 0) "next" else "previous" },
    )

    @Test
    fun onePressWaitsTheWindowThenPlaysOrPauses() {
        taps.press(playPause)
        time.advance(399)
        assertEquals(emptyList<String>(), events)
        time.advance(1)
        assertEquals(listOf("single:85"), events)
    }

    @Test
    fun twoPressesSkipToTheNextStation() {
        taps.press(playPause)
        time.advance(250)
        taps.press(playPause)
        time.advance(400)
        assertEquals(listOf("next"), events)
    }

    @Test
    fun threePressesSkipToThePreviousStationAtOnce() {
        taps.press(playPause)
        time.advance(200)
        taps.press(playPause)
        time.advance(200)
        taps.press(playPause)
        assertEquals(listOf("previous"), events)
        time.advance(1000)
        assertEquals(listOf("previous"), events)
    }

    @Test
    fun theWindowRestartsAfterEachPress() {
        taps.press(playPause)
        time.advance(350)
        taps.press(playPause)
        time.advance(350)
        assertEquals(emptyList<String>(), events)
        time.advance(50)
        assertEquals(listOf("next"), events)
    }

    @Test
    fun pressesFurtherApartAreSeparateSingles() {
        taps.press(playPause)
        time.advance(500)
        taps.press(playPause)
        time.advance(500)
        assertEquals(listOf("single:85", "single:85"), events)
    }

    @Test
    fun aSingleKeepsTheFirstKeysMeaning() {
        taps.press(play)
        time.advance(400)
        assertEquals(listOf("single:126"), events)
    }

    @Test
    fun resetDropsAPendingPress() {
        taps.press(playPause)
        taps.reset()
        time.advance(1000)
        assertEquals(emptyList<String>(), events)
    }
}
