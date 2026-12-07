/**
 * Where the header logo points.
 *
 * On the web the logo sends a listener to the Android app on Google Play; inside
 * the app it opens the web player. In the Capacitor WebView any navigation off
 * the app's own origin is handed to Android as an ACTION_VIEW intent (Bridge
 * `launchIntent`), so the link opens in the system browser and the player stays
 * where it is. A device with no browser (some TVs) makes that intent fail
 * quietly, and nothing happens.
 */

import { PLAY_STORE_URL, isNativeApp } from './appUpdate.js'

export const DEFAULT_WEB_APP_URL = 'https://mrhumildad.github.io/riotsradios/'

/** The author's GitHub Pages root, linked from the footer credit. */
export const AUTHOR_PAGE_URL = 'https://mrhumildad.github.io/'

const configured = import.meta.env?.VITE_WEB_APP_URL
export const WEB_APP_URL = String(configured || DEFAULT_WEB_APP_URL)

/**
 * @param {boolean} [native] whether this is the Android app
 * @returns {{ href: string, label: string }}
 */
export function headerLogoLink(native = isNativeApp()) {
  return native
    ? { href: WEB_APP_URL, label: 'Open the RIOTSRADIOS web player' }
    : { href: PLAY_STORE_URL, label: 'Get RIOTSRADIOS on Google Play' }
}
