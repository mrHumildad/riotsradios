import React from 'react'
import ViewIcon from './ViewIcon'

/* The list-mode key, at the right of the header: one icon per view, the icon
   showing what the station list is doing now. Its label names the current view
   and the next one, so the key never needs a text caption. */
function ModeButton({ listView, hasGuides, hasStationPanel, onCycle }) {
  const view = listView || 'list'
  const viewLabel =
    view === 'epg'
      ? 'guide lanes'
      : view === 'news'
        ? 'station feed'
        : view === 'station'
          ? 'station info'
          : 'station rows'
  /* The key walks rows → lanes → feed → info. A catalog with no guide skips the
     lanes, and the info step only exists once there is a station to show, so
     the label names exactly the view the key will land on next. */
  const nextViewLabel =
    view === 'station'
      ? 'station rows'
      : hasStationPanel
        ? view === 'list'
          ? hasGuides
            ? 'guide lanes'
            : 'station feed'
          : view === 'epg'
            ? 'station feed'
            : 'station info'
        : hasGuides
          ? view === 'epg'
            ? 'station feed'
            : view === 'news'
              ? 'station rows'
              : 'guide lanes'
          : view === 'news'
            ? 'station rows'
            : 'station feed'

  const stateClass =
    view === 'epg'
      ? ' is-guide'
      : view === 'news'
        ? ' is-feed'
        : view === 'station'
          ? ' is-info'
          : ''

  return (
    <button
      type="button"
      id="list-mode-btn"
      className={`header-mode-btn mode-btn${stateClass}`}
      onClick={onCycle}
      aria-label={`Mode: ${viewLabel}. Click for ${nextViewLabel}.`}
      title={`Showing ${viewLabel} — click for ${nextViewLabel}`}
    >
      {/* Keyed on the view: the icon is redrawn on every mode change, which is
          what replays its entrance. */}
      <ViewIcon key={view} view={view} />
    </button>
  )
}

export default ModeButton
