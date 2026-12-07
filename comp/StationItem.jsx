import React, { useState, useEffect } from 'react'
import { healthBadge } from '../lib/health.js'
import { isNativeApp } from '../lib/appUpdate.js'
import { stationPlace, appBadge } from '../lib/stations.js'
import { formatMinutes, getEpgWindow } from '../lib/epg.js'
import MarqueeText from './MarqueeText'
/* Brand mark shown when a station has no artwork or its icon URL is dead. */
import fallbackIcon from '/logob_transp_ffc107.png'

function StationItem({ station, index, isActive, isSelected, playState, isFavorite, onToggleFavorite, onSelect, currentShow, nowTitle, onOpenStation, epgMode = false, epg = null, now = null }) {
  const [cycleStep, setCycleStep] = useState(0)
  /* The icon is a remote image. A dead URL hides it, and editing the URL must be
     able to bring it back — so the failure is component state that resets when
     the URL changes, never a style set on the DOM node by the error handler. */
  const [iconFailed, setIconFailed] = useState(false)
  /* Which of the two third-line fields is showing. */
  const [metaStep, setMetaStep] = useState(0)
  /* The app and the dev list show the ad badges and no health tags: the
     allowlist plays rows the website blocks, and one failed probe is not worth
     a label. A preroll badge is shown in every build because the jingle gate
     changes what a tap does; the production web build keeps health badges for
     the rest. */
  const adsOnly = isNativeApp() || import.meta.env.DEV === true
  const adBadge = appBadge(station)
  const badge = adBadge?.tone === 'warn' ? adBadge : adsOnly ? adBadge : healthBadge(station.health)
  const place = stationPlace(station)
  /* Second line: the catalog's free-text place (city, province for most rows)
     with the country code in brackets after it. */
  const countryCode = String(station.countrycode || '').trim()
  const placeLine = place && countryCode ? `${place} (${countryCode})` : place
  /* The badge shares the headline with the name instead of taking a line of its
     own, so a failing stream never pushes the row to a fifth line. A station
     with no badge simply keeps its name. */
  const showBadge = Boolean(badge && badge.tone !== 'ok')
  const headlineKinds = ['name', showBadge && 'badge'].filter(Boolean)
  const headlineKey = showBadge ? 'badge' : ''
  /* The row the player owns also reports what the stream is doing: stopped is
     left to the plain red selected style, error and loading get their own
     blinking marker. A stalled stream is a failure, so it blinks like an
     error. */
  const playStateClass = isSelected && playState && playState !== 'playing'
    ? ` is-${playState === 'stalled' ? 'error' : playState}`
    : ''

  /* EPG mode: only a station with a guide trades its text for the lane. A
     station without one keeps its normal row, wherever it sits in the list. */
  const guide = epgMode ? getEpgWindow(epg, now || new Date()) : null
  const guideSpan = guide ? guide.endMin - guide.startMin : 0
  const guidePct = (minute) => ((minute - guide.startMin) / guideSpan) * 100

  useEffect(() => {
    setIconFailed(false)
  }, [station.favicon])

  /* Second line: the place and the programme on air alternate in this slot. A
     station without a guide falls back to the stream's own ICY title, so the
     now-playing information keeps a place in the row. */
  const programTitle = currentShow?.title || nowTitle || ''
  const programIsTrack = !currentShow && Boolean(nowTitle)
  const metaKinds = [placeLine && 'place', programTitle && 'program'].filter(Boolean)
  const metaKey = metaKinds.join('|')

  /* Restart only when a headline appears or disappears, not when a title
     changes — an ICY update must not cut the cycle short */
  useEffect(() => {
    setCycleStep(0)
    if (headlineKinds.length < 2) return undefined
    const id = setInterval(() => setCycleStep(step => step + 1), 3500)
    return () => clearInterval(id)
  }, [headlineKey])

  const headlineKind = headlineKinds.length ? headlineKinds[cycleStep % headlineKinds.length] : 'name'

  /* Same cadence as the headline cycle, restarting when a field appears or
     disappears (a health refresh or a new programme can change the slot). */
  useEffect(() => {
    setMetaStep(0)
    if (metaKinds.length < 2) return undefined
    const id = setInterval(() => setMetaStep(step => step + 1), 4000)
    return () => clearInterval(id)
  }, [metaKey])

  const metaKind = metaKinds.length ? metaKinds[metaStep % metaKinds.length] : null

  const liveIndicator = currentShow?.live
    ? <span className="epg-live-dot" />
    : <span className="epg-off-dot" />

  const icon = station.favicon && !iconFailed ? (
    <img
      key={station.favicon}
      src={station.favicon}
      alt=""
      width="48"
      height="48"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className="station-icon"
      onError={() => setIconFailed(true)}
    />
  ) : (
    <img
      src={fallbackIcon}
      alt=""
      width="48"
      height="48"
      decoding="async"
      className="station-icon is-default"
    />
  )

  return (
    <div
      id={`station-${index}`}
      role="button"
      tabIndex={0}
      aria-label={`${station.name || '(unlisted)'}${isActive ? ', playing' : ''}`}
      className={`station-item${isActive ? ' playing' : ''}${isSelected && !isActive ? ' selected' : ''}${playStateClass}${guide ? ' is-epg' : ''}`}
      onClick={() => onSelect(index)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault()
          onSelect(index)
        }
      }}
    >
      {/* The flame is the favourite toggle itself: tapping it marks the
          station without also selecting the row. */}
      <button
        type="button"
        className={`station-fav${isFavorite ? ' is-fav' : ''}`}
        onClick={(e) => { e.stopPropagation(); onToggleFavorite?.(station.id) }}
        onKeyDown={(e) => {
          /* Enter/Space must not also reach the row, which would start the
             station as well as toggle the flame. */
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') e.stopPropagation()
        }}
        aria-pressed={Boolean(isFavorite)}
        aria-label={isFavorite
          ? `Remove ${station.name || 'station'} from favourites`
          : `Add ${station.name || 'station'} to favourites`}
        title={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            className="flame-body"
            d="M12 2.5c2.9 3.3 5 6.3 5 9.4a5 5 0 0 1-10 0c0-2.2 1-3.9 2.3-5.3.3 1.2.9 2 1.8 2.5.3-2.4.7-4.9.9-6.6Z"
          />
        </svg>
      </button>

      {guide ? (
        <div className="station-epg">
          {icon}
          {/* Two hours of the station's own day, one hour either side of now.
              The hairline at the exact middle is the wall clock; programs wrap
              it, so the one on air always straddles the line. */}
          <div className="epg-lane-wrap">
            <div
              className="epg-lane"
              role="img"
              aria-label={`Guide from ${formatMinutes(guide.startMin)} to ${formatMinutes(guide.endMin)}`}
            >
              {guide.segments.map((segment, segmentIndex) => (
                <span
                  key={`${segment.startMin}-${segmentIndex}`}
                  className={`epg-slot${segment.isCurrent ? ' is-current' : ''}`}
                  style={{
                    left: `${guidePct(segment.startMin)}%`,
                    width: `${guidePct(segment.endMin) - guidePct(segment.startMin)}%`,
                  }}
                  title={`${formatMinutes(segment.startMin)}–${formatMinutes(segment.endMin)} · ${segment.title}`}
                >
                  <span className="epg-slot-title">{segment.title}</span>
                </span>
              ))}
              <span className="epg-now" aria-hidden="true" />
            </div>
            {/* The lane's own hour ruler: the two ends of the window. */}
            <div className="epg-lane-times" aria-hidden="true">
              <span>{formatMinutes(guide.startMin)}</span>
              <span>{formatMinutes(guide.endMin)}</span>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="station-body">
            {icon}
            <div className="station-info">
              <div className="station-name-container">
                {headlineKind === 'badge' ? (
                  <span className={`health-badge station-name-badge ${badge.tone}`} title={badge.title}>{badge.label}</span>
                ) : (
                  <MarqueeText className="station-name-line" text={station.name || '(unlisted)'} />
                )}
              </div>
              {metaKind && (
                <div className="station-meta-line">
                  {metaKind === 'program' ? (
                    programIsTrack ? (
                      <span className="station-show-text is-track">
                        <span className="station-track-mark" aria-hidden="true">♪</span>
                        <MarqueeText
                          className="station-show-mq"
                          text={nowTitle}
                          title={`Now playing: ${nowTitle}`}
                        />
                      </span>
                    ) : (
                      <span className={`station-show-text${currentShow?.live ? ' is-live' : ''}`}>
                        {liveIndicator}
                        <MarqueeText className="station-show-mq" text={programTitle} />
                      </span>
                    )
                  ) : (
                    <MarqueeText className="station-location-line" text={placeLine} />
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="station-aside">
            <button
              className="station-info-btn"
              onClick={(e) => { e.stopPropagation(); onOpenStation(station) }}
              aria-label={`Station info for ${station.name || 'station'}`}
              title="Station info"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <circle cx="12" cy="12" r="9" />
                <line x1="12" y1="11" x2="12" y2="16.5" />
                <circle className="info-btn-dot" cx="12" cy="7.4" r="1.15" />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default StationItem
