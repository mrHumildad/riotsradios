package com.mrhumildad.riotsradios.playback

import androidx.media3.common.AudioAttributes
import androidx.media3.common.DeviceInfo
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Metadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.PlaybackParameters
import androidx.media3.common.Player
import androidx.media3.common.Timeline
import androidx.media3.common.TrackSelectionParameters
import androidx.media3.common.Tracks
import androidx.media3.common.VideoSize
import androidx.media3.common.text.Cue
import androidx.media3.common.text.CueGroup

/**
 * The service's player as every controller sees it: the media notification,
 * the lock screen, Bluetooth/AVRCP, Android Auto and Wear.
 *
 * A live station is a single item with no queue, so ExoPlayer itself never
 * offers "next" and only offers "previous" as a seek back to the start of the
 * stream. This wrapper advertises next/previous whenever the cached catalog has
 * somewhere to go, and turns them into a station switch — the same move the
 * page's own previous/next keys make.
 *
 * Listeners are wrapped too: the session takes its command set from
 * `onAvailableCommandsChanged`, not from [getAvailableCommands], so the event
 * has to carry the widened set or the buttons would vanish on the next change.
 */
class StationSkipPlayer(
    player: Player,
    /** True while the catalog holds more than one station. */
    private val canSkip: () -> Boolean,
    /** Switches by [step] stations; false leaves the command to the player. */
    private val skip: (step: Int) -> Boolean,
) : ForwardingPlayer(player) {

    override fun getAvailableCommands(): Player.Commands = widen(super.getAvailableCommands())

    override fun isCommandAvailable(command: Int): Boolean = getAvailableCommands().contains(command)

    override fun hasNextMediaItem(): Boolean = canSkip() || super.hasNextMediaItem()

    override fun hasPreviousMediaItem(): Boolean = canSkip() || super.hasPreviousMediaItem()

    override fun seekToNext() {
        if (!skip(1)) super.seekToNext()
    }

    override fun seekToNextMediaItem() {
        if (!skip(1)) super.seekToNextMediaItem()
    }

    override fun seekToPrevious() {
        if (!skip(-1)) super.seekToPrevious()
    }

    override fun seekToPreviousMediaItem() {
        if (!skip(-1)) super.seekToPreviousMediaItem()
    }

    override fun addListener(listener: Player.Listener) {
        super.addListener(CommandsListener(listener))
    }

    override fun removeListener(listener: Player.Listener) {
        super.removeListener(CommandsListener(listener))
    }

    private fun widen(commands: Player.Commands): Player.Commands {
        if (!canSkip()) return commands
        return commands.buildUpon().addAll(*SKIP_COMMANDS).build()
    }

    /**
     * Forwards every callback, widening the command set on its way out.
     * Written out in full: Kotlin's `by` delegation does not forward Java
     * default methods, and every Player.Listener method is one.
     */
    @Suppress("DEPRECATION", "OVERRIDE_DEPRECATION")
    private inner class CommandsListener(
        private val inner: Player.Listener,
    ) : Player.Listener {
        override fun onAvailableCommandsChanged(availableCommands: Player.Commands) =
            inner.onAvailableCommandsChanged(widen(availableCommands))

        override fun onEvents(player: Player, events: Player.Events) = inner.onEvents(player, events)
        override fun onTimelineChanged(timeline: Timeline, reason: Int) = inner.onTimelineChanged(timeline, reason)
        override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) = inner.onMediaItemTransition(mediaItem, reason)
        override fun onTracksChanged(tracks: Tracks) = inner.onTracksChanged(tracks)
        override fun onMediaMetadataChanged(mediaMetadata: MediaMetadata) = inner.onMediaMetadataChanged(mediaMetadata)
        override fun onPlaylistMetadataChanged(mediaMetadata: MediaMetadata) = inner.onPlaylistMetadataChanged(mediaMetadata)
        override fun onIsLoadingChanged(isLoading: Boolean) = inner.onIsLoadingChanged(isLoading)
        override fun onLoadingChanged(isLoading: Boolean) = inner.onLoadingChanged(isLoading)
        override fun onTrackSelectionParametersChanged(parameters: TrackSelectionParameters) = inner.onTrackSelectionParametersChanged(parameters)
        override fun onPlayerStateChanged(playWhenReady: Boolean, playbackState: Int) = inner.onPlayerStateChanged(playWhenReady, playbackState)
        override fun onPlaybackStateChanged(playbackState: Int) = inner.onPlaybackStateChanged(playbackState)
        override fun onPlayWhenReadyChanged(playWhenReady: Boolean, reason: Int) = inner.onPlayWhenReadyChanged(playWhenReady, reason)
        override fun onPlaybackSuppressionReasonChanged(playbackSuppressionReason: Int) = inner.onPlaybackSuppressionReasonChanged(playbackSuppressionReason)
        override fun onIsPlayingChanged(isPlaying: Boolean) = inner.onIsPlayingChanged(isPlaying)
        override fun onRepeatModeChanged(repeatMode: Int) = inner.onRepeatModeChanged(repeatMode)
        override fun onShuffleModeEnabledChanged(shuffleModeEnabled: Boolean) = inner.onShuffleModeEnabledChanged(shuffleModeEnabled)
        override fun onPlayerError(error: PlaybackException) = inner.onPlayerError(error)
        override fun onPlayerErrorChanged(error: PlaybackException?) = inner.onPlayerErrorChanged(error)
        override fun onPositionDiscontinuity(reason: Int) = inner.onPositionDiscontinuity(reason)
        override fun onPositionDiscontinuity(oldPosition: Player.PositionInfo, newPosition: Player.PositionInfo, reason: Int) =
            inner.onPositionDiscontinuity(oldPosition, newPosition, reason)
        override fun onPlaybackParametersChanged(playbackParameters: PlaybackParameters) = inner.onPlaybackParametersChanged(playbackParameters)
        override fun onSeekBackIncrementChanged(seekBackIncrementMs: Long) = inner.onSeekBackIncrementChanged(seekBackIncrementMs)
        override fun onSeekForwardIncrementChanged(seekForwardIncrementMs: Long) = inner.onSeekForwardIncrementChanged(seekForwardIncrementMs)
        override fun onMaxSeekToPreviousPositionChanged(maxSeekToPreviousPositionMs: Long) = inner.onMaxSeekToPreviousPositionChanged(maxSeekToPreviousPositionMs)
        override fun onAudioSessionIdChanged(audioSessionId: Int) = inner.onAudioSessionIdChanged(audioSessionId)
        override fun onAudioAttributesChanged(audioAttributes: AudioAttributes) = inner.onAudioAttributesChanged(audioAttributes)
        override fun onVolumeChanged(volume: Float) = inner.onVolumeChanged(volume)
        override fun onSkipSilenceEnabledChanged(skipSilenceEnabled: Boolean) = inner.onSkipSilenceEnabledChanged(skipSilenceEnabled)
        override fun onDeviceInfoChanged(deviceInfo: DeviceInfo) = inner.onDeviceInfoChanged(deviceInfo)
        override fun onDeviceVolumeChanged(volume: Int, muted: Boolean) = inner.onDeviceVolumeChanged(volume, muted)
        override fun onVideoSizeChanged(videoSize: VideoSize) = inner.onVideoSizeChanged(videoSize)
        override fun onSurfaceSizeChanged(width: Int, height: Int) = inner.onSurfaceSizeChanged(width, height)
        override fun onRenderedFirstFrame() = inner.onRenderedFirstFrame()
        override fun onCues(cues: List<Cue>) = inner.onCues(cues)
        override fun onCues(cueGroup: CueGroup) = inner.onCues(cueGroup)
        override fun onMetadata(metadata: Metadata) = inner.onMetadata(metadata)

        override fun equals(other: Any?): Boolean =
            other is StationSkipPlayer.CommandsListener && other.inner == inner

        override fun hashCode(): Int = inner.hashCode()
    }

    private companion object {
        val SKIP_COMMANDS = intArrayOf(
            Player.COMMAND_SEEK_TO_NEXT,
            Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM,
            Player.COMMAND_SEEK_TO_PREVIOUS,
            Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM,
        )
    }
}
