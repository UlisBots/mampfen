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
    <section className="overflow-hidden rounded-3xl border border-sage-200 bg-white shadow-soft">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex min-h-[60px] w-full items-center justify-between gap-3 bg-sage-50/80 px-4 py-3.5 text-left transition-colors hover:bg-sage-100/70"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sage-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold text-sage-800">
              {dayCount === 1 ? 'Tagesplan-Idee für heute' : `${dayCount}-Tage-Planer & Einkauf`}
            </div>
            <div className="text-sm text-ink-700">
              Ø {avgDaily.protein} g Protein · {avgDaily.fiber} g Ballastst. ·{' '}
              {avgDaily.calories.toLocaleString('de-DE')} kcal/Tag
            </div>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-5 w-5 shrink-0 text-sage-700" />
        ) : (
          <ChevronDown className="h-5 w-5 shrink-0 text-sage-700" />
        )}
      </button>

      {expanded && (
        <div className="space-y-4 p-4">
          {/* Controls: 1 / 4 / 7 days & Start Date */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-sage-700">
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
                      className={`min-h-[44px] rounded-xl px-2 text-sm font-bold transition-colors ${
                        active
                          ? 'bg-sage-600 text-white shadow-sm'
                          : 'border border-cream-300 bg-white text-ink-900 hover:bg-sage-50'
                      }`}
                    >
                      {count === 1 ? '1 Tag' : `${count} Tage`}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-sage-700">
                <Calendar className="h-3.5 w-3.5" />
                <span>Ab Datum</span>
              </div>
              <input
                type="date"
                value={startDateKey}
                onChange={(e) => handleChangeStartDate(e.target.value)}
                aria-label="Startdatum für die Planung"
                className="min-h-[44px] w-full rounded-xl border border-cream-300 bg-white px-3 text-base font-semibold text-ink-900 focus:border-sage-500 focus:outline-none"
              />
            </label>
          </div>

          <p className="text-sm text-ink-700">
            Passend zu deinem Tagesziel ({goals.protein} g Protein, {goals.fiber} g Ballaststoffe,{' '}
            {goals.calories.toLocaleString('de-DE')} kcal) für 1 Person zusammengestellt:
          </p>

          {/* Planned Days */}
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
                  className="overflow-hidden rounded-2xl border border-cream-200 bg-cream-50/60"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-cream-200 bg-white px-3.5 py-2.5">
                    <div>
                      <span className="text-base font-bold text-ink-900">
                        {day.dateKey ? formatPlanDayHeading(day.dateKey) : `Tag ${idx + 1}`}
                      </span>
                      <span className="ml-2 text-xs font-semibold text-sage-700">
                        {day.totals.protein}g P · {day.totals.fiber}g B ·{' '}
                        {day.totals.calories.toLocaleString('de-DE')} kcal
                      </span>
                    </div>
                    {dayCount > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRerollDay(idx)}
                        aria-label={`Tag ${idx + 1} neu kombinieren`}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-cream-300 bg-cream-50 px-2.5 text-xs font-bold text-ink-700 hover:bg-sage-50 hover:text-sage-800"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Tauschen</span>
                      </button>
                    )}
                  </div>

                  <ul className="divide-y divide-cream-200">
                    {slots.map(({ label, recipe }) => (
                      <li key={`${idx}-${label}`}>
                        <button
                          type="button"
                          onClick={() => onSelectRecipe(recipe)}
                          className="flex min-h-[50px] w-full items-center justify-between gap-3 px-3.5 py-2 text-left hover:bg-sage-50/70"
                        >
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold uppercase tracking-wide text-sage-700">
                              {label}
                            </div>
                            <div className="text-base font-semibold leading-snug text-ink-900">
                              {recipe.title}
                            </div>
                          </div>
                          <div className="shrink-0 text-right text-xs font-semibold text-ink-700">
                            <div className="text-sage-800">{recipe.nutrition.protein} g P</div>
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

          {/* Actions */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleRerollAll}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-cream-300 bg-cream-50 px-4 text-base font-bold text-ink-900 hover:bg-cream-200"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{dayCount === 1 ? 'Neu kombinieren' : 'Alle neu planen'}</span>
            </button>

            <button
              type="button"
              onClick={handleAddWholePlanToShopping}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-sage-600 px-4 text-base font-bold text-white hover:bg-sage-700"
            >
              <ShoppingBasket className="h-4 w-4" />
              <span>
                {dayCount === 1
                  ? 'Tag auf Einkaufsliste'
                  : `Alle ${dayCount} Tage einkaufen`}
              </span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
