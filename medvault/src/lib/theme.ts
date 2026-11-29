export type ThemePref = 'system' | 'light' | 'dark'
const KEY = 'mv.theme'
const LIGHT = '#F7F6F2'
const DARK = '#111314'

export function getThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch {
    /* storage unavailable: fall back to system */
  }
  return 'system'
}

function isDark(pref: ThemePref): boolean {
  return pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
}

/** Keeps the browser/status-bar colour in step with the app theme (avoids a white strip in dark mode). */
function syncThemeColor(pref: ThemePref): void {
  let meta = document.querySelector('meta[name="theme-color"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'theme-color')
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', isDark(pref) ? DARK : LIGHT)
}

export function applyTheme(pref: ThemePref): void {
  const root = document.documentElement
  if (pref === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', pref)
  syncThemeColor(pref)
}

export function setThemePref(pref: ThemePref): void {
  try {
    localStorage.setItem(KEY, pref)
  } catch {
    /* ignore */
  }
  applyTheme(pref)
}

/** Re-sync when the phone switches between light and dark while the preference is "system". */
export function watchSystemTheme(): void {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getThemePref() === 'system') syncThemeColor('system')
  })
}

export type AccentPref = 'teal' | 'purple'
const AKEY = 'mv.accent'

export function getAccent(): AccentPref {
  try {
    const v = localStorage.getItem(AKEY)
    if (v === 'purple' || v === 'teal') return v
  } catch {
    /* ignore */
  }
  return 'teal'
}

export function applyAccent(a: AccentPref): void {
  const root = document.documentElement
  if (a === 'teal') root.removeAttribute('data-accent')
  else root.setAttribute('data-accent', a)
}

export function setAccent(a: AccentPref): void {
  try {
    localStorage.setItem(AKEY, a)
  } catch {
    /* ignore */
  }
  applyAccent(a)
}
