import { SupermarketCategory } from '../types/recipe';

export interface StandardProduct {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: SupermarketCategory;
}

export const STANDARD_PRODUCTS: StandardProduct[] = [
  // Obst & Gemüse (8)
  { id: 'std-aepfel', name: 'Äpfel', amount: 4, unit: 'Stück', category: 'obst_gemuese' },
  { id: 'std-bananen', name: 'Bananen', amount: 4, unit: 'Stück', category: 'obst_gemuese' },
  { id: 'std-gurke', name: 'Salatgurke', amount: 1, unit: 'Stück', category: 'obst_gemuese' },
  { id: 'std-tomaten', name: 'Kirschtomaten', amount: 250, unit: 'g', category: 'obst_gemuese' },
  { id: 'std-paprika', name: 'Paprika', amount: 2, unit: 'Stück', category: 'obst_gemuese' },
  { id: 'std-moehren', name: 'Möhren', amount: 500, unit: 'g', category: 'obst_gemuese' },
  { id: 'std-beeren', name: 'Beeren (frisch/TK)', amount: 250, unit: 'g', category: 'obst_gemuese' },
  { id: 'std-zitronen', name: 'Zitronen', amount: 2, unit: 'Stück', category: 'obst_gemuese' },

  // Kühlregal & Milchprodukte (8)
  { id: 'std-skyr', name: 'Skyr natur', amount: 500, unit: 'g', category: 'kuehlregal' },
  { id: 'std-magerquark', name: 'Magerquark', amount: 500, unit: 'g', category: 'kuehlregal' },
  { id: 'std-huettenkaese', name: 'Hüttenkäse', amount: 200, unit: 'g', category: 'kuehlregal' },
  { id: 'std-joghurt', name: 'Griechischer Joghurt', amount: 400, unit: 'g', category: 'kuehlregal' },
  { id: 'std-milch', name: 'Milch (1,5 %)', amount: 1, unit: 'l', category: 'kuehlregal' },
  { id: 'std-feta', name: 'Feta (light)', amount: 150, unit: 'g', category: 'kuehlregal' },
  { id: 'std-butter', name: 'Butter / Streichfett', amount: 1, unit: 'Packung', category: 'kuehlregal' },
  { id: 'std-kefir', name: 'Kefir (1,5 %)', amount: 500, unit: 'ml', category: 'kuehlregal' },

  // Fisch, Fleisch & Eier (4)
  { id: 'std-eier', name: 'Eier (Größe M)', amount: 10, unit: 'Stück', category: 'fleisch_fisch' },
  { id: 'std-haehnchen', name: 'Hähnchenbrustfilet', amount: 300, unit: 'g', category: 'fleisch_fisch' },
  { id: 'std-lachs', name: 'Räucherlachs', amount: 100, unit: 'g', category: 'fleisch_fisch' },
  { id: 'std-pute-aufschnitt', name: 'Putenbrust-Aufschnitt', amount: 100, unit: 'g', category: 'fleisch_fisch' },

  // Trockenvorrat, Vollkorn & Hülsenfrüchte (6)
  { id: 'std-vollkornbrot', name: 'Vollkornbrot', amount: 1, unit: 'Laib', category: 'trockenvorrat' },
  { id: 'std-knaeckebrot', name: 'Vollkornknäckebrot', amount: 1, unit: 'Packung', category: 'trockenvorrat' },
  { id: 'std-haferflocken', name: 'Haferflocken', amount: 500, unit: 'g', category: 'trockenvorrat' },
  { id: 'std-leinsamen', name: 'Leinsamen (geschrotet)', amount: 250, unit: 'g', category: 'trockenvorrat' },
  { id: 'std-linsen', name: 'Linsen (Dose/Glas)', amount: 1, unit: 'Dose', category: 'trockenvorrat' },
  { id: 'std-kichererbsen', name: 'Kichererbsen (Dose)', amount: 1, unit: 'Dose', category: 'trockenvorrat' },

  // Öle, Nüsse, Gewürze & Sonstiges (4)
  { id: 'std-olivenoel', name: 'Olivenöl', amount: 1, unit: 'Flasche', category: 'gewuerze_sonstiges' },
  { id: 'std-nuesse', name: 'Walnüsse / Mandeln', amount: 200, unit: 'g', category: 'gewuerze_sonstiges' },
  { id: 'std-kaffee', name: 'Kaffee', amount: 1, unit: 'Packung', category: 'gewuerze_sonstiges' },
  { id: 'std-wasser', name: 'Mineralwasser', amount: 1, unit: 'Kiste', category: 'gewuerze_sonstiges' },
];
