export interface FoodNutritionItem {
  id: string;
  name: string;
  brand?: string;
  source: 'local' | 'openfoodfacts';
  defaultUnit: 'g' | 'ml';
  defaultAmount: number;
  caloriesPer100: number;
  proteinPer100: number;
  fiberPer100: number;
}

export const LOCAL_FOOD_DATABASE: FoodNutritionItem[] = [
  { id: 'lf-apfel', name: 'Apfel (frisch)', source: 'local', defaultUnit: 'g', defaultAmount: 150, caloriesPer100: 54, proteinPer100: 0.3, fiberPer100: 2.4 },
  { id: 'lf-banane', name: 'Banane', source: 'local', defaultUnit: 'g', defaultAmount: 120, caloriesPer100: 89, proteinPer100: 1.1, fiberPer100: 2.6 },
  { id: 'lf-birne', name: 'Birne', source: 'local', defaultUnit: 'g', defaultAmount: 150, caloriesPer100: 57, proteinPer100: 0.4, fiberPer100: 3.1 },
  { id: 'lf-himbeeren', name: 'Himbeeren', source: 'local', defaultUnit: 'g', defaultAmount: 100, caloriesPer100: 43, proteinPer100: 1.2, fiberPer100: 6.5 },
  { id: 'lf-heidelbeeren', name: 'Heidelbeeren', source: 'local', defaultUnit: 'g', defaultAmount: 100, caloriesPer100: 57, proteinPer100: 0.7, fiberPer100: 2.4 },
  { id: 'lf-skyr', name: 'Skyr natur', source: 'local', defaultUnit: 'g', defaultAmount: 150, caloriesPer100: 63, proteinPer100: 11, fiberPer100: 0 },
  { id: 'lf-magerquark', name: 'Magerquark', source: 'local', defaultUnit: 'g', defaultAmount: 150, caloriesPer100: 67, proteinPer100: 12, fiberPer100: 0 },
  { id: 'lf-huettenkaese', name: 'Hüttenkäse (körnig)', source: 'local', defaultUnit: 'g', defaultAmount: 100, caloriesPer100: 98, proteinPer100: 11.1, fiberPer100: 0 },
  { id: 'lf-joghurt-gr', name: 'Griechischer Joghurt (2 %)', source: 'local', defaultUnit: 'g', defaultAmount: 150, caloriesPer100: 73, proteinPer100: 9, fiberPer100: 0 },
  { id: 'lf-naturjoghurt', name: 'Naturjoghurt (1,5 %)', source: 'local', defaultUnit: 'g', defaultAmount: 150, caloriesPer100: 49, proteinPer100: 4.3, fiberPer100: 0 },
  { id: 'lf-kefir', name: 'Kefir (1,5 %)', source: 'local', defaultUnit: 'ml', defaultAmount: 250, caloriesPer100: 46, proteinPer100: 3.3, fiberPer100: 0 },
  { id: 'lf-milch', name: 'Milch (1,5 % Fett)', source: 'local', defaultUnit: 'ml', defaultAmount: 200, caloriesPer100: 47, proteinPer100: 3.4, fiberPer100: 0 },
  { id: 'lf-ei', name: 'Hühnerei (gekocht)', source: 'local', defaultUnit: 'g', defaultAmount: 55, caloriesPer100: 155, proteinPer100: 12.6, fiberPer100: 0 },
  { id: 'lf-harzer', name: 'Harzer Käse', source: 'local', defaultUnit: 'g', defaultAmount: 50, caloriesPer100: 127, proteinPer100: 30, fiberPer100: 0 },
  { id: 'lf-feta', name: 'Feta (light)', source: 'local', defaultUnit: 'g', defaultAmount: 50, caloriesPer100: 170, proteinPer100: 18, fiberPer100: 0 },
  { id: 'lf-vollkornbrot', name: 'Roggenvollkornbrot', source: 'local', defaultUnit: 'g', defaultAmount: 60, caloriesPer100: 215, proteinPer100: 6.5, fiberPer100: 7.5 },
  { id: 'lf-knaeckebrot', name: 'Vollkornknäckebrot', source: 'local', defaultUnit: 'g', defaultAmount: 30, caloriesPer100: 334, proteinPer100: 10.5, fiberPer100: 14 },
  { id: 'lf-haferflocken', name: 'Haferflocken', source: 'local', defaultUnit: 'g', defaultAmount: 40, caloriesPer100: 372, proteinPer100: 13.5, fiberPer100: 10 },
  { id: 'lf-haferkleie', name: 'Haferkleie', source: 'local', defaultUnit: 'g', defaultAmount: 20, caloriesPer100: 345, proteinPer100: 15, fiberPer100: 16 },
  { id: 'lf-leinsamen', name: 'Leinsamen (geschrotet)', source: 'local', defaultUnit: 'g', defaultAmount: 15, caloriesPer100: 450, proteinPer100: 20, fiberPer100: 27 },
  { id: 'lf-mandeln', name: 'Mandeln', source: 'local', defaultUnit: 'g', defaultAmount: 20, caloriesPer100: 579, proteinPer100: 21, fiberPer100: 12.5 },
  { id: 'lf-walnuesse', name: 'Walnüsse', source: 'local', defaultUnit: 'g', defaultAmount: 20, caloriesPer100: 654, proteinPer100: 15, fiberPer100: 6.7 },
  { id: 'lf-lachs', name: 'Räucherlachs', source: 'local', defaultUnit: 'g', defaultAmount: 60, caloriesPer100: 185, proteinPer100: 22, fiberPer100: 0 },
  { id: 'lf-pute', name: 'Putenbrust-Aufschnitt', source: 'local', defaultUnit: 'g', defaultAmount: 50, caloriesPer100: 105, proteinPer100: 21, fiberPer100: 0 },
  { id: 'lf-avocado', name: 'Avocado', source: 'local', defaultUnit: 'g', defaultAmount: 50, caloriesPer100: 160, proteinPer100: 2, fiberPer100: 6.7 },
  { id: 'lf-gurke', name: 'Salatgurke', source: 'local', defaultUnit: 'g', defaultAmount: 100, caloriesPer100: 15, proteinPer100: 0.7, fiberPer100: 0.5 },
  { id: 'lf-moehren', name: 'Möhren (roh)', source: 'local', defaultUnit: 'g', defaultAmount: 100, caloriesPer100: 36, proteinPer100: 0.9, fiberPer100: 3.1 },
  { id: 'lf-paprika', name: 'Paprika (rot)', source: 'local', defaultUnit: 'g', defaultAmount: 100, caloriesPer100: 31, proteinPer100: 1, fiberPer100: 2.1 },
];
