# riotsradios

## 2.3.0

### Minor Changes

- Skip stations without unlocking the phone: the Android media notification, lock screen, Bluetooth, Android Auto and Wear now show previous/next buttons that switch to the neighbouring station in the app's own order. On a headset's play/pause button, one press plays or pauses, two skip to the next station and three to the previous one. Streams keep the CPU and Wi-Fi awake while playing, so a switch made with the screen off still connects.

## 2.2.0

### Minor Changes

- The control row is restyled in the displays' own phosphor glass: amber glyphs and glow on scanlined keys, a green play key, and the volume becomes an amber LED bar that lights up to the lever.
- The language control splits in two: the globe key always returns to every language, and the two-character readout is its own key that steps through the languages.
- The list-mode key moves into the header, in place of the unused menu button.
- The header logo opens the Google Play listing on the web and the web player inside the app; the footer credits humble_warez, linked to the author's page.
- The splash screens and the Android TV banner show the header's amber logo.
- The station panel's close key is a filled red key with a heavy cross.
- Android release builds are shrunk and minified with R8, and app backup is disabled; the dev catalog editor refuses cross-origin and non-JSON writes; dependency updates and npm audit fixes.

## 2.1.0

### Minor Changes

- Station info opens in the station list column instead of a dialog over the app, so the guide, the station's website and its news log render where the rows sit; ✕, Esc or the info key returns to the view you came from.
- Every station gets an info button, including one without a guide, which now shows its header, website and news log.
- The player's header, footer and plates carry a metallic finish, and the control row gains a mode key that cycles the list through rows, the guide and the merged station feed, plus the station info view.
- The language filter moves from a button above the list into the player's control row.

## 2.0.0

### Major Changes

- Prompt listeners when a newer published release is detected, with a reload on the web and the Play Store listing on Android.
- Switch stations with the next/previous buttons on wired or Bluetooth headphones in the Android app, even while it keeps playing in the background.
- The EPG button in the station list now rotates through three views: the station rows, the two-hour guide lanes, and a merged feed of the newest posts from every station. Feed rows carry the station's icon, name, city and date.
- Open a station's news log from its info modal: a NEWS button swaps the programme guide for the posts published on the station's feed.

## 1.4.0

### Minor Changes

- The channel list gains an EPG lane: the EPG toggle turns every station with a guide into a two-hour programme window centred on the station's own clock, with the current time marked in the middle, while stations without a guide keep their normal row at the bottom. A LANG toggle cycles through the languages the catalog carries, reading the new optional `language` column so Catalan and Basque stations are no longer counted as Spanish. Eleven new stations and refreshed guides come with it.

## 1.3.0

### Minor Changes

- Station rows keep four fixed lines: long names, programme titles, the stream's own now-playing title and catalogue meta scroll like a broadcast caption instead of wrapping or being cut off. The row headline cycles name → on-air programme → now playing, so the track no longer needs a line of its own.

## 1.2.0

### Minor Changes

- 71803b0: added many radios

## 1.1.0

### Minor Changes

- a06141b: migrated to csv for stations

## 1.0.0

Initial production release - Free Community Radio Player with EPG support, keyboard controls, and responsive mobile-first design.
