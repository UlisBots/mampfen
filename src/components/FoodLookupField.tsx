import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Globe, Loader2, Search, Sparkles } from 'lucide-react';
import { FoodNutritionItem } from '../data/localFoods';
import { Recipe } from '../types/recipe';
import {
  calculateScaledNutrition,
  searchLocalFoods,
  searchOpenFoodFacts,
} from '../utils/openFoodFacts';

interface FoodLookupFieldProps {
  title: string;
  calories: string;
  protein: string;
  fiber: string;
  onChangeTitle: (value: string) => void;
  onChangeCalories: (value: string) => void;
  onChangeProtein: (value: string) => void;
  onChangeFiber: (value: string) => void;
  recipes?: Recipe[];
  onQuickLogRecipe?: (recipe: Recipe) => void;
  titlePlaceholder?: string;
}

export const FoodLookupField: React.FC<FoodLookupFieldProps> = ({
  title,
  calories,
  protein,
  fiber,
  onChangeTitle,
  onChangeCalories,
  onChangeProtein,
  onChangeFiber,
  recipes = [],
  onQuickLogRecipe,
  titlePlaceholder = 'Produkt oder Rezept suchen…',
}) => {
  const [selectedFood, setSelectedFood] = useState<FoodNutritionItem | null>(null);
  const [amount, setAmount] = useState<string>('100');
  const [onlineResults, setOnlineResults] = useState<FoodNutritionItem[]>([]);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [hasSearchedOnline, setHasSearchedOnline] = useState(false);

  const localResults = searchLocalFoods(title);

  const recipeResults = useMemo(() => {
    const q = title.trim().toLowerCase();
    if (q.length < 2 || recipes.length === 0) return [];
    return recipes.filter((r) => r.title.toLowerCase().includes(q)).slice(0, 4);
  }, [title, recipes]);

  useEffect(() => {
    if (!selectedFood) return;
    const numeric = Number(amount.replace(',', '.'));
    if (!Number.isFinite(numeric) || numeric < 0) return;
    const scaled = calculateScaledNutrition(selectedFood, numeric);
    onChangeCalories(String(scaled.calories));
    onChangeProtein(String(Math.round(scaled.protein)));
    onChangeFiber(String(Math.round(scaled.fiber)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFood, amount]);

  const handleSelectFood = (item: FoodNutritionItem) => {
    setSelectedFood(item);
    const label = item.brand ? `${item.name} (${item.brand})` : item.name;
    onChangeTitle(label);
    setAmount(String(item.defaultAmount));
    setOnlineResults([]);
    setOnlineError(null);
    setHasSearchedOnline(false);
  };

  const handleSelectRecipe = (recipe: Recipe) => {
    if (onQuickLogRecipe) {
      onQuickLogRecipe(recipe);
      setSelectedFood(null);
      setOnlineResults([]);
      setOnlineError(null);
      setHasSearchedOnline(false);
      return;
    }
    setSelectedFood(null);
    onChangeTitle(recipe.title);
    onChangeCalories(String(recipe.nutrition.calories));
    onChangeProtein(String(recipe.nutrition.protein));
    onChangeFiber(String(recipe.nutrition.fiber));
  };

  const handleTitleInput = (value: string) => {
    onChangeTitle(value);
    if (selectedFood) {
      setSelectedFood(null);
    }
    setOnlineError(null);
  };

  const handleSearchOnline = async () => {
    const q = title.trim();
    if (q.length < 2) {
      setOnlineError('Bitte gib mindestens 2 Buchstaben ein.');
      return;
    }
    setIsSearchingOnline(true);
    setOnlineError(null);
    setHasSearchedOnline(true);
    try {
      const results = await searchOpenFoodFacts(q);
      setOnlineResults(results);
      if (results.length === 0) {
        setOnlineError(
          'Kein passender Treffer in Open Food Facts gefunden – Werte können frei eingegeben werden.'
        );
      }
    } catch {
      setOnlineError(
        'Open Food Facts ist gerade nicht erreichbar oder du bist offline. Nutze die lokalen Vorschläge oder gib die Werte direkt ein.'
      );
    } finally {
      setIsSearchingOnline(false);
    }
  };

  const showSuggestions =
    !selectedFood &&
    title.trim().length >= 2 &&
    (recipeResults.length > 0 || localResults.length > 0 || onlineResults.length > 0);

  return (
    <div className="space-y-3">
      <div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleInput(e.target.value)}
              placeholder={titlePlaceholder}
              aria-label="Produkt oder Rezept suchen oder eingeben"
              className="min-h-[46px] w-full rounded-xl border border-line bg-subtle/40 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-500 focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => void handleSearchOnline()}
            disabled={isSearchingOnline || title.trim().length < 2}
            aria-label="Nährwerte über Open Food Facts suchen"
            className="inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl border border-accent/50 bg-accent-soft px-3 text-xs font-bold text-accent-text hover:bg-accent-soft/80 disabled:opacity-50"
          >
            {isSearchingOnline ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Globe className="h-4 w-4" />
            )}
            <span>Suchen</span>
          </button>
        </div>

        <p className="mt-1 text-[11px] text-ink-500">
          Rezepte & Basiswerte sofort · „Suchen“ fragt Open Food Facts live ab.
        </p>
      </div>

      {showSuggestions && (
        <div className="max-h-64 overflow-y-auto rounded-xl border border-line bg-surface shadow-soft">
          {recipeResults.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 bg-subtle px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-ink-700">
                <BookOpen className="h-3 w-3" />
                <span>Aus deinen 50 Rezepten (1 Portion)</span>
              </div>
              <ul className="divide-y divide-line">
                {recipeResults.map((recipe) => (
                  <li key={recipe.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectRecipe(recipe)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-accent-soft/60"
                    >
                      <span className="truncate text-sm font-semibold text-ink-900">
                        {recipe.title}
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-accent-text tabular-nums">
                        {recipe.nutrition.calories} kcal · {recipe.nutrition.protein}g P
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {localResults.length > 0 && (
            <div>
              <div className="bg-accent-soft px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-accent-text">
                Grundlebensmittel (offline)
              </div>
              <ul className="divide-y divide-line">
                {localResults.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectFood(item)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-subtle/60"
                    >
                      <span className="text-sm font-semibold text-ink-900">{item.name}</span>
                      <span className="shrink-0 text-xs text-ink-500 tabular-nums">
                        {item.caloriesPer100} kcal · {item.proteinPer100}g P / 100
                        {item.defaultUnit}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {onlineResults.length > 0 && (
            <div>
              <div className="bg-warm-soft px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-warm">
                Open Food Facts
              </div>
              <ul className="divide-y divide-line">
                {onlineResults.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectFood(item)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-subtle/60"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-ink-900">
                          {item.name}
                        </div>
                        {item.brand && (
                          <div className="truncate text-xs text-ink-500">{item.brand}</div>
                        )}
                      </div>
                      <span className="shrink-0 text-xs text-ink-500 tabular-nums">
                        {item.caloriesPer100} kcal · {item.proteinPer100}g P
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {onlineError && hasSearchedOnline && !selectedFood && (
        <p className="rounded-xl bg-warm-soft px-3 py-2 text-xs font-medium text-warm">
          {onlineError}
        </p>
      )}

      {selectedFood && (
        <div className="rounded-xl border border-accent/40 bg-accent-soft/75 p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-accent-text">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>
              Basis: {selectedFood.caloriesPer100} kcal · {selectedFood.proteinPer100} g P ·{' '}
              {selectedFood.fiberPer100} g B pro 100 {selectedFood.defaultUnit}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <label htmlFor="food-amount-input" className="text-sm font-bold text-ink-900">
              Menge:
            </label>
            <input
              id="food-amount-input"
              type="number"
              min={1}
              max={2000}
              step={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="min-h-[42px] w-28 rounded-xl border border-accent/60 bg-surface px-3 text-base font-bold text-ink-900 focus:outline-none"
            />
            <span className="text-sm font-bold text-ink-700">{selectedFood.defaultUnit}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        <label className="block">
          <span className="text-xs font-semibold text-ink-700">kcal</span>
          <input
            type="number"
            min={0}
            max={2500}
            value={calories}
            onChange={(e) => onChangeCalories(e.target.value)}
            placeholder="0"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-line bg-subtle/40 px-3 text-sm font-semibold text-ink-900 focus:border-accent focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-ink-700">Protein (g)</span>
          <input
            type="number"
            min={0}
            max={150}
            value={protein}
            onChange={(e) => onChangeProtein(e.target.value)}
            placeholder="0"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-line bg-subtle/40 px-3 text-sm font-semibold text-ink-900 focus:border-accent focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-ink-700">Ballastst. (g)</span>
          <input
            type="number"
            min={0}
            max={60}
            value={fiber}
            onChange={(e) => onChangeFiber(e.target.value)}
            placeholder="0"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-line bg-subtle/40 px-3 text-sm font-semibold text-ink-900 focus:border-accent focus:outline-none"
          />
        </label>
      </div>
    </div>
  );
};
