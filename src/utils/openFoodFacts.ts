import { FoodNutritionItem, LOCAL_FOOD_DATABASE } from '../data/localFoods';

interface OpenFoodFactsProduct {
  code?: string;
  product_name_de?: string;
  product_name?: string;
  brands?: string;
  nutriments?: {
    'energy-kcal_100g'?: number;
    'energy-kcal_value'?: number;
    'energy_100g'?: number;
    proteins_100g?: number;
    fiber_100g?: number;
  };
}

interface OpenFoodFactsResponse {
  products?: OpenFoodFactsProduct[];
}

export function searchLocalFoods(query: string): FoodNutritionItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return LOCAL_FOOD_DATABASE.filter((item) => item.name.toLowerCase().includes(q)).slice(0, 6);
}

export function calculateScaledNutrition(item: FoodNutritionItem, amount: number) {
  const factor = Math.max(0, amount) / 100;
  return {
    calories: Math.round(item.caloriesPer100 * factor),
    protein: Math.round(item.proteinPer100 * factor * 10) / 10,
    fiber: Math.round(item.fiberPer100 * factor * 10) / 10,
  };
}

export async function searchOpenFoodFacts(
  query: string,
  signal?: AbortSignal
): Promise<FoodNutritionItem[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    search_terms: trimmed,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '8',
    lc: 'de',
    cc: 'de',
    fields: 'code,product_name,product_name_de,brands,nutriments',
  });

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 7000);

  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort);

  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?${params.toString()}`,
      { signal: controller.signal }
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = (await response.json()) as OpenFoodFactsResponse;
    const products = data.products ?? [];

    const results: FoodNutritionItem[] = [];
    for (const p of products) {
      const name = (p.product_name_de || p.product_name || '').trim();
      if (!name) continue;
      const nut = p.nutriments ?? {};
      let kcal = nut['energy-kcal_100g'] ?? nut['energy-kcal_value'];
      if ((kcal === undefined || kcal === null) && typeof nut['energy_100g'] === 'number') {
        kcal = nut['energy_100g'] / 4.184;
      }
      if (typeof kcal !== 'number' || !Number.isFinite(kcal)) continue;

      const protein =
        typeof nut.proteins_100g === 'number' && Number.isFinite(nut.proteins_100g)
          ? nut.proteins_100g
          : 0;
      const fiber =
        typeof nut.fiber_100g === 'number' && Number.isFinite(nut.fiber_100g) ? nut.fiber_100g : 0;

      const brand = (p.brands || '').split(',')[0]?.trim();
      const lower = name.toLowerCase();
      const isLiquid =
        lower.includes('milch') ||
        lower.includes('kefir') ||
        lower.includes('drink') ||
        lower.includes('saft') ||
        lower.includes('joghurt-drink') ||
        lower.includes('wasser');

      results.push({
        id: `off-${p.code || name}`,
        name,
        brand: brand || undefined,
        source: 'openfoodfacts',
        defaultUnit: isLiquid ? 'ml' : 'g',
        defaultAmount: 100,
        caloriesPer100: Math.round(kcal),
        proteinPer100: Math.round(protein * 10) / 10,
        fiberPer100: Math.round(fiber * 10) / 10,
      });

      if (results.length >= 6) break;
    }

    return results;
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}
