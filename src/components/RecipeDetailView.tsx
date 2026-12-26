import React, { useState } from 'react';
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
import { formatAmount } from '../utils/quantities';
import { RecipeCardVisual } from './RecipeCardVisual';

interface RecipeDetailViewProps {
  recipe: Recipe;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: () => void;
  onLogEaten: (servings: number) => void;
  onAddToShoppingList: (servings: number) => void;
  onStartCooking: (servings: number) => void;
}

export const RecipeDetailView: React.FC<RecipeDetailViewProps> = ({
  recipe,
  isFavorite,
  onBack,
  onToggleFavorite,
  onLogEaten,
  onAddToShoppingList,
  onStartCooking,
}) => {
  const [servings, setServings] = useState<number>(1);
  const [justLogged, setJustLogged] = useState(false);
  const [justAddedShopping, setJustAddedShopping] = useState(false);

  const handleLog = () => {
    onLogEaten(servings);
    setJustLogged(true);
    window.setTimeout(() => setJustLogged(false), 1800);
  };

  const handleShopping = () => {
    onAddToShoppingList(servings);
    setJustAddedShopping(true);
    window.setTimeout(() => setJustAddedShopping(false), 1800);
  };

  return (
    <div className="space-y-5 pb-28">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-cream-300 bg-white px-4 text-base font-semibold text-ink-900 shadow-soft hover:bg-cream-50"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Zurück</span>
        </button>

        <button
          type="button"
          onClick={onToggleFavorite}
          className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl border px-4 text-base font-semibold shadow-soft transition-colors ${
            isFavorite
              ? 'border-terracotta-500 bg-terracotta-50 text-terracotta-600'
              : 'border-cream-300 bg-white text-ink-900 hover:bg-cream-50'
          }`}
        >
          <Heart
            className={`h-5 w-5 ${
              isFavorite ? 'fill-terracotta-500 text-terracotta-500' : 'text-ink-500'
            }`}
          />
          <span>{isFavorite ? 'Gespeichert' : 'Merken'}</span>
        </button>
      </div>

      {/* Hero Card */}
      <article className="overflow-hidden rounded-3xl border border-cream-300 bg-white shadow-card">
        <RecipeCardVisual recipe={recipe} compact={false} />

        <div className="space-y-5 p-5">
          <div>
            <h1 className="text-2xl font-bold leading-snug text-ink-900">{recipe.title}</h1>
            <p className="mt-1.5 text-lg text-ink-700 leading-relaxed">{recipe.subtitle}</p>
          </div>

          {recipe.mealPrepTip && (
            <div className="flex items-start gap-3 rounded-2xl border border-sage-200 bg-sage-50 p-4">
              <CalendarClock className="mt-0.5 h-6 w-6 shrink-0 text-sage-700" />
              <div>
                <div className="text-sm font-bold text-sage-800">Vorkoch-Tipp</div>
                <p className="mt-0.5 text-base text-sage-800">{recipe.mealPrepTip}</p>
              </div>
            </div>
          )}

          {/* Nutrition per Serving */}
          <div>
            <h2 className="mb-2.5 text-base font-bold text-ink-900">Nährwerte pro Portion</h2>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-sage-50 p-3 text-center">
                <div className="text-xl font-bold text-sage-800">{recipe.nutrition.protein} g</div>
                <div className="text-sm font-semibold text-sage-700">Protein</div>
              </div>
              <div className="rounded-2xl bg-ochre-50 p-3 text-center">
                <div className="text-xl font-bold text-ochre-600">{recipe.nutrition.fiber} g</div>
                <div className="text-sm font-semibold text-ochre-600">Ballaststoffe</div>
              </div>
              <div className="rounded-2xl bg-cream-100 p-3 text-center">
                <div className="text-xl font-bold text-ink-900">{recipe.nutrition.calories}</div>
                <div className="text-sm font-semibold text-ink-700">kcal</div>
              </div>
            </div>
            <p className="mt-2 text-center text-sm text-ink-500">
              Außerdem pro Portion: {recipe.nutrition.carbs} g Kohlenhydrate · {recipe.nutrition.fat} g
              Fett
            </p>
          </div>

          {/* Servings Selector (1–4) */}
          <div className="rounded-2xl border border-cream-300 bg-cream-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-ink-900">Portionen wählen</span>
              <span className="text-sm font-medium text-ink-700">
                {servings === 1 ? '1 Portion' : `${servings} Portionen`}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((count) => {
                const active = servings === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setServings(count)}
                    className={`min-h-[50px] rounded-xl text-lg font-bold transition-colors ${
                      active
                        ? 'bg-sage-600 text-white shadow-sm'
                        : 'border border-cream-300 bg-white text-ink-900 hover:bg-sage-50'
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary 1-Tap Action Buttons */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleLog}
              className="flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-sage-600 px-5 py-3.5 text-base font-bold text-white shadow-soft transition-colors hover:bg-sage-700 active:scale-[0.99]"
            >
              {justLogged ? <Check className="h-5 w-5" /> : <Utensils className="h-5 w-5" />}
              <span>
                {justLogged
                  ? 'Im Tagesziel eingetragen!'
                  : `Heute gegessen (${servings} Port.)`}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShopping}
              className="flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl border-2 border-sage-600 bg-white px-5 py-3.5 text-base font-bold text-sage-700 transition-colors hover:bg-sage-50 active:scale-[0.99]"
            >
              {justAddedShopping ? (
                <Check className="h-5 w-5" />
              ) : (
                <ShoppingBasket className="h-5 w-5" />
              )}
              <span>
                {justAddedShopping ? 'Auf Einkaufsliste!' : 'Auf Einkaufsliste'}
              </span>
            </button>
          </div>
        </div>
      </article>

      {/* Ingredients Card */}
      <section className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold text-ink-900">Zutaten</h2>
          <span className="text-sm font-semibold text-sage-700">
            für {servings} {servings === 1 ? 'Portion' : 'Portionen'}
          </span>
        </div>

        <ul className="mt-4 divide-y divide-cream-200">
          {recipe.ingredients.map((ing, idx) => (
            <li key={`${ing.name}-${idx}`} className="flex items-baseline justify-between gap-4 py-3">
              <span className="text-base font-medium text-ink-900">{ing.name}</span>
              <span className="shrink-0 rounded-lg bg-cream-100 px-2.5 py-1 text-base font-bold text-sage-800">
                {formatAmount(ing.amount * servings, ing.unit)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Cooking Mode CTA & Step Overview */}
      <section className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-ink-900">Zubereitung</h2>
            <p className="text-sm text-ink-700">
              {recipe.steps.length} einfache Schritte · ca. {recipe.prepMinutes} Minuten
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartCooking(servings)}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-terracotta-500 px-5 py-3 text-base font-bold text-white shadow-soft transition-colors hover:bg-terracotta-600"
          >
            <ChefHat className="h-5 w-5" />
            <span>Kochmodus starten</span>
          </button>
        </div>

        <ol className="mt-5 space-y-4">
          {recipe.steps.map((step, index) => (
            <li key={index} className="flex gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-100 text-base font-bold text-sage-800">
                {index + 1}
              </span>
              <p className="pt-0.5 text-base leading-relaxed text-ink-900">{step}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
