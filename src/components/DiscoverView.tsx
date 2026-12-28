import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  DailyGoals,
  DiscoverCategoryFilter,
  MaxTimeFilter,
  Recipe,
  SortOption,
  StoredMealPlan,
} from '../types/recipe';
import { DailySuggestionCard } from './DailySuggestionCard';
import { RecipeCardVisual } from './RecipeCardVisual';

interface DiscoverViewProps {
  recipes: Recipe[];
  goals: DailyGoals;
  favorites: string[];
  storedPlan: StoredMealPlan | null;
  onSavePlan: (plan: StoredMealPlan) => void;
  onToggleFavorite: (recipeId: string) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onLogPlannedRecipe: (recipe: Recipe, dateKey: string) => void;
  onAddPlanToShopping: (recipes: Recipe[], dayCount: number) => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  protein: 'Protein ↓',
  fiber: 'Ballastst. ↓',
  time: 'Zeit ↑',
  calories: 'kcal ↑',
};

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  recipes,
  goals,
  favorites,
  storedPlan,
  onSavePlan,
  onToggleFavorite,
  onSelectRecipe,
  onLogPlannedRecipe,
  onAddPlanToShopping,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<DiscoverCategoryFilter>(() =>
    favorites.length > 0 ? 'favoriten' : 'alle'
  );
  const [maxTime, setMaxTime] = useState<MaxTimeFilter>('alle');
  const [sortBy, setSortBy] = useState<SortOption>('protein');
  const [showFilters, setShowFilters] = useState(false);

  const counts = useMemo(() => {
    return {
      favoriten: favorites.length,
      fruehstueck: recipes.filter((r) => r.category === 'fruehstueck').length,
      hauptgericht: recipes.filter((r) => r.category === 'hauptgericht').length,
      snack: recipes.filter((r) => r.category === 'snack').length,
      alle: recipes.length,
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
    { id: 'favoriten', label: 'Favoriten', count: counts.favoriten },
    { id: 'fruehstueck', label: 'Frühstück', count: counts.fruehstueck },
    { id: 'hauptgericht', label: 'Hauptgericht', count: counts.hauptgericht },
    { id: 'snack', label: 'Snack', count: counts.snack },
    { id: 'alle', label: 'Alle', count: counts.alle },
  ];

  const timeOptions: Array<{ value: MaxTimeFilter; label: string }> = [
    { value: 'alle', label: 'Alle Zeiten' },
    { value: 10, label: 'bis 10 Min.' },
    { value: 20, label: 'bis 20 Min.' },
    { value: 30, label: 'bis 30 Min.' },
  ];

  return (
    <div className="space-y-3.5 pb-28">
      {/* Reduced Search Header */}
      <header className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-500" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rezept oder Zutat suchen…"
          aria-label="Rezept oder Zutat suchen"
          className="min-h-[48px] w-full rounded-2xl border border-line bg-surface pl-11 pr-11 text-base text-ink-900 placeholder:text-ink-500 shadow-soft focus:border-accent focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Suche leeren"
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-ink-500 hover:bg-subtle"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </header>

      {/* Category Filter Pills (Favoriten first, Alle last) */}
      <section aria-label="Kategorien" className="space-y-2.5">
        <div className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          {categoryButtons.map((btn) => {
            const active = categoryFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setCategoryFilter(btn.id)}
                className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-accent bg-accent text-accent-contrast shadow-sm'
                    : 'border-line bg-surface text-ink-900 hover:bg-subtle/70'
                }`}
              >
                {btn.id === 'favoriten' && (
                  <Heart className={`h-4 w-4 ${active ? 'fill-current' : 'text-clay'}`} />
                )}
                <span>{btn.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active ? 'bg-black/15 text-accent-contrast' : 'bg-subtle text-ink-700'
                  }`}
                >
                  {btn.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Persisted Multi-Day Meal Plan Card */}
        <DailySuggestionCard
          recipes={recipes}
          goals={goals}
          storedPlan={storedPlan}
          onSavePlan={onSavePlan}
          onSelectRecipe={onSelectRecipe}
          onLogPlannedRecipe={onLogPlannedRecipe}
          onAddPlanToShopping={onAddPlanToShopping}
        />

        {/* Compact Collapsible Filter & Sort Bar (Content First!) */}
        <div className="flex items-center justify-between gap-2 px-0.5">
          <p className="text-xs font-semibold text-ink-700">
            {filteredRecipes.length === 1
              ? '1 Rezept'
              : `${filteredRecipes.length} Rezepte`}
          </p>

          <div className="flex items-center gap-2">
            {(categoryFilter !== 'alle' || maxTime !== 'alle' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('alle');
                  setMaxTime('alle');
                  setSearchQuery('');
                }}
                className="min-h-[36px] rounded-xl px-2 text-xs font-bold text-accent-text hover:bg-accent-soft"
              >
                Alle
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                showFilters || maxTime !== 'alle'
                  ? 'border-accent bg-accent-soft text-accent-text'
                  : 'border-line bg-surface text-ink-700 hover:bg-subtle/70'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>
                {SORT_LABELS[sortBy]}
                {maxTime !== 'alle' ? ` · ≤${maxTime}m` : ''}
              </span>
              {showFilters ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-soft sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-500">
                <Clock className="h-3.5 w-3.5 text-accent-text" />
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
                      className={`min-h-[42px] rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors ${
                        active
                          ? 'bg-accent-soft text-accent-text ring-1 ring-accent'
                          : 'bg-subtle/60 text-ink-700 hover:bg-subtle'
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
                className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-500"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-accent-text" />
                <span>Sortierung</span>
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-12 w-full rounded-xl border border-line bg-subtle/50 px-3.5 text-sm font-semibold text-ink-900 focus:border-accent focus:outline-none"
              >
                <option value="protein">Meistes Protein / Portion</option>
                <option value="fiber">Meiste Ballaststoffe / Portion</option>
                <option value="time">Kürzeste Zubereitungszeit</option>
                <option value="calories">Wenigste Kalorien / Portion</option>
              </select>
            </div>
          </div>
        )}
      </section>

      {/* Recipe List (immediately visible above the fold!) */}
      {filteredRecipes.length === 0 ? (
        <div className="rounded-3xl border border-line bg-surface px-6 py-8 text-center shadow-soft">
          <p className="text-base font-bold text-ink-900">
            {categoryFilter === 'favoriten'
              ? 'Noch keine Favoriten gemerkt'
              : 'Keine Rezepte gefunden'}
          </p>
          <p className="mt-1.5 text-sm text-ink-500">
            {categoryFilter === 'favoriten'
              ? 'Tippe auf das Herz bei einem Rezept, um es hier schnell wiederzufinden.'
              : 'Probiere eine andere Suchanfrage oder wähle alle Rezepte.'}
          </p>
          {categoryFilter === 'favoriten' && (
            <button
              type="button"
              onClick={() => setCategoryFilter('alle')}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-accent px-5 text-sm font-bold text-accent-contrast hover:bg-accent-hover"
            >
              Alle {recipes.length} Rezepte ansehen
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {filteredRecipes.map((recipe) => {
            const isFav = favorites.includes(recipe.id);
            return (
              <article
                key={recipe.id}
                className="group overflow-hidden rounded-3xl border border-line bg-surface shadow-soft transition-shadow hover:shadow-card"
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
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 shadow-sm transition-transform active:scale-95"
                    >
                      <Heart
                        className={`h-5 w-5 ${
                          isFav ? 'fill-clay text-clay' : 'text-ink-500'
                        }`}
                      />
                    </button>
                  }
                />

                <button
                  type="button"
                  onClick={() => onSelectRecipe(recipe)}
                  className="block w-full p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <h2 className="text-base font-bold leading-snug text-ink-900 group-hover:text-accent-text">
                    {recipe.title}
                  </h2>
                  <p className="mt-1 text-sm text-ink-700 line-clamp-2">{recipe.subtitle}</p>

                  <div className="mt-3.5 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-accent-soft px-2 py-1.5 text-center">
                      <div className="text-sm font-bold text-accent-text tabular-nums">
                        {recipe.nutrition.protein} g
                      </div>
                      <div className="text-[11px] font-medium text-accent-text/80">Protein</div>
                    </div>
                    <div className="rounded-xl bg-warm-soft px-2 py-1.5 text-center">
                      <div className="text-sm font-bold text-warm tabular-nums">
                        {recipe.nutrition.fiber} g
                      </div>
                      <div className="text-[11px] font-medium text-warm/80">Ballastst.</div>
                    </div>
                    <div className="rounded-xl bg-subtle/70 px-2 py-1.5 text-center">
                      <div className="text-sm font-bold text-ink-900 tabular-nums">
                        {recipe.nutrition.calories}
                      </div>
                      <div className="text-[11px] font-medium text-ink-700">kcal</div>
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
