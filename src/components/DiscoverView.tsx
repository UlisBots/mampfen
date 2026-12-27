import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronDown, Clock, Heart, Search, Settings, Sparkles, X } from 'lucide-react';
import {
  DailyGoals,
  DiscoverCategoryFilter,
  MaxTimeFilter,
  Recipe,
  SortOption,
} from '../types/recipe';
import { DailySuggestionCard } from './DailySuggestionCard';
import { RecipeCardVisual } from './RecipeCardVisual';

interface DiscoverViewProps {
  recipes: Recipe[];
  goals: DailyGoals;
  favorites: string[];
  onToggleFavorite: (recipeId: string) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onAddPlanToShopping: (recipes: Recipe[], dayCount: number) => void;
  onOpenSettings: () => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  recipes,
  goals,
  favorites,
  onToggleFavorite,
  onSelectRecipe,
  onAddPlanToShopping,
  onOpenSettings,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<DiscoverCategoryFilter>('alle');
  const [maxTime, setMaxTime] = useState<MaxTimeFilter>('alle');
  const [sortBy, setSortBy] = useState<SortOption>('protein');

  const counts = useMemo(() => {
    return {
      alle: recipes.length,
      fruehstueck: recipes.filter((r) => r.category === 'fruehstueck').length,
      hauptgericht: recipes.filter((r) => r.category === 'hauptgericht').length,
      snack: recipes.filter((r) => r.category === 'snack').length,
      favoriten: favorites.length,
    };
  }, [recipes, favorites]);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = recipes.filter((recipe) => {
      if (categoryFilter === 'favoriten') {
        if (!favorites.includes(recipe.id)) return false;
      } else if (categoryFilter !== 'alle' && recipe.category !== categoryFilter) {
        return false;
      }

      if (maxTime !== 'alle' && recipe.prepMinutes > maxTime) {
        return false;
      }

      if (q) {
        const inTitle = recipe.title.toLowerCase().includes(q);
        const inSubtitle = recipe.subtitle.toLowerCase().includes(q);
        const inIngredients = recipe.ingredients.some((i) => i.name.toLowerCase().includes(q));
        if (!inTitle && !inSubtitle && !inIngredients) return false;
      }

      return true;
    });

    return [...matches].sort((a, b) => {
      switch (sortBy) {
        case 'protein':
          return b.nutrition.protein - a.nutrition.protein;
        case 'fiber':
          return b.nutrition.fiber - a.nutrition.fiber;
        case 'time':
          return a.prepMinutes - b.prepMinutes;
        case 'calories':
          return a.nutrition.calories - b.nutrition.calories;
        default:
          return 0;
      }
    });
  }, [recipes, favorites, categoryFilter, maxTime, sortBy, searchQuery]);

  const categoryButtons: Array<{ id: DiscoverCategoryFilter; label: string; count: number }> = [
    { id: 'alle', label: 'Alle', count: counts.alle },
    { id: 'fruehstueck', label: 'Frühstück', count: counts.fruehstueck },
    { id: 'hauptgericht', label: 'Hauptgericht', count: counts.hauptgericht },
    { id: 'snack', label: 'Snack', count: counts.snack },
    { id: 'favoriten', label: 'Favoriten', count: counts.favoriten },
  ];

  const timeOptions: Array<{ value: MaxTimeFilter; label: string }> = [
    { value: 'alle', label: 'Alle Zeiten' },
    { value: 10, label: 'bis 10 Min.' },
    { value: 20, label: 'bis 20 Min.' },
    { value: 30, label: 'bis 30 Min.' },
  ];

  return (
    <div className="space-y-5 pb-28">
      {/* Warm Header */}
      <header className="rounded-3xl bg-sage-600 px-5 py-6 text-white shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sage-100 text-sm font-semibold">
              <Sparkles className="h-4 w-4" />
              <span>Frische Alltagsküche</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">Frisch & Stark</h1>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Einstellungen, Schriftgröße und Hilfe öffnen"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white hover:bg-white/25"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1.5 text-base text-sage-50 leading-relaxed">
          50 einfache, protein- und ballaststoffreiche Rezepte – für langanhaltende Sättigung und
          Wohlbefinden.
        </p>

        {/* Search Input */}
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-500" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rezept oder Zutat suchen…"
            aria-label="Rezept oder Zutat suchen"
            className="min-h-[50px] w-full rounded-2xl bg-white pl-12 pr-12 text-base text-ink-900 placeholder:text-ink-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Suche leeren"
              className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-ink-500 hover:bg-cream-200"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </header>

      {/* Daily Meal Plan Idea */}
      <DailySuggestionCard
        recipes={recipes}
        goals={goals}
        onSelectRecipe={onSelectRecipe}
        onAddPlanToShopping={onAddPlanToShopping}
      />

      {/* Category Filter Pills */}
      <section aria-label="Kategorien" className="space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categoryButtons.map((btn) => {
            const active = categoryFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setCategoryFilter(btn.id)}
                className={`flex min-h-[48px] shrink-0 items-center gap-2 rounded-2xl border px-4 py-2 text-base font-semibold transition-colors ${
                  active
                    ? 'border-sage-600 bg-sage-600 text-white shadow-sm'
                    : 'border-cream-300 bg-white text-ink-900 hover:bg-sage-50'
                }`}
              >
                {btn.id === 'favoriten' && (
                  <Heart
                    className={`h-4 w-4 ${active ? 'fill-white text-white' : 'text-terracotta-500'}`}
                  />
                )}
                <span>{btn.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-sm ${
                    active ? 'bg-sage-700 text-white' : 'bg-cream-200 text-ink-700'
                  }`}
                >
                  {btn.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Time & Sort Controls */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-cream-300 bg-white p-3.5 shadow-soft sm:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-700">
              <Clock className="h-4 w-4 text-sage-600" />
              <span>Zubereitungszeit</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {timeOptions.map((opt) => {
                const active = maxTime === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => setMaxTime(opt.value)}
                    className={`min-h-[44px] rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-sage-100 text-sage-800 ring-1 ring-sage-500'
                        : 'bg-cream-100 text-ink-700 hover:bg-cream-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <label
              htmlFor="sort-select"
              className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-700"
            >
              <ArrowUpDown className="h-4 w-4 text-sage-600" />
              <span>Sortierung</span>
            </label>
            <div className="relative">
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="custom-select h-12 w-full rounded-xl border border-cream-300 bg-cream-50 pl-3.5 pr-10 text-base font-medium text-ink-900 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
              >
                <option value="protein">Meistes Protein / Portion</option>
                <option value="fiber">Meiste Ballaststoffe / Portion</option>
                <option value="time">Kürzeste Zubereitungszeit</option>
                <option value="calories">Wenigste Kalorien / Portion</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-700" />
            </div>
          </div>
        </div>
      </section>

      {/* Result Count */}
      <div className="flex items-center justify-between px-1">
        <p className="text-base font-semibold text-ink-700">
          {filteredRecipes.length === 1
            ? '1 passendes Rezept'
            : `${filteredRecipes.length} passende Rezepte`}
        </p>
        {(categoryFilter !== 'alle' || maxTime !== 'alle' || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('alle');
              setMaxTime('alle');
              setSearchQuery('');
            }}
            className="min-h-[40px] rounded-xl px-3 text-sm font-semibold text-sage-700 underline underline-offset-4 hover:bg-sage-50"
          >
            Filter zurücksetzen
          </button>
        )}
      </div>

      {/* Recipe List */}
      {filteredRecipes.length === 0 ? (
        <div className="rounded-3xl border border-cream-300 bg-white px-6 py-10 text-center shadow-soft">
          <p className="text-lg font-bold text-ink-900">Keine Rezepte gefunden</p>
          <p className="mt-2 text-base text-ink-700">
            {categoryFilter === 'favoriten'
              ? 'Tippe auf das Herz bei einem Rezept, um es als Favorit zu speichern.'
              : 'Probiere eine andere Suchanfrage oder setze die Filter zurück.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filteredRecipes.map((recipe) => {
            const isFav = favorites.includes(recipe.id);
            return (
              <article
                key={recipe.id}
                className="group overflow-hidden rounded-3xl border border-cream-300 bg-white shadow-soft transition-shadow hover:shadow-card"
              >
                <RecipeCardVisual
                  recipe={recipe}
                  compact
                  topRightSlot={
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(recipe.id);
                      }}
                      aria-label={
                        isFav
                          ? `${recipe.title} aus Favoriten entfernen`
                          : `${recipe.title} als Favorit speichern`
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform active:scale-95"
                    >
                      <Heart
                        className={`h-5 w-5 ${
                          isFav ? 'fill-terracotta-500 text-terracotta-500' : 'text-ink-500'
                        }`}
                      />
                    </button>
                  }
                />

                <button
                  type="button"
                  onClick={() => onSelectRecipe(recipe)}
                  className="block w-full p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
                >
                  <h2 className="text-lg font-bold leading-snug text-ink-900 group-hover:text-sage-700">
                    {recipe.title}
                  </h2>
                  <p className="mt-1 text-base text-ink-700 line-clamp-2">{recipe.subtitle}</p>

                  {/* Nutrition Badges */}
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-sage-50 px-2.5 py-2 text-center">
                      <div className="text-base font-bold text-sage-800">
                        {recipe.nutrition.protein} g
                      </div>
                      <div className="text-xs font-medium text-sage-700">Protein</div>
                    </div>
                    <div className="rounded-xl bg-ochre-50 px-2.5 py-2 text-center">
                      <div className="text-base font-bold text-ochre-600">
                        {recipe.nutrition.fiber} g
                      </div>
                      <div className="text-xs font-medium text-ochre-600">Ballaststoffe</div>
                    </div>
                    <div className="rounded-xl bg-cream-100 px-2.5 py-2 text-center">
                      <div className="text-base font-bold text-ink-900">
                        {recipe.nutrition.calories}
                      </div>
                      <div className="text-xs font-medium text-ink-700">kcal</div>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
