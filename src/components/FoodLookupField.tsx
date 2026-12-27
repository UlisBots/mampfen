import React, { useEffect, useState } from 'react';
import { Globe, Loader2, Search, Sparkles } from 'lucide-react';
import { FoodNutritionItem } from '../data/localFoods';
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
  titlePlaceholder = 'Produkt suchen…',
}) => {
  const [selectedFood, setSelectedFood] = useState<FoodNutritionItem | null>(null);
  const [amount, setAmount] = useState<string>('100');
  const [onlineResults, setOnlineResults] = useState<FoodNutritionItem[]>([]);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [hasSearchedOnline, setHasSearchedOnline] = useState(false);

  const localResults = searchLocalFoods(title);

  // Apply live scaling whenever selected food or amount changes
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
        setOnlineError('Kein passender Treffer in Open Food Facts gefunden – Werte können frei eingegeben werden.');
      }
    } catch {
      setOnlineError(
        'Open Food Facts ist gerade nicht erreichbar oder du bist offline. Nutze einfach die lokalen Vorschläge oder gib die Werte direkt ein.'
      );
    } finally {
      setIsSearchingOnline(false);
    }
  };

  const showSuggestions =
    !selectedFood && title.trim().length >= 2 && (localResults.length > 0 || onlineResults.length > 0);

  return (
    <div className="space-y-3">
      {/* Product Name & Search Button */}
      <div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleInput(e.target.value)}
              placeholder={titlePlaceholder}
              aria-label="Produktname suchen oder eingeben"
              className="min-h-[48px] w-full rounded-xl border border-cream-300 bg-white pl-9 pr-3 text-base text-ink-900 focus:border-sage-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => void handleSearchOnline()}
            disabled={isSearchingOnline || title.trim().length < 2}
            aria-label="Nährwerte über Open Food Facts suchen"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-xl border border-sage-400 bg-sage-50 px-3 text-sm font-bold text-sage-800 hover:bg-sage-100 disabled:opacity-50"
          >
            {isSearchingOnline ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Globe className="h-4 w-4" />
            )}
            <span>Suchen</span>
          </button>
        </div>

        <p className="mt-1 text-xs text-ink-500">
          Lokale Basiswerte erscheinen sofort · „Suchen“ fragt Open Food Facts live ab.
        </p>
      </div>

      {/* Autocomplete Suggestions */}
      {showSuggestions && (
        <div className="max-h-56 overflow-y-auto rounded-xl border border-sage-200 bg-white shadow-soft">
          {localResults.length > 0 && (
            <div>
              <div className="bg-sage-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-sage-700">
                Sofort-Treffer (offline)
              </div>
              <ul className="divide-y divide-cream-200">
                {localResults.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectFood(item)}
                      className="flex min-h-[46px] w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-sage-50/70"
                    >
                      <span className="text-sm font-semibold text-ink-900">{item.name}</span>
                      <span className="shrink-0 text-xs text-ink-500">
                        {item.caloriesPer100} kcal · {item.proteinPer100}g P / 100{item.defaultUnit}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {onlineResults.length > 0 && (
            <div>
              <div className="bg-ochre-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ochre-600">
                Open Food Facts
              </div>
              <ul className="divide-y divide-cream-200">
                {onlineResults.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectFood(item)}
                      className="flex min-h-[46px] w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-ochre-50/70"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-ink-900">
                          {item.name}
                        </div>
                        {item.brand && (
                          <div className="truncate text-xs text-ink-500">{item.brand}</div>
                        )}
                      </div>
                      <span className="shrink-0 text-xs text-ink-500">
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
        <p className="rounded-xl bg-ochre-50 px-3 py-2 text-xs font-medium text-ochre-600">
          {onlineError}
        </p>
      )}

      {/* Live Amount Scaling Bar when a product was selected */}
      {selectedFood && (
        <div className="rounded-xl border border-sage-300 bg-sage-50/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sage-800">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                Basis: {selectedFood.caloriesPer100} kcal · {selectedFood.proteinPer100} g P ·{' '}
                {selectedFood.fiberPer100} g B pro 100 {selectedFood.defaultUnit}
              </span>
            </div>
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
              className="min-h-[44px] w-28 rounded-xl border border-sage-400 bg-white px-3 text-base font-bold text-ink-900 focus:outline-none"
            />
            <span className="text-sm font-bold text-ink-700">{selectedFood.defaultUnit}</span>
          </div>
        </div>
      )}

      {/* Editable Final Values */}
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
            className="mt-1 min-h-[46px] w-full rounded-xl border border-cream-300 bg-white px-3 text-base font-semibold text-ink-900 focus:border-sage-500 focus:outline-none"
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
            className="mt-1 min-h-[46px] w-full rounded-xl border border-cream-300 bg-white px-3 text-base font-semibold text-ink-900 focus:border-sage-500 focus:outline-none"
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
            className="mt-1 min-h-[46px] w-full rounded-xl border border-cream-300 bg-white px-3 text-base font-semibold text-ink-900 focus:border-sage-500 focus:outline-none"
          />
        </label>
      </div>
    </div>
  );
};
