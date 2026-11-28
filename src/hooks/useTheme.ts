import { useEffect, useState } from 'react'
import type { ThemePref } from '../types'
import { useMediaQuery } from './useMediaQuery'

const PREFS_KEY = 'taskline:prefs'

function readPref(): ThemePref {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    const theme = raw ? JSON.parse(raw).theme : null
    return theme === 'light' || theme === 'dark' || theme === 'system' ? theme : 'system'
  } catch {
    return 'system'
  }
}

/** Light, dark, or follow the device. Applies the theme to <html> and remembers the choice. */
export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(readPref)
  const deviceDark = useMediaQuery('(prefers-color-scheme: dark)')
  const resolved: 'light' | 'dark' = pref === 'system' ? (deviceDark ? 'dark' : 'light') : pref

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolved
    root.style.colorScheme = resolved
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#0B0B1A' : '#4F46E5')
  }, [resolved])

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({ theme: pref }))
    } catch {
      // Storage blocked: the choice simply lasts for this visit.
    }
  }, [pref])

  return { pref, setPref, resolved }
}
