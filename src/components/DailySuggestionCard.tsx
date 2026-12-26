import React, { useState } from 'react';
import { ChevronDown, ChevronUp, RefreshCw, ShoppingBasket, Sparkles } from 'lucide-react';
import { DailyGoals, Recipe } from '../types/recipe';
import { generateDailySuggestion, SuggestedDayPlan } from '../utils/mealPlan';

interface DailySuggestionCardProps {
  recipes: Recipe[];
  goals: DailyGoals;
  onSelectRecipe: (recipe: Recipe) => void;
  onAddPlanToShopping: (recipes: Recipe[]) => void;
}

export const DailySuggestionCard: React.FC<DailySuggestionCardProps> = ({
  recipes,
  goals,
  onSelectRecipe,
  onAddPlanToShopping,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [plan, setPlan] = useState<SuggestedDayPlan | null>(() =>
    generateDailySuggestion(recipes, goals)
  );

  const handleReroll = () => {
    const prevIds = plan
      ? [plan.breakfast.id, plan.lunch.id, plan.dinner.id, plan.snack.id]
      : [];
    setPlan(generateDailySuggestion(recipes, goals, prevIds));
  };

  if (!plan) return null;

  const slots: Array<{ label: string; recipe: Recipe }> = [
    { label: 'Frühstück', recipe: plan.breakfast },
    { label: 'Mittagessen', recipe: plan.lunch },
    { label: 'Abendessen', recipe: plan.dinner },
    { label: 'Snack', recipe: plan.snack },
  ];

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
            <div className="text-base font-bold text-sage-800">Tagesplan-Idee für heute</div>
            <div className="text-sm text-ink-700">
              {plan.totals.protein} g Protein · {plan.totals.fiber} g Ballaststoffe ·{' '}
              {plan.totals.calories.toLocaleString('de-DE')} kcal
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
          <p className="text-sm text-ink-700">
            Passend zu deinem Tagesziel ({goals.protein} g Protein, {goals.fiber} g Ballaststoffe,{' '}
            {goals.calories.toLocaleString('de-DE')} kcal) für 1 Person zusammengestellt:
          </p>

          <ul className="divide-y divide-cream-200 rounded-2xl border border-cream-200 bg-cream-50/60">
            {slots.map(({ label, recipe }) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => onSelectRecipe(recipe)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-sage-50/70"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wide text-sage-700">
                      {label}
                    </div>
                    <div className="text-base font-bold leading-snug text-ink-900">{recipe.title}</div>
                  </div>
                  <div className="shrink-0 text-right text-xs font-semibold text-ink-700">
                    <div className="text-sage-800">{recipe.nutrition.protein} g P</div>
                    <div>{recipe.nutrition.calories} kcal</div>
                  </div>
                </button>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleReroll}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-cream-300 bg-cream-50 px-4 text-base font-bold text-ink-900 hover:bg-cream-200"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Neu kombinieren</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onAddPlanToShopping([plan.breakfast, plan.lunch, plan.dinner, plan.snack])
              }
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-sage-600 px-4 text-base font-bold text-white hover:bg-sage-700"
            >
              <ShoppingBasket className="h-4 w-4" />
              <span>Tag auf Einkaufsliste</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
