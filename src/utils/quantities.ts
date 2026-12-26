import { Ingredient, ShoppingItem } from '../types/recipe';

export function roundAmount(value: number, unit: string): number {
  const normalizedUnit = unit.trim().toLowerCase();
  if (normalizedUnit === 'g' || normalizedUnit === 'ml') {
    if (value >= 20) return Math.round(value);
    return Math.round(value * 2) / 2;
  }
  return Math.round(value * 4) / 4;
}

export function formatAmount(value: number | null, unit: string): string {
  if (value === null || Number.isNaN(value)) {
    return unit.trim();
  }
  const rounded = roundAmount(value, unit);
  const formatted = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toLocaleString('de-DE', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });

  if (!unit.trim()) return formatted;
  return `${formatted} ${unit.trim()}`;
}

function normalizeKey(name: string, unit: string): string {
  return `${name.trim().toLowerCase()}__${unit.trim().toLowerCase()}`;
}

export function mergeIngredientsIntoShoppingList(
  currentList: ShoppingItem[],
  ingredients: Ingredient[],
  servings: number
): { nextList: ShoppingItem[]; addedCount: number; updatedCount: number } {
  const nextList = currentList.map((item) => ({ ...item }));
  let addedCount = 0;
  let updatedCount = 0;

  for (const ing of ingredients) {
    const scaledAmount = roundAmount(ing.amount * servings, ing.unit);
    const key = normalizeKey(ing.name, ing.unit);

    const existingIndex = nextList.findIndex(
      (item) =>
        !item.checked &&
        item.amount !== null &&
        normalizeKey(item.name, item.unit) === key
    );

    if (existingIndex >= 0) {
      const existing = nextList[existingIndex];
      existing.amount = roundAmount((existing.amount ?? 0) + scaledAmount, existing.unit);
      updatedCount += 1;
    } else {
      nextList.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: ing.name,
        amount: scaledAmount,
        unit: ing.unit,
        category: ing.category,
        checked: false,
      });
      addedCount += 1;
    }
  }

  return { nextList, addedCount, updatedCount };
}
