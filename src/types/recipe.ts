export type RecipeCategory = 'fruehstueck' | 'hauptgericht' | 'snack';

export type SupermarketCategory =
  | 'obst_gemuese'
  | 'kuehlregal'
  | 'fleisch_fisch'
  | 'trockenvorrat'
  | 'gewuerze_sonstiges';

export type RecipeTheme =
  | 'sage'
  | 'berry'
  | 'citrus'
  | 'ocean'
  | 'terracotta'
  | 'oat';

export type RecipeIcon =
  | 'bowl'
  | 'fish'
  | 'poultry'
  | 'egg'
  | 'leaf'
  | 'soup'
  | 'berry'
  | 'bread'
  | 'nut'
  | 'cup';

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  category: SupermarketCategory;
}

export interface NutritionPerServing {
  calories: number;
  protein: number;
  fiber: number;
  carbs: number;
  fat: number;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  category: RecipeCategory;
  prepMinutes: number;
  nutrition: NutritionPerServing;
  theme: RecipeTheme;
  icon: RecipeIcon;
  mealPrepTip?: string;
  ingredients: Ingredient[];
  steps: string[];
}

export interface DailyGoals {
  calories: number;
  protein: number;
  fiber: number;
  waterGlasses: number;
}

export interface LoggedMeal {
  id: string;
  recipeId: string | null;
  title: string;
  category: RecipeCategory;
  servings: number;
  calories: number;
  protein: number;
  fiber: number;
  loggedAt: string;
  isCustom?: boolean;
}

export type FontScale = 'normal' | 'large';

export interface AppBackupData {
  version: 1;
  exportedAt: string;
  goals: DailyGoals;
  dayLogs: Record<string, DayLog>;
  favorites: string[];
  shoppingList: ShoppingItem[];
  fontScale: FontScale;
}

export interface DayLog {
  date: string; // YYYY-MM-DD (local time)
  meals: LoggedMeal[];
  waterGlasses: number;
}

export interface ShoppingItem {
  id: string;
  name: string;
  amount: number | null;
  unit: string;
  category: SupermarketCategory;
  checked: boolean;
  custom?: boolean;
}

export type ActiveTab = 'discover' | 'daily' | 'shopping';

export type DiscoverCategoryFilter = 'alle' | RecipeCategory | 'favoriten';
export type MaxTimeFilter = 'alle' | 10 | 20 | 30;
export type SortOption = 'protein' | 'fiber' | 'time' | 'calories';

export const DEFAULT_DAILY_GOALS: DailyGoals = {
  calories: 1600,
  protein: 110,
  fiber: 35,
  waterGlasses: 8,
};

export const RECIPE_CATEGORY_LABELS: Record<RecipeCategory, string> = {
  fruehstueck: 'Frühstück',
  hauptgericht: 'Hauptgericht',
  snack: 'Snack',
};

export const SUPERMARKET_CATEGORY_LABELS: Record<SupermarketCategory, string> = {
  obst_gemuese: 'Obst & Gemüse',
  kuehlregal: 'Kühlregal & Milchprodukte',
  fleisch_fisch: 'Fisch, Fleisch & Eier',
  trockenvorrat: 'Trockenvorrat, Vollkorn & Hülsenfrüchte',
  gewuerze_sonstiges: 'Öle, Nüsse, Gewürze & Sonstiges',
};

export const SUPERMARKET_CATEGORY_ORDER: SupermarketCategory[] = [
  'obst_gemuese',
  'kuehlregal',
  'fleisch_fisch',
  'trockenvorrat',
  'gewuerze_sonstiges',
];
