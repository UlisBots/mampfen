import React from 'react';
import {
  Apple,
  ChefHat,
  Coffee,
  Croissant,
  Drumstick,
  Egg,
  Fish,
  Leaf,
  Nut,
  Soup,
  Utensils,
} from 'lucide-react';
import { Recipe, RECIPE_CATEGORY_LABELS, RecipeIcon } from '../types/recipe';
import { RECIPE_THEME_STYLES } from '../utils/recipeVisuals';

interface RecipeCardVisualProps {
  recipe: Recipe;
  compact?: boolean;
  topRightSlot?: React.ReactNode;
}

function renderIcon(icon: RecipeIcon, className: string) {
  switch (icon) {
    case 'fish':
      return <Fish className={className} strokeWidth={1.8} />;
    case 'poultry':
      return <Drumstick className={className} strokeWidth={1.8} />;
    case 'egg':
      return <Egg className={className} strokeWidth={1.8} />;
    case 'leaf':
      return <Leaf className={className} strokeWidth={1.8} />;
    case 'soup':
      return <Soup className={className} strokeWidth={1.8} />;
    case 'berry':
      return <Apple className={className} strokeWidth={1.8} />;
    case 'bread':
      return <Croissant className={className} strokeWidth={1.8} />;
    case 'nut':
      return <Nut className={className} strokeWidth={1.8} />;
    case 'cup':
      return <Coffee className={className} strokeWidth={1.8} />;
    case 'bowl':
      return <Utensils className={className} strokeWidth={1.8} />;
    default:
      return <ChefHat className={className} strokeWidth={1.8} />;
  }
}

export const RecipeCardVisual: React.FC<RecipeCardVisualProps> = ({
  recipe,
  compact = true,
  topRightSlot,
}) => {
  const style = RECIPE_THEME_STYLES[recipe.theme];

  return (
    <div
      className={`relative overflow-hidden ${style.bg} ${
        compact ? 'h-28 px-4 py-3.5' : 'h-44 px-5 py-5'
      } flex flex-col justify-between border-b ${style.border}`}
    >
      {/* Decorative soft background circles */}
      <div
        className={`pointer-events-none absolute -right-6 -top-6 rounded-full ${style.accentBg} ${
          compact ? 'h-28 w-28' : 'h-40 w-40'
        }`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute right-14 -bottom-8 rounded-full ${style.accentBg} opacity-60 ${
          compact ? 'h-16 w-16' : 'h-24 w-24'
        }`}
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-start justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${style.badgeBg} ${style.badgeText}`}
        >
          {RECIPE_CATEGORY_LABELS[recipe.category]}
        </span>
        {topRightSlot}
      </div>

      <div className="relative z-10 flex items-end justify-between">
        <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-ink-900 shadow-sm">
          {recipe.prepMinutes} Min.
        </span>
        <div
          className={`flex items-center justify-center rounded-2xl bg-white/85 shadow-sm ${
            compact ? 'h-12 w-12' : 'h-16 w-16'
          }`}
          aria-hidden="true"
        >
          {renderIcon(recipe.icon, `${compact ? 'h-7 w-7' : 'h-9 w-9'} ${style.iconColor}`)}
        </div>
      </div>
    </div>
  );
};
