import { RecipeTheme } from '../types/recipe';

export interface ThemeVisualStyle {
  bg: string;
  accentBg: string;
  iconColor: string;
  badgeBg: string;
  badgeText: string;
  border: string;
}

/**
 * Reduced, muted editorial recipe card themes that harmonize with
 * all 3 app color schemes and both Light & Dark Mode (no signal colors).
 */
export const RECIPE_THEME_STYLES: Record<RecipeTheme, ThemeVisualStyle> = {
  sage: {
    bg: 'bg-accent-soft',
    accentBg: 'bg-accent/15',
    iconColor: 'text-accent-text',
    badgeBg: 'bg-accent',
    badgeText: 'text-accent-contrast',
    border: 'border-line',
  },
  berry: {
    bg: 'bg-clay-soft',
    accentBg: 'bg-clay/15',
    iconColor: 'text-clay',
    badgeBg: 'bg-clay',
    badgeText: 'text-white',
    border: 'border-line',
  },
  citrus: {
    bg: 'bg-warm-soft',
    accentBg: 'bg-warm/15',
    iconColor: 'text-warm',
    badgeBg: 'bg-warm',
    badgeText: 'text-white',
    border: 'border-line',
  },
  ocean: {
    bg: 'bg-water-soft',
    accentBg: 'bg-water/15',
    iconColor: 'text-water',
    badgeBg: 'bg-water',
    badgeText: 'text-white',
    border: 'border-line',
  },
  terracotta: {
    bg: 'bg-clay-soft',
    accentBg: 'bg-clay/15',
    iconColor: 'text-clay',
    badgeBg: 'bg-clay',
    badgeText: 'text-white',
    border: 'border-line',
  },
  oat: {
    bg: 'bg-subtle',
    accentBg: 'bg-ink-500/15',
    iconColor: 'text-ink-700',
    badgeBg: 'bg-ink-700',
    badgeText: 'text-canvas',
    border: 'border-line',
  },
};
