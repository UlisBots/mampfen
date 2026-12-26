import { useCallback } from 'react';
import {
  AppBackupData,
  DailyGoals,
  DayLog,
  DEFAULT_DAILY_GOALS,
  FontScale,
  Recipe,
  RecipeCategory,
  ShoppingItem,
  SupermarketCategory,
} from '../types/recipe';
import { getTodayKey } from '../utils/dates';
import { mergeIngredientsIntoShoppingList } from '../utils/quantities';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEYS = {
  goals: 'frisch-und-stark:goals:v1',
  dayLogs: 'frisch-und-stark:day-logs:v1',
  favorites: 'frisch-und-stark:favorites:v1',
  shoppingList: 'frisch-und-stark:shopping-list:v1',
  fontScale: 'frisch-und-stark:font-scale:v1',
};

export function useAppState() {
  const [goals, setGoals] = useLocalStorage<DailyGoals>(STORAGE_KEYS.goals, DEFAULT_DAILY_GOALS);
  const [dayLogs, setDayLogs] = useLocalStorage<Record<string, DayLog>>(STORAGE_KEYS.dayLogs, {});
  const [favorites, setFavorites] = useLocalStorage<string[]>(STORAGE_KEYS.favorites, []);
  const [shoppingList, setShoppingList] = useLocalStorage<ShoppingItem[]>(
    STORAGE_KEYS.shoppingList,
    []
  );
  const [fontScale, setFontScale] = useLocalStorage<FontScale>(STORAGE_KEYS.fontScale, 'normal');

  const getDayLog = useCallback(
    (dateKey: string): DayLog => {
      return (
        dayLogs[dateKey] ?? {
          date: dateKey,
          meals: [],
          waterGlasses: 0,
        }
      );
    },
    [dayLogs]
  );

  const logRecipeMeal = useCallback(
    (recipe: Recipe, servings: number, dateKey: string = getTodayKey()) => {
      setDayLogs((prev) => {
        const existing = prev[dateKey] ?? {
          date: dateKey,
          meals: [],
          waterGlasses: 0,
        };
        const newMeal = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          recipeId: recipe.id,
          title: recipe.title,
          category: recipe.category,
          servings,
          calories: Math.round(recipe.nutrition.calories * servings),
          protein: Math.round(recipe.nutrition.protein * servings),
          fiber: Math.round(recipe.nutrition.fiber * servings),
          loggedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          [dateKey]: {
            ...existing,
            meals: [newMeal, ...existing.meals],
          },
        };
      });
    },
    [setDayLogs]
  );

  const logCustomMeal = useCallback(
    (
      entry: {
        title: string;
        category: RecipeCategory;
        calories: number;
        protein: number;
        fiber: number;
      },
      dateKey: string = getTodayKey()
    ) => {
      const trimmed = entry.title.trim();
      if (!trimmed) return;
      setDayLogs((prev) => {
        const existing = prev[dateKey] ?? {
          date: dateKey,
          meals: [],
          waterGlasses: 0,
        };
        const newMeal = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          recipeId: null,
          title: trimmed,
          category: entry.category,
          servings: 1,
          calories: Math.max(0, Math.round(entry.calories)),
          protein: Math.max(0, Math.round(entry.protein)),
          fiber: Math.max(0, Math.round(entry.fiber)),
          loggedAt: new Date().toISOString(),
          isCustom: true,
        };
        return {
          ...prev,
          [dateKey]: {
            ...existing,
            meals: [newMeal, ...existing.meals],
          },
        };
      });
    },
    [setDayLogs]
  );

  const removeLoggedMeal = useCallback(
    (dateKey: string, mealId: string) => {
      setDayLogs((prev) => {
        const existing = prev[dateKey];
        if (!existing) return prev;
        return {
          ...prev,
          [dateKey]: {
            ...existing,
            meals: existing.meals.filter((meal) => meal.id !== mealId),
          },
        };
      });
    },
    [setDayLogs]
  );

  const setWaterGlasses = useCallback(
    (dateKey: string, count: number) => {
      const clamped = Math.max(0, Math.min(20, count));
      setDayLogs((prev) => {
        const existing = prev[dateKey] ?? {
          date: dateKey,
          meals: [],
          waterGlasses: 0,
        };
        return {
          ...prev,
          [dateKey]: {
            ...existing,
            waterGlasses: clamped,
          },
        };
      });
    },
    [setDayLogs]
  );

  const toggleFavorite = useCallback(
    (recipeId: string) => {
      setFavorites((prev) =>
        prev.includes(recipeId) ? prev.filter((id) => id !== recipeId) : [...prev, recipeId]
      );
    },
    [setFavorites]
  );

  const addRecipeToShoppingList = useCallback(
    (recipe: Recipe, servings: number) => {
      const merged = mergeIngredientsIntoShoppingList(shoppingList, recipe.ingredients, servings);
      setShoppingList(merged.nextList);
      return { addedCount: merged.addedCount, updatedCount: merged.updatedCount };
    },
    [shoppingList, setShoppingList]
  );

  const addRecipesToShoppingList = useCallback(
    (recipesToAdd: Recipe[], servings: number = 1) => {
      let working = shoppingList;
      let totalAdded = 0;
      let totalUpdated = 0;
      for (const recipe of recipesToAdd) {
        const merged = mergeIngredientsIntoShoppingList(working, recipe.ingredients, servings);
        working = merged.nextList;
        totalAdded += merged.addedCount;
        totalUpdated += merged.updatedCount;
      }
      setShoppingList(working);
      return { addedCount: totalAdded, updatedCount: totalUpdated };
    },
    [shoppingList, setShoppingList]
  );

  const exportBackup = useCallback((): AppBackupData => {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      goals,
      dayLogs,
      favorites,
      shoppingList,
      fontScale,
    };
  }, [goals, dayLogs, favorites, shoppingList, fontScale]);

  const importBackup = useCallback(
    (raw: unknown): boolean => {
      if (!raw || typeof raw !== 'object') return false;
      const data = raw as Partial<AppBackupData>;
      if (data.version !== 1) return false;
      if (data.goals && typeof data.goals.calories === 'number') {
        setGoals(data.goals);
      }
      if (data.dayLogs && typeof data.dayLogs === 'object') {
        setDayLogs(data.dayLogs);
      }
      if (Array.isArray(data.favorites)) {
        setFavorites(data.favorites);
      }
      if (Array.isArray(data.shoppingList)) {
        setShoppingList(data.shoppingList);
      }
      if (data.fontScale === 'normal' || data.fontScale === 'large') {
        setFontScale(data.fontScale);
      }
      return true;
    },
    [setGoals, setDayLogs, setFavorites, setShoppingList, setFontScale]
  );

  const addCustomShoppingItem = useCallback(
    (name: string, category: SupermarketCategory, amountText?: string) => {
      const trimmedName = name.trim();
      if (!trimmedName) return;
      const trimmedAmount = amountText?.trim() ?? '';
      setShoppingList((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: trimmedName,
          amount: null,
          unit: trimmedAmount,
          category,
          checked: false,
          custom: true,
        },
      ]);
    },
    [setShoppingList]
  );

  const toggleShoppingItem = useCallback(
    (itemId: string) => {
      setShoppingList((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, checked: !item.checked } : item))
      );
    },
    [setShoppingList]
  );

  const removeShoppingItem = useCallback(
    (itemId: string) => {
      setShoppingList((prev) => prev.filter((item) => item.id !== itemId));
    },
    [setShoppingList]
  );

  const clearCheckedShoppingItems = useCallback(() => {
    setShoppingList((prev) => prev.filter((item) => !item.checked));
  }, [setShoppingList]);

  const updateGoals = useCallback(
    (nextGoals: DailyGoals) => {
      setGoals({
        calories: Math.max(800, Math.min(4000, Math.round(nextGoals.calories))),
        protein: Math.max(30, Math.min(250, Math.round(nextGoals.protein))),
        fiber: Math.max(10, Math.min(80, Math.round(nextGoals.fiber))),
        waterGlasses: Math.max(4, Math.min(16, Math.round(nextGoals.waterGlasses))),
      });
    },
    [setGoals]
  );

  return {
    goals,
    updateGoals,
    dayLogs,
    getDayLog,
    logRecipeMeal,
    logCustomMeal,
    removeLoggedMeal,
    setWaterGlasses,
    favorites,
    toggleFavorite,
    shoppingList,
    addRecipeToShoppingList,
    addRecipesToShoppingList,
    addCustomShoppingItem,
    toggleShoppingItem,
    removeShoppingItem,
    clearCheckedShoppingItems,
    fontScale,
    setFontScale,
    exportBackup,
    importBackup,
  };
}
