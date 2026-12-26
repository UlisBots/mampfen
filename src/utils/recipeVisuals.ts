import { RecipeTheme } from '../types/recipe';

export interface ThemeVisualStyle {
  bg: string;
  accentBg: string;
  iconColor: string;
  badgeBg: string;
  badgeText: string;
  border: string;
}

export const RECIPE_THEME_STYLES: Record<RecipeTheme, ThemeVisualStyle> = {
  sage: {
    bg: 'bg-gradient-to-br from-sage-100 via-sage-50 to-cream-100',
    accentBg: 'bg-sage-200/70',
    iconColor: 'text-sage-700',
    badgeBg: 'bg-sage-600',
    badgeText: 'text-white',
    border: 'border-sage-200',
  },
  berry: {
    bg: 'bg-gradient-to-br from-rose-100/80 via-rose-50/70 to-cream-100',
    accentBg: 'bg-rose-200/60',
    iconColor: 'text-rose-700',
    badgeBg: 'bg-rose-700',
    badgeText: 'text-white',
    border: 'border-rose-200/80',
  },
  citrus: {
    bg: 'bg-gradient-to-br from-amber-100/80 via-ochre-50 to-cream-100',
    accentBg: 'bg-amber-200/60',
    iconColor: 'text-amber-800',
    badgeBg: 'bg-amber-700',
    badgeText: 'text-white',
    border: 'border-amber-200/80',
  },
  ocean: {
    bg: 'bg-gradient-to-br from-sky-100/80 via-teal-50/70 to-cream-100',
    accentBg: 'bg-teal-200/60',
    iconColor: 'text-teal-800',
    badgeBg: 'bg-teal-700',
    badgeText: 'text-white',
    border: 'border-teal-200/80',
  },
  terracotta: {
    bg: 'bg-gradient-to-br from-terracotta-100 via-terracotta-50 to-cream-100',
    accentBg: 'bg-orange-200/60',
    iconColor: 'text-terracotta-600',
    badgeBg: 'bg-terracotta-600',
    badgeText: 'text-white',
    border: 'border-orange-200/80',
  },
  oat: {
    bg: 'bg-gradient-to-br from-cream-300/75 via-cream-200/80 to-cream-50',
    accentBg: 'bg-stone-300/50',
    iconColor: 'text-stone-700',
    badgeBg: 'bg-stone-700',
    badgeText: 'text-white',
    border: 'border-stone-300/70',
  },
};
