package com.mrhumildad.riotsradios.playback

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class StationSkipTest {

    private val ids = listOf("7", "12", "3", "40")

    @Test
    fun nextMovesDownTheList() {
        assertEquals(2, StationCatalog.neighbourIndex(ids, "12", 1))
    }

    @Test
    fun previousMovesUpTheList() {
        assertEquals(0, StationCatalog.neighbourIndex(ids, "12", -1))
    }

    @Test
    fun nextWrapsFromTheLastToTheFirst() {
        assertEquals(0, StationCatalog.neighbourIndex(ids, "40", 1))
    }

    @Test
    fun previousWrapsFromTheFirstToTheLast() {
        assertEquals(3, StationCatalog.neighbourIndex(ids, "7", -1))
    }

    @Test
    fun unknownOrMissingStationStartsAtTheTop() {
        assertEquals(0, StationCatalog.neighbourIndex(ids, "999", 1))
        assertEquals(0, StationCatalog.neighbourIndex(ids, null, -1))
    }

    @Test
    fun singleStationStaysPut() {
        assertEquals(0, StationCatalog.neighbourIndex(listOf("5"), "5", 1))
        assertEquals(0, StationCatalog.neighbourIndex(listOf("5"), "5", -1))
    }

    @Test
    fun emptyCatalogHasNoNeighbour() {
        assertNull(StationCatalog.neighbourIndex(emptyList(), "5", 1))
    }
}
