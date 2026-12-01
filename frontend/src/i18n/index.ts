import { sw } from './sw'

/**
 * Tiny translation layer. UI strings are written in English in the source and
 * wrapped in `t()`; the Swahili text lives in `sw.ts`, keyed by the English text.
 * A missing entry falls back to the English, so nothing ever renders blank.
 *
 * Swahili is the default. Switching language stores the choice and reloads the
 * page, which keeps `t()` a plain function (usable in constants, stores and
 * callbacks — not only in components).
 */

export type Lang = 'sw' | 'en'

const STORAGE_KEY = 'dukani.lang'

function readLang(): Lang {
  // Tests assert on the English source text.
  if (import.meta.env?.MODE === 'test') return 'en'
  try {
    const stored = globalThis.localStorage?.getItem(STORAGE_KEY)
    if (stored === 'en' || stored === 'sw') return stored
  } catch {
    // Storage blocked (private mode etc.) — use the default.
  }
  return 'sw'
}

let current: Lang | null = null

export function getLang(): Lang {
  if (current === null) current = readLang()
  return current
}

export function setLang(lang: Lang) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, lang)
  } catch {
    // Ignore — the reload below will simply keep the default.
  }
  current = lang
  window.location.reload()
}

/**
 * Translate `text`. `{name}` placeholders are filled from `vars`:
 *   t('Welcome back, {name}', { name: user.name })
 */
export function t(text: string, vars?: Record<string, string | number | null | undefined>): string {
  let out = text
  if (getLang() === 'sw') {
    const translated = (sw as Record<string, string>)[text]
    if (translated !== undefined) out = translated
  }
  if (vars) {
    out = out.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key] ?? '') : match))
  }
  return out
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = getLang()
}
