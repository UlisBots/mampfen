import { DailyGoals, Recipe, StoredMealPlan } from '../types/recipe';
import { parseDateKey, toDateKey } from './dates';

export interface SuggestedDayPlan {
  dateKey?: string;
  breakfast: Recipe;
  lunch: Recipe;
  dinner: Recipe;
  snack: Recipe;
  totals: {
    calories: number;
    protein: number;
    fiber: number;
  };
}

export interface MultiDayPlan {
  startDateKey: string;
  days: SuggestedDayPlan[];
  totals: {
    calories: number;
    protein: number;
    fiber: number;
  };
}

function pickRandom<T>(items: T[], excludeIds: string[] = []): T {
  const pool =
    excludeIds.length > 0
      ? items.filter((item) => !excludeIds.includes((item as { id: string }).id))
      : items;
  const list = pool.length > 0 ? pool : items;
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Generates a balanced 1-day meal suggestion (Frühstück + Mittagessen + Abendessen + Snack)
 * aiming close to the user's personal calorie, protein, and fiber targets.
 */
export function generateDailySuggestion(
  recipes: Recipe[],
  goals: DailyGoals,
  previousIds: string[] = [],
  dateKey?: string
): SuggestedDayPlan | null {
  const breakfasts = recipes.filter((r) => r.category === 'fruehstueck');
  const mains = recipes.filter((r) => r.category === 'hauptgericht');
  const snacks = recipes.filter((r) => r.category === 'snack');

  if (breakfasts.length === 0 || mains.length < 2 || snacks.length === 0) {
    return null;
  }

  let bestPlan: SuggestedDayPlan | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let i = 0; i < 80; i += 1) {
    const breakfast = pickRandom(breakfasts);
    const lunch = pickRandom(mains);
    const dinner = pickRandom(mains, [lunch.id]);
    const snack = pickRandom(snacks);

    const calories =
      breakfast.nutrition.calories +
      lunch.nutrition.calories +
      dinner.nutrition.calories +
      snack.nutrition.calories;
    const protein =
      breakfast.nutrition.protein +
      lunch.nutrition.protein +
      dinner.nutrition.protein +
      snack.nutrition.protein;
    const fiber =
      breakfast.nutrition.fiber +
      lunch.nutrition.fiber +
      dinner.nutrition.fiber +
      snack.nutrition.fiber;

    const calDiff = Math.abs(calories - goals.calories) / Math.max(1, goals.calories);
    const proteinPenalty =
      protein < goals.protein
        ? ((goals.protein - protein) / Math.max(1, goals.protein)) * 1.8
        : ((protein - goals.protein) / Math.max(1, goals.protein)) * 0.4;
    const fiberPenalty =
      fiber < goals.fiber
        ? ((goals.fiber - fiber) / Math.max(1, goals.fiber)) * 1.4
        : ((fiber - goals.fiber) / Math.max(1, goals.fiber)) * 0.25;

    const selectedIds = [breakfast.id, lunch.id, dinner.id, snack.id];
    const repeatCount = selectedIds.filter((id) => previousIds.includes(id)).length;
    const varietyPenalty = repeatCount * 0.4;

    const score = calDiff * 1.3 + proteinPenalty + fiberPenalty + varietyPenalty;

    if (score < bestScore) {
      bestScore = score;
      bestPlan = {
        dateKey,
        breakfast,
        lunch,
        dinner,
        snack,
        totals: { calories, protein, fiber },
      };
    }
  }

  return bestPlan;
}

export function generateMultiDayPlan(
  recipes: Recipe[],
  goals: DailyGoals,
  startDateKey: string,
  dayCount: 1 | 4 | 7,
  avoidIds: string[] = []
): MultiDayPlan {
  const startDate = parseDateKey(startDateKey);
  const days: SuggestedDayPlan[] = [];
  const usedRecently: string[] = [...avoidIds];

  for (let i = 0; i < dayCount; i += 1) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const dateKey = toDateKey(d);
    const day = generateDailySuggestion(recipes, goals, usedRecently.slice(-8), dateKey);
    if (day) {
      days.push(day);
      usedRecently.push(day.breakfast.id, day.lunch.id, day.dinner.id, day.snack.id);
    }
  }

  const totals = days.reduce(
    (acc, d) => ({
      calories: acc.calories + d.totals.calories,
      protein: acc.protein + d.totals.protein,
      fiber: acc.fiber + d.totals.fiber,
    }),
    { calories: 0, protein: 0, fiber: 0 }
  );

  return { startDateKey, days, totals };
}

export function sumMultiDayTotals(days: SuggestedDayPlan[]) {
  return days.reduce(
    (acc, d) => ({
      calories: acc.calories + d.totals.calories,
      protein: acc.protein + d.totals.protein,
      fiber: acc.fiber + d.totals.fiber,
    }),
    { calories: 0, protein: 0, fiber: 0 }
  );
}

export function serializeMultiDayPlan(
  plan: MultiDayPlan,
  dayCount: 1 | 4 | 7
): StoredMealPlan {
  return {
    dayCount,
    startDateKey: plan.startDateKey,
    days: plan.days.map((d) => ({
      dateKey: d.dateKey ?? plan.startDateKey,
      breakfastId: d.breakfast.id,
      lunchId: d.lunch.id,
      dinnerId: d.dinner.id,
      snackId: d.snack.id,
    })),
  };
}

export function hydrateMultiDayPlan(
  stored: StoredMealPlan | null,
  recipes: Recipe[]
): { plan: MultiDayPlan; dayCount: 1 | 4 | 7 } | null {
  if (!stored || !Array.isArray(stored.days) || stored.days.length === 0) return null;
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const days: SuggestedDayPlan[] = [];

  for (const d of stored.days) {
    const breakfast = byId.get(d.breakfastId);
    const lunch = byId.get(d.lunchId);
    const dinner = byId.get(d.dinnerId);
    const snack = byId.get(d.snackId);
    if (!breakfast || !lunch || !dinner || !snack) return null;
    days.push({
      dateKey: d.dateKey,
      breakfast,
      lunch,
      dinner,
      snack,
      totals: {
        calories:
          breakfast.nutrition.calories +
          lunch.nutrition.calories +
          dinner.nutrition.calories +
          snack.nutrition.calories,
        protein:
          breakfast.nutrition.protein +
          lunch.nutrition.protein +
          dinner.nutrition.protein +
          snack.nutrition.protein,
        fiber:
          breakfast.nutrition.fiber +
          lunch.nutrition.fiber +
          dinner.nutrition.fiber +
          snack.nutrition.fiber,
      },
    });
  }

  return {
    dayCount: stored.dayCount,
    plan: {
      startDateKey: stored.startDateKey,
      days,
      totals: sumMultiDayTotals(days),
    },
  };
}

export function formatPlanDayHeading(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });
}
