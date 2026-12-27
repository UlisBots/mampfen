import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import { STANDARD_PRODUCTS } from '../data/standardProducts';
import {
  ShoppingItem,
  SUPERMARKET_CATEGORY_LABELS,
  SUPERMARKET_CATEGORY_ORDER,
  SupermarketCategory,
} from '../types/recipe';
import { formatAmount } from '../utils/quantities';

interface ShoppingListViewProps {
  items: ShoppingItem[];
  onToggleItem: (itemId: string) => void;
  onRemoveItem: (itemId: string) => void;
  onClearChecked: () => void;
  onAddStandardItem: (
    name: string,
    amount: number,
    unit: string,
    category: SupermarketCategory
  ) => void;
  onAddCustomItem: (name: string, category: SupermarketCategory, amountText?: string) => void;
  onGoToDiscover: () => void;
}

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  items,
  onToggleItem,
  onRemoveItem,
  onClearChecked,
  onAddStandardItem,
  onAddCustomItem,
  onGoToDiscover,
}) => {
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState<SupermarketCategory>('obst_gemuese');
  const [showStandards, setShowStandards] = useState(false);
  const [stdCategory, setStdCategory] = useState<'alle' | SupermarketCategory>('alle');

  const openCount = useMemo(() => items.filter((i) => !i.checked).length, [items]);
  const checkedCount = items.length - openCount;

  const openNamesLower = useMemo(
    () => new Set(items.filter((i) => !i.checked).map((i) => i.name.trim().toLowerCase())),
    [items]
  );

  const visibleStandards = useMemo(
    () =>
      stdCategory === 'alle'
        ? STANDARD_PRODUCTS
        : STANDARD_PRODUCTS.filter((p) => p.category === stdCategory),
    [stdCategory]
  );

  const groupedItems = useMemo(() => {
    const groups: Record<SupermarketCategory, ShoppingItem[]> = {
      obst_gemuese: [],
      kuehlregal: [],
      fleisch_fisch: [],
      trockenvorrat: [],
      gewuerze_sonstiges: [],
    };

    for (const item of items) {
      groups[item.category].push(item);
    }

    // Sort unchecked before checked inside each category
    for (const key of SUPERMARKET_CATEGORY_ORDER) {
      groups[key].sort((a, b) => Number(a.checked) - Number(b.checked));
    }

    return groups;
  }, [items]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddCustomItem(newName, newCategory, newAmount);
    setNewName('');
    setNewAmount('');
  };

  return (
    <div className="space-y-5 pb-28">
      {/* Header */}
      <header className="rounded-3xl bg-sage-600 px-5 py-5 text-white shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-sage-100">Nach Supermarkt sortiert</p>
            <h1 className="text-2xl font-bold">Einkaufsliste</h1>
          </div>
          <div className="min-w-[64px] rounded-2xl bg-white/15 px-3.5 py-2 text-center">
            <div className="text-lg font-bold leading-tight">{openCount}</div>
            <div className="text-xs text-sage-100">offen</div>
          </div>
        </div>

        {checkedCount > 0 && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onClearChecked}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-white px-4 text-sm font-bold text-sage-800 shadow-sm hover:bg-cream-100"
            >
              <Trash2 className="h-4 w-4 text-terracotta-600" />
              <span>Abgehakte löschen ({checkedCount})</span>
            </button>
          </div>
        )}
      </header>

      {/* Collapsible 30 Standard Products Quick-Pick (2-column grid) */}
      <section className="overflow-hidden rounded-3xl border border-sage-200 bg-white shadow-soft">
        <button
          type="button"
          onClick={() => setShowStandards((prev) => !prev)}
          className="flex min-h-[56px] w-full items-center justify-between gap-3 bg-sage-50/80 px-4 py-3 text-left transition-colors hover:bg-sage-100/70"
        >
          <div>
            <div className="text-base font-bold text-sage-800">
              Schnell-Auswahl: 30 Standards
            </div>
            <div className="text-xs text-ink-700">
              Per 1-Tap direkt in deine Einkaufsliste legen
            </div>
          </div>
          {showStandards ? (
            <ChevronUp className="h-5 w-5 shrink-0 text-sage-700" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0 text-sage-700" />
          )}
        </button>

        {showStandards && (
          <div className="space-y-3 p-4">
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setStdCategory('alle')}
                className={`min-h-[38px] shrink-0 rounded-xl px-3 text-xs font-bold ${
                  stdCategory === 'alle'
                    ? 'bg-sage-600 text-white'
                    : 'bg-cream-100 text-ink-700 hover:bg-cream-200'
                }`}
              >
                Alle (30)
              </button>
              {SUPERMARKET_CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStdCategory(cat)}
                  className={`min-h-[38px] shrink-0 rounded-xl px-3 text-xs font-bold ${
                    stdCategory === cat
                      ? 'bg-sage-600 text-white'
                      : 'bg-cream-100 text-ink-700 hover:bg-cream-200'
                  }`}
                >
                  {SUPERMARKET_CATEGORY_LABELS[cat].split(',')[0].split('&')[0].trim()}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {visibleStandards.map((prod) => {
                const alreadyOnList = openNamesLower.has(prod.name.trim().toLowerCase());
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() =>
                      onAddStandardItem(prod.name, prod.amount, prod.unit, prod.category)
                    }
                    className={`flex min-h-[50px] items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left transition-colors ${
                      alreadyOnList
                        ? 'border-sage-400 bg-sage-50 text-sage-900'
                        : 'border-cream-300 bg-cream-50/70 text-ink-900 hover:border-sage-300 hover:bg-sage-50/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold">{prod.name}</div>
                      <div className="text-[11px] text-ink-500">
                        +{formatAmount(prod.amount, prod.unit)}
                      </div>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        alreadyOnList ? 'bg-sage-600 text-white' : 'bg-white text-sage-700 border border-sage-300'
                      }`}
                    >
                      {alreadyOnList ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Manual Add Form */}
      <form
        onSubmit={handleAddCustom}
        className="space-y-3 rounded-3xl border border-cream-300 bg-white p-4 shadow-soft"
      >
        <h2 className="text-base font-bold text-ink-900">Eigenen Artikel ergänzen</h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="z. B. Mineralwasser"
            aria-label="Artikelname"
            className="min-h-[48px] rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-base text-ink-900 placeholder:text-ink-500 focus:border-sage-500 focus:outline-none sm:col-span-2"
          />
          <input
            type="text"
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder="Menge (optional)"
            aria-label="Menge"
            className="min-h-[48px] rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-base text-ink-900 placeholder:text-ink-500 focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as SupermarketCategory)}
              aria-label="Supermarkt-Kategorie"
              className="custom-select h-12 w-full rounded-xl border border-cream-300 bg-cream-50 pl-3.5 pr-10 text-base font-medium text-ink-900 focus:border-sage-500 focus:outline-none"
            >
              {SUPERMARKET_CATEGORY_ORDER.map((cat) => (
                <option key={cat} value={cat}>
                  {SUPERMARKET_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-700" />
          </div>

          <button
            type="submit"
            disabled={!newName.trim()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-sage-600 px-5 text-base font-bold text-white shadow-sm hover:bg-sage-700 disabled:opacity-45"
          >
            <Plus className="h-5 w-5" />
            <span>Hinzufügen</span>
          </button>
        </div>
      </form>

      {/* Empty State or Grouped List */}
      {items.length === 0 ? (
        <div className="rounded-3xl border border-cream-300 bg-white px-6 py-10 text-center shadow-soft">
          <ShoppingBasket className="mx-auto h-10 w-10 text-sage-500" />
          <h2 className="mt-3 text-xl font-bold text-ink-900">Deine Einkaufsliste ist leer</h2>
          <p className="mt-1.5 text-base text-ink-700">
            Öffne ein Rezept und tippe auf „Auf Einkaufsliste“ – gleiche Zutaten werden automatisch
            zusammengerechnet.
          </p>
          <button
            type="button"
            onClick={onGoToDiscover}
            className="mt-5 inline-flex min-h-[50px] items-center justify-center rounded-2xl bg-sage-600 px-6 text-base font-bold text-white hover:bg-sage-700"
          >
            Zu den Rezepten
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {SUPERMARKET_CATEGORY_ORDER.map((category) => {
            const catItems = groupedItems[category];
            if (catItems.length === 0) return null;

            return (
              <section
                key={category}
                className="overflow-hidden rounded-3xl border border-cream-300 bg-white shadow-soft"
              >
                <div className="flex items-center justify-between border-b border-cream-200 bg-sage-50/70 px-5 py-3">
                  <h2 className="text-base font-bold text-sage-800">
                    {SUPERMARKET_CATEGORY_LABELS[category]}
                  </h2>
                  <span className="text-sm font-semibold text-sage-700">
                    {catItems.filter((i) => !i.checked).length} / {catItems.length}
                  </span>
                </div>

                <ul className="divide-y divide-cream-200">
                  {catItems.map((item) => {
                    const qtyText = formatAmount(item.amount, item.unit);
                    return (
                      <li key={item.id} className="flex items-center gap-2 px-3 py-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleItem(item.id)}
                          className="flex min-h-[52px] flex-1 items-center gap-3.5 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-cream-50"
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                              item.checked
                                ? 'border-sage-600 bg-sage-600 text-white'
                                : 'border-sage-400 bg-white'
                            }`}
                          >
                            {item.checked && <Check className="h-4 w-4" strokeWidth={3} />}
                          </span>

                          <div className="min-w-0 flex-1">
                            <span
                              className={`block text-base font-medium ${
                                item.checked ? 'text-ink-500 line-through' : 'text-ink-900'
                              }`}
                            >
                              {item.name}
                            </span>
                          </div>

                          {qtyText && (
                            <span
                              className={`shrink-0 rounded-lg px-2.5 py-1 text-sm font-bold ${
                                item.checked
                                  ? 'bg-cream-100 text-ink-500 line-through'
                                  : 'bg-cream-100 text-sage-800'
                              }`}
                            >
                              {qtyText}
                            </span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`${item.name} entfernen`}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-500 hover:bg-terracotta-50 hover:text-terracotta-600"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
