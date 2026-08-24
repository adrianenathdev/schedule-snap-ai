// ─── Theme token definitions ──────────────────────────────────────────────────
// Each theme provides CSS custom property values that get applied via
// body[data-theme="..."] rulesets in index.css. Components reference these
// tokens exclusively so a single attribute swap repaints the entire UI.

export type ThemeId = 'aesthetic' | 'cyberpunk' | 'minimalist'

export interface ThemeDefinition {
  id: ThemeId
  label: string
  emoji: string
  /** Google Font family name (already loaded in index.html) */
  fontDisplay: string
  fontBody: string
}

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  aesthetic: {
    id: 'aesthetic',
    label: 'Aesthetic',
    emoji: '✨',
    fontDisplay: "'Space Grotesk', sans-serif",
    fontBody: "'Inter', sans-serif",
  },
  cyberpunk: {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    emoji: '🌙',
    fontDisplay: "'Orbitron', sans-serif",
    fontBody: "'Share Tech Mono', monospace",
  },
  minimalist: {
    id: 'minimalist',
    label: 'Minimal',
    emoji: '📐',
    fontDisplay: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontBody: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
}

export const THEME_ORDER: ThemeId[] = ['aesthetic', 'cyberpunk', 'minimalist']

/** Cycle to the next theme */
export function nextTheme(current: ThemeId): ThemeId {
  const idx = THEME_ORDER.indexOf(current)
  return THEME_ORDER[(idx + 1) % THEME_ORDER.length]
}
