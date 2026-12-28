import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  Check,
  ChefHat,
  Heart,
  ShoppingBasket,
  Utensils,
} from 'lucide-react';
import { Recipe } from '../types/recipe';
import { formatFriendlyDate, getTodayKey, toDateKey } from '../utils/dates';
import { formatAmount } from '../utils/quantities';
import { RecipeCardVisual } from './RecipeCardVisual';

interface RecipeDetailViewProps {
  recipe: Recipe;
  isFavorite: boolean;
  defaultLogDate: string;
  onBack: () => void;
  onToggleFavorite: () => void;
  onLogEaten: (servings: number, dateKey: string) => void;
  onAddToShoppingList: (servings: number) => void;
  onStartCooking: (servings: number) => void;
}

export const RecipeDetailView: React.FC<RecipeDetailViewProps> = ({
  recipe,
  isFavorite,
  defaultLogDate,
  onBack,
  onToggleFavorite,
  onLogEaten,
  onAddToShoppingList,
  onStartCooking,
}) => {
  const todayKey = getTodayKey();
  const yesterdayKey = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return toDateKey(d);
  }, []);

  const [servings, setServings] = useState<number>(1);
  const [logDateKey, setLogDateKey] = useState<string>(defaultLogDate);
  const [justLogged, setJustLogged] = useState(false);
  const [justAddedShopping, setJustAddedShopping] = useState(false);

  const handleLog = () => {
    onLogEaten(servings, logDateKey);
    setJustLogged(true);
    window.setTimeout(() => setJustLogged(false), 1800);
  };

  const handleShopping = () => {
    onAddToShoppingList(servings);
    setJustAddedShopping(true);
    window.setTimeout(() => setJustAddedShopping(false), 1800);
  };

  const dateLabel =
    logDateKey === todayKey
      ? 'Heute'
      : logDateKey === yesterdayKey
      ? 'Gestern'
      : formatFriendlyDate(logDateKey);

  return (
    <div className="space-y-4 pb-28">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-ink-900 shadow-soft hover:bg-subtle"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Zurück</span>
        </button>

        <button
          type="button"
          onClick={onToggleFavorite}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl border px-4 text-sm font-semibold shadow-soft transition-colors ${
            isFavorite
              ? 'border-clay bg-clay-soft text-clay'
              : 'border-line bg-surface text-ink-900 hover:bg-subtle'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-clay text-clay' : 'text-ink-500'}`} />
          <span>{isFavorite ? 'Gespeichert' : 'Merken'}</span>
        </button>
      </div>

      {/* Hero Card */}
      <article className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
        <RecipeCardVisual recipe={recipe} compact={false} />

        <div className="space-y-4 p-5">
          <div>
            <h1 className="text-xl font-bold leading-snug text-ink-900">{recipe.title}</h1>
            <p className="mt-1 text-base text-ink-700 leading-relaxed">{recipe.subtitle}</p>
          </div>

          {recipe.mealPrepTip && (
            <div className="flex items-start gap-3 rounded-2xl border border-line bg-accent-soft/80 p-3.5">
              <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-accent-text" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-accent-text">
                  Vorkoch-Tipp
                </div>
                <p className="mt-0.5 text-sm text-ink-900">{recipe.mealPrepTip}</p>
              </div>
            </div>
          )}

          {/* Nutrition per Serving */}
          <div>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-500">
              Nährwerte pro Portion
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-accent-soft p-3 text-center">
                <div className="text-lg font-bold text-accent-text tabular-nums">
                  {recipe.nutrition.protein} g
                </div>
                <div className="text-xs font-semibold text-accent-text/80">Protein</div>
              </div>
              <div className="rounded-2xl bg-warm-soft p-3 text-center">
                <div className="text-lg font-bold text-warm tabular-nums">
                  {recipe.nutrition.fiber} g
                </div>
                <div className="text-xs font-semibold text-warm/80">Ballaststoffe</div>
              </div>
              <div className="rounded-2xl bg-subtle/75 p-3 text-center">
                <div className="text-lg font-bold text-ink-900 tabular-nums">
                  {recipe.nutrition.calories}
                </div>
                <div className="text-xs font-semibold text-ink-700">kcal</div>
              </div>
            </div>
            <p className="mt-2 text-center text-xs text-ink-500">
              Kohlenhydrate: {recipe.nutrition.carbs} g · Fett: {recipe.nutrition.fat} g
            </p>
          </div>

          {/* Servings Selector (1–4) + Heute/Gestern Toggle */}
          <div className="space-y-3 rounded-2xl border border-line bg-subtle/40 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-ink-900">Portionen</span>
              <div className="flex items-center gap-1 rounded-xl bg-surface p-0.5 border border-line">
                <button
                  type="button"
                  onClick={() => setLogDateKey(todayKey)}
                  className={`min-h-[30px] rounded-lg px-2.5 text-xs font-bold transition-colors ${
                    logDateKey === todayKey
                      ? 'bg-accent text-accent-contrast'
                      : 'text-ink-500 hover:text-ink-900'
                  }`}
                >
                  Heute
                </button>
                <button
                  type="button"
                  onClick={() => setLogDateKey(yesterdayKey)}
                  className={`min-h-[30px] rounded-lg px-2.5 text-xs font-bold transition-colors ${
                    logDateKey === yesterdayKey
                      ? 'bg-accent text-accent-contrast'
                      : 'text-ink-500 hover:text-ink-900'
                  }`}
                >
                  Gestern
                </button>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((count) => {
                const active = servings === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setServings(count)}
                    className={`min-h-[46px] rounded-xl text-base font-bold transition-colors ${
                      active
                        ? 'bg-accent text-accent-contrast shadow-sm'
                        : 'border border-line bg-surface text-ink-900 hover:bg-accent-soft'
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary 1-Tap Action Buttons */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleLog}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3 text-sm font-bold text-accent-contrast shadow-soft transition-colors hover:bg-accent-hover active:scale-[0.99]"
            >
              {justLogged ? <Check className="h-4 w-4" /> : <Utensils className="h-4 w-4" />}
              <span>
                {justLogged
                  ? `Für ${dateLabel} eingetragen!`
                  : `${dateLabel} gegessen (${servings} Port.)`}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShopping}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-accent bg-surface px-4 py-3 text-sm font-bold text-accent-text transition-colors hover:bg-accent-soft active:scale-[0.99]"
            >
              {justAddedShopping ? (
                <Check className="h-4 w-4" />
              ) : (
                <ShoppingBasket className="h-4 w-4" />
              )}
              <span>{justAddedShopping ? 'Auf Einkaufsliste!' : 'Auf Einkaufsliste'}</span>
            </button>
          </div>
        </div>
      </article>

      {/* Ingredients Card */}
      <section className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-ink-900">Zutaten</h2>
          <span className="text-xs font-semibold text-accent-text">
            für {servings} {servings === 1 ? 'Portion' : 'Portionen'}
          </span>
        </div>

        <ul className="mt-3 divide-y divide-line">
          {recipe.ingredients.map((ing, idx) => (
            <li key={`${ing.name}-${idx}`} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="text-sm font-medium text-ink-900">{ing.name}</span>
              <span className="shrink-0 rounded-lg bg-subtle px-2.5 py-0.5 text-sm font-bold text-accent-text tabular-nums">
                {formatAmount(ing.amount * servings, ing.unit)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Cooking Mode CTA & Step Overview */}
      <section className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink-900">Zubereitung</h2>
            <p className="text-xs text-ink-500">
              {recipe.steps.length} Schritte · ca. {recipe.prepMinutes} Minuten
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartCooking(servings)}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-clay px-5 py-2.5 text-sm font-bold text-white shadow-soft transition-opacity hover:opacity-90"
          >
            <ChefHat className="h-4 w-4" />
            <span>Kochmodus starten</span>
          </button>
        </div>

        <ol className="mt-4 space-y-3.5">
          {recipe.steps.map((step, index) => (
            <li key={index} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent-text">
                {index + 1}
              </span>
              <p className="pt-0.5 text-sm leading-relaxed text-ink-900">{step}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
