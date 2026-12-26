import { DailyGoals, Recipe } from '../types/recipe';

export interface SuggestedDayPlan {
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

function pickRandom<T>(items: T[], excludeId?: string): T {
  const pool = excludeId ? items.filter((item) => (item as { id?: string }).id !== excludeId) : items;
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
  previousIds: string[] = []
): SuggestedDayPlan | null {
  const breakfasts = recipes.filter((r) => r.category === 'fruehstueck');
  const mains = recipes.filter((r) => r.category === 'hauptgericht');
  const snacks = recipes.filter((r) => r.category === 'snack');

  if (breakfasts.length === 0 || mains.length < 2 || snacks.length === 0) {
    return null;
  }

  let bestPlan: SuggestedDayPlan | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  // Sample 80 random combinations and pick the closest match to goals while encouraging variety
  for (let i = 0; i < 80; i += 1) {
    const breakfast = pickRandom(breakfasts);
    const lunch = pickRandom(mains);
    const dinner = pickRandom(mains, lunch.id);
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
    const varietyPenalty = repeatCount * 0.25;

    const score = calDiff * 1.3 + proteinPenalty + fiberPenalty + varietyPenalty;

    if (score < bestScore) {
      bestScore = score;
      bestPlan = {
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
