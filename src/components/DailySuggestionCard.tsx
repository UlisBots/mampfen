import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Plus,
  RefreshCw,
  ShoppingBasket,
  Sparkles,
} from 'lucide-react';
import { DailyGoals, Recipe, StoredMealPlan } from '../types/recipe';
import { getTodayKey } from '../utils/dates';
import {
  formatPlanDayHeading,
  generateDailySuggestion,
  generateMultiDayPlan,
  hydrateMultiDayPlan,
  MultiDayPlan,
  serializeMultiDayPlan,
  sumMultiDayTotals,
} from '../utils/mealPlan';

interface DailySuggestionCardProps {
  recipes: Recipe[];
  goals: DailyGoals;
  storedPlan: StoredMealPlan | null;
  onSavePlan: (plan: StoredMealPlan) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onLogPlannedRecipe: (recipe: Recipe, dateKey: string) => void;
  onAddPlanToShopping: (recipes: Recipe[], dayCount: number) => void;
}

const DAY_COUNTS: Array<1 | 4 | 7> = [1, 4, 7];

export const DailySuggestionCard: React.FC<DailySuggestionCardProps> = ({
  recipes,
  goals,
  storedPlan,
  onSavePlan,
  onSelectRecipe,
  onLogPlannedRecipe,
  onAddPlanToShopping,
}) => {
  const [expanded, setExpanded] = useState(false);

  const hydrated = useMemo(
    () => hydrateMultiDayPlan(storedPlan, recipes),
    [storedPlan, recipes]
  );

  const [fallbackPlan] = useState<MultiDayPlan>(() =>
    generateMultiDayPlan(recipes, goals, getTodayKey(), 1)
  );

  // Persist initial generated plan once if none exists yet
  useEffect(() => {
    if (!hydrated && fallbackPlan.days.length > 0) {
      onSavePlan(serializeMultiDayPlan(fallbackPlan, 1));
    }
  }, [hydrated, fallbackPlan, onSavePlan]);

  const plan = hydrated?.plan ?? fallbackPlan;
  const dayCount: 1 | 4 | 7 = hydrated?.dayCount ?? 1;
  const startDateKey = plan.startDateKey;

  const avgDaily = useMemo(() => {
    const count = Math.max(1, plan.days.length);
    return {
      calories: Math.round(plan.totals.calories / count),
      protein: Math.round(plan.totals.protein / count),
      fiber: Math.round(plan.totals.fiber / count),
    };
  }, [plan]);

  const handleChangeDayCount = (nextCount: 1 | 4 | 7) => {
    const next = generateMultiDayPlan(recipes, goals, startDateKey, nextCount);
    onSavePlan(serializeMultiDayPlan(next, nextCount));
  };

  const handleChangeStartDate = (nextDate: string) => {
    if (!nextDate) return;
    const next = generateMultiDayPlan(recipes, goals, nextDate, dayCount);
    onSavePlan(serializeMultiDayPlan(next, dayCount));
  };

  const handleRerollAll = () => {
    const prevIds = plan.days.flatMap((d) => [
      d.breakfast.id,
      d.lunch.id,
      d.dinner.id,
      d.snack.id,
    ]);
    const next = generateMultiDayPlan(recipes, goals, startDateKey, dayCount, prevIds);
    onSavePlan(serializeMultiDayPlan(next, dayCount));
  };

  const handleRerollDay = (dayIndex: number) => {
    const targetDay = plan.days[dayIndex];
    if (!targetDay) return;
    const avoidIds = [
      targetDay.breakfast.id,
      targetDay.lunch.id,
      targetDay.dinner.id,
      targetDay.snack.id,
    ];
    const replacement = generateDailySuggestion(recipes, goals, avoidIds, targetDay.dateKey);
    if (!replacement) return;
    const nextDays = plan.days.map((d, idx) => (idx === dayIndex ? replacement : d));
    const next: MultiDayPlan = {
      startDateKey: plan.startDateKey,
      days: nextDays,
      totals: sumMultiDayTotals(nextDays),
    };
    onSavePlan(serializeMultiDayPlan(next, dayCount));
  };

  const handleAddWholePlanToShopping = () => {
    const allRecipes = plan.days.flatMap((d) => [d.breakfast, d.lunch, d.dinner, d.snack]);
    onAddPlanToShopping(allRecipes, plan.days.length);
  };

  if (plan.days.length === 0) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex min-h-[50px] w-full items-center justify-between gap-3 bg-accent-soft/70 px-3.5 py-2.5 text-left transition-colors hover:bg-accent-soft"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-accent-text">
              {dayCount === 1
                ? 'Tagesplan-Idee (gespeichert)'
                : `${dayCount}-Tage-Plan (${formatPlanDayHeading(startDateKey)})`}
            </div>
            <div className="truncate text-xs text-ink-700 tabular-nums">
              Ø {avgDaily.protein}g P · {avgDaily.fiber}g B ·{' '}
              {avgDaily.calories.toLocaleString('de-DE')} kcal
            </div>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-5 w-5 shrink-0 text-accent-text" />
        ) : (
          <ChevronDown className="h-5 w-5 shrink-0 text-accent-text" />
        )}
      </button>

      {expanded && (
        <div className="space-y-4 p-4">
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-subtle/50 p-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500">
                Planungszeitraum
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {DAY_COUNTS.map((count) => {
                  const active = dayCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => handleChangeDayCount(count)}
                      className={`min-h-[42px] rounded-xl px-2 text-xs font-bold transition-colors ${
                        active
                          ? 'bg-accent text-accent-contrast shadow-sm'
                          : 'border border-line bg-surface text-ink-900 hover:bg-accent-soft'
                      }`}
                    >
                      {count === 1 ? '1 Tag' : `${count} Tage`}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>Ab Datum</span>
              </div>
              <input
                type="date"
                value={startDateKey}
                onChange={(e) => handleChangeStartDate(e.target.value)}
                aria-label="Startdatum für die Planung"
                className="min-h-[42px] w-full rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink-900 focus:border-accent focus:outline-none"
              />
            </label>
          </div>

          <div className="space-y-3">
            {plan.days.map((day, idx) => {
              const dayDateKey = day.dateKey ?? getTodayKey();
              const slots: Array<{ label: string; recipe: Recipe }> = [
                { label: 'Frühstück', recipe: day.breakfast },
                { label: 'Mittag', recipe: day.lunch },
                { label: 'Abend', recipe: day.dinner },
                { label: 'Snack', recipe: day.snack },
              ];
              return (
                <div
                  key={`${dayDateKey}-${idx}`}
                  className="overflow-hidden rounded-2xl border border-line bg-subtle/35"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-3.5 py-2">
                    <div>
                      <span className="text-sm font-bold text-ink-900">
                        {formatPlanDayHeading(dayDateKey)}
                      </span>
                      <span className="ml-2 text-xs font-semibold text-accent-text tabular-nums">
                        {day.totals.protein}g P · {day.totals.fiber}g B ·{' '}
                        {day.totals.calories.toLocaleString('de-DE')} kcal
                      </span>
                    </div>
                    {dayCount > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRerollDay(idx)}
                        aria-label={`Tag ${idx + 1} neu kombinieren`}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-line bg-subtle/60 px-2.5 text-xs font-bold text-ink-700 hover:bg-accent-soft hover:text-accent-text"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Tauschen</span>
                      </button>
                    )}
                  </div>

                  <ul className="divide-y divide-line">
                    {slots.map(({ label, recipe }) => (
                      <li key={`${idx}-${label}`} className="flex items-center gap-1 pr-2">
                        <button
                          type="button"
                          onClick={() => onSelectRecipe(recipe)}
                          className="flex min-h-[48px] min-w-0 flex-1 items-center justify-between gap-3 px-3.5 py-2 text-left hover:bg-accent-soft/50"
                        >
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-wide text-ink-500">
                              {label}
                            </div>
                            <div className="text-sm font-semibold leading-snug text-ink-900">
                              {recipe.title}
                            </div>
                          </div>
                          <div className="shrink-0 text-right text-xs font-semibold text-ink-700 tabular-nums">
                            <div className="text-accent-text">{recipe.nutrition.protein} g P</div>
                            <div>{recipe.nutrition.calories} kcal</div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onLogPlannedRecipe(recipe, dayDateKey)}
                          aria-label={`${recipe.title} als gegessen eintragen`}
                          title="Als gegessen eintragen"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-accent-text hover:bg-accent hover:text-accent-contrast"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleRerollAll}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-line bg-subtle/60 px-4 text-sm font-bold text-ink-900 hover:bg-subtle"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{dayCount === 1 ? 'Neu kombinieren' : 'Alle neu planen'}</span>
            </button>

            <button
              type="button"
              onClick={handleAddWholePlanToShopping}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-accent px-4 text-sm font-bold text-accent-contrast hover:bg-accent-hover"
            >
              <ShoppingBasket className="h-4 w-4" />
              <span>
                {dayCount === 1 ? 'Tag auf Einkaufsliste' : `Alle ${dayCount} Tage einkaufen`}
              </span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
