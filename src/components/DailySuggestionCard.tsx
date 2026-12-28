import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ShoppingBasket,
  Sparkles,
} from 'lucide-react';
import { DailyGoals, Recipe } from '../types/recipe';
import { getTodayKey } from '../utils/dates';
import {
  formatPlanDayHeading,
  generateDailySuggestion,
  generateMultiDayPlan,
  MultiDayPlan,
  sumMultiDayTotals,
} from '../utils/mealPlan';

interface DailySuggestionCardProps {
  recipes: Recipe[];
  goals: DailyGoals;
  onSelectRecipe: (recipe: Recipe) => void;
  onAddPlanToShopping: (recipes: Recipe[], dayCount: number) => void;
}

const DAY_COUNTS: Array<1 | 4 | 7> = [1, 4, 7];

export const DailySuggestionCard: React.FC<DailySuggestionCardProps> = ({
  recipes,
  goals,
  onSelectRecipe,
  onAddPlanToShopping,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [dayCount, setDayCount] = useState<1 | 4 | 7>(1);
  const [startDateKey, setStartDateKey] = useState<string>(() => getTodayKey());
  const [plan, setPlan] = useState<MultiDayPlan>(() =>
    generateMultiDayPlan(recipes, goals, getTodayKey(), 1)
  );

  const avgDaily = useMemo(() => {
    const count = Math.max(1, plan.days.length);
    return {
      calories: Math.round(plan.totals.calories / count),
      protein: Math.round(plan.totals.protein / count),
      fiber: Math.round(plan.totals.fiber / count),
    };
  }, [plan]);

  const handleChangeDayCount = (nextCount: 1 | 4 | 7) => {
    setDayCount(nextCount);
    setPlan(generateMultiDayPlan(recipes, goals, startDateKey, nextCount));
  };

  const handleChangeStartDate = (nextDate: string) => {
    if (!nextDate) return;
    setStartDateKey(nextDate);
    setPlan(generateMultiDayPlan(recipes, goals, nextDate, dayCount));
  };

  const handleRerollAll = () => {
    const prevIds = plan.days.flatMap((d) => [
      d.breakfast.id,
      d.lunch.id,
      d.dinner.id,
      d.snack.id,
    ]);
    setPlan(generateMultiDayPlan(recipes, goals, startDateKey, dayCount, prevIds));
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
    setPlan({
      startDateKey: plan.startDateKey,
      days: nextDays,
      totals: sumMultiDayTotals(nextDays),
    });
  };

  const handleAddWholePlanToShopping = () => {
    const allRecipes = plan.days.flatMap((d) => [d.breakfast, d.lunch, d.dinner, d.snack]);
    onAddPlanToShopping(allRecipes, plan.days.length);
  };

  if (plan.days.length === 0) return null;

  return (
    <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex min-h-[56px] w-full items-center justify-between gap-3 bg-accent-soft/75 px-4 py-3 text-left transition-colors hover:bg-accent-soft"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-bold text-accent-text">
              {dayCount === 1 ? 'Tagesplan-Idee & Einkauf' : `${dayCount}-Tage-Planer & Einkauf`}
            </div>
            <div className="text-xs text-ink-700 tabular-nums">
              Ø {avgDaily.protein} g Protein · {avgDaily.fiber} g Ballastst. ·{' '}
              {avgDaily.calories.toLocaleString('de-DE')} kcal/Tag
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
              const slots: Array<{ label: string; recipe: Recipe }> = [
                { label: 'Frühstück', recipe: day.breakfast },
                { label: 'Mittag', recipe: day.lunch },
                { label: 'Abend', recipe: day.dinner },
                { label: 'Snack', recipe: day.snack },
              ];
              return (
                <div
                  key={`${day.dateKey}-${idx}`}
                  className="overflow-hidden rounded-2xl border border-line bg-subtle/35"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-3.5 py-2">
                    <div>
                      <span className="text-sm font-bold text-ink-900">
                        {day.dateKey ? formatPlanDayHeading(day.dateKey) : `Tag ${idx + 1}`}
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
                      <li key={`${idx}-${label}`}>
                        <button
                          type="button"
                          onClick={() => onSelectRecipe(recipe)}
                          className="flex min-h-[48px] w-full items-center justify-between gap-3 px-3.5 py-2 text-left hover:bg-accent-soft/50"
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
