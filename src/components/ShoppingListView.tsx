import React, { useMemo, useState } from 'react';
import {
  Check,
  ListChecks,
  Plus,
  ShoppingBasket,
  Trash2,
  X,
} from 'lucide-react';
import { STANDARD_PRODUCTS } from '../data/standardProducts';
import {
  ShoppingItem,
  SUPERMARKET_CATEGORY_LABELS,
  SUPERMARKET_CATEGORY_ORDER,
  SupermarketCategory,
} from '../types/recipe';
import { formatAmount } from '../utils/quantities';

type ShoppingPanel = 'none' | 'custom' | 'standards';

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
  const [activePanel, setActivePanel] = useState<ShoppingPanel>('none');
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

    for (const key of SUPERMARKET_CATEGORY_ORDER) {
      groups[key].sort((a, b) => Number(a.checked) - Number(b.checked));
    }

    return groups;
  }, [items]);

  const togglePanel = (panel: ShoppingPanel) => {
    setActivePanel((current) => (current === panel ? 'none' : panel));
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddCustomItem(newName, newCategory, newAmount);
    setNewName('');
    setNewAmount('');
  };

  return (
    <div className="space-y-3.5 pb-28">
      {/* Compact Header */}
      <header className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-ink-900">Einkaufsliste</h1>
          <p className="text-xs text-ink-500">
            {openCount === 1 ? '1 Artikel offen' : `${openCount} Artikel offen`}
          </p>
        </div>

        {checkedCount > 0 && (
          <button
            type="button"
            onClick={onClearChecked}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-line bg-subtle/60 px-3 text-xs font-bold text-ink-900 hover:bg-clay-soft hover:text-clay"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Abgehakte ({checkedCount})</span>
          </button>
        )}
      </header>

      {/* Compact 2-Button Add Bar (Progressive Disclosure -> List stays at top!) */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => togglePanel('custom')}
          aria-expanded={activePanel === 'custom'}
          className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border px-3 text-sm font-bold transition-colors ${
            activePanel === 'custom'
              ? 'border-accent bg-accent text-accent-contrast'
              : 'border-line bg-surface text-ink-900 shadow-soft hover:bg-subtle/70'
          }`}
        >
          {activePanel === 'custom' ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>Eigener Artikel</span>
        </button>

        <button
          type="button"
          onClick={() => togglePanel('standards')}
          aria-expanded={activePanel === 'standards'}
          className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border px-3 text-sm font-bold transition-colors ${
            activePanel === 'standards'
              ? 'border-accent bg-accent text-accent-contrast'
              : 'border-line bg-surface text-ink-900 shadow-soft hover:bg-subtle/70'
          }`}
        >
          {activePanel === 'standards' ? (
            <X className="h-4 w-4" />
          ) : (
            <ListChecks className="h-4 w-4 text-accent-text" />
          )}
          <span>30 Standards</span>
        </button>
      </div>

      {/* Expandable Manual Add Form */}
      {activePanel === 'custom' && (
        <form
          onSubmit={handleAddCustom}
          className="space-y-2.5 rounded-3xl border border-accent/40 bg-surface p-4 shadow-soft"
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="z. B. Mineralwasser"
              aria-label="Artikelname"
              className="min-h-[46px] rounded-xl border border-line bg-subtle/40 px-3.5 text-sm text-ink-900 placeholder:text-ink-500 focus:border-accent focus:outline-none sm:col-span-2"
            />
            <input
              type="text"
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              placeholder="Menge (optional)"
              aria-label="Menge"
              className="min-h-[46px] rounded-xl border border-line bg-subtle/40 px-3.5 text-sm text-ink-900 placeholder:text-ink-500 focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as SupermarketCategory)}
              aria-label="Supermarkt-Kategorie"
              className="h-12 flex-1 rounded-xl border border-line bg-subtle/40 px-3.5 text-sm font-medium text-ink-900 focus:border-accent focus:outline-none"
            >
              {SUPERMARKET_CATEGORY_ORDER.map((cat) => (
                <option key={cat} value={cat}>
                  {SUPERMARKET_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={!newName.trim()}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-accent px-5 text-sm font-bold text-accent-contrast hover:bg-accent-hover disabled:opacity-45"
            >
              <Plus className="h-4 w-4" />
              <span>Hinzufügen</span>
            </button>
          </div>
        </form>
      )}

      {/* Expandable 30 Standard Products Quick-Pick (2-column grid) */}
      {activePanel === 'standards' && (
        <section className="space-y-3 rounded-3xl border border-accent/40 bg-surface p-4 shadow-soft">
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setStdCategory('alle')}
              className={`min-h-[36px] shrink-0 rounded-xl px-3 text-xs font-bold ${
                stdCategory === 'alle'
                  ? 'bg-accent text-accent-contrast'
                  : 'bg-subtle text-ink-700 hover:bg-line'
              }`}
            >
              Alle (30)
            </button>
            {SUPERMARKET_CATEGORY_ORDER.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setStdCategory(cat)}
                className={`min-h-[36px] shrink-0 rounded-xl px-3 text-xs font-bold ${
                  stdCategory === cat
                    ? 'bg-accent text-accent-contrast'
                    : 'bg-subtle text-ink-700 hover:bg-line'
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
                  className={`flex min-h-[52px] items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left transition-colors ${
                    alreadyOnList
                      ? 'border-accent bg-accent-soft text-accent-text'
                      : 'border-line bg-subtle/40 text-ink-900 hover:bg-subtle'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="line-clamp-2 text-xs font-bold leading-snug">{prod.name}</div>
                    <div className="mt-0.5 text-[11px] text-ink-500">
                      +{formatAmount(prod.amount, prod.unit)}
                    </div>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      alreadyOnList
                        ? 'bg-accent text-accent-contrast'
                        : 'border border-line bg-surface text-accent-text'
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
        </section>
      )}

      {/* Content First: Actual Shopping List Immediately Visible! */}
      {items.length === 0 ? (
        <div className="rounded-3xl border border-line bg-surface px-6 py-9 text-center shadow-soft">
          <ShoppingBasket className="mx-auto h-9 w-9 text-ink-500" />
          <h2 className="mt-3 text-base font-bold text-ink-900">Deine Einkaufsliste ist leer</h2>
          <p className="mt-1 text-sm text-ink-500">
            Nutze oben „30 Standards“ / „Eigener Artikel“ oder übernimm Zutaten direkt aus einem
            Rezept bzw. Wochenplan.
          </p>
          <button
            type="button"
            onClick={onGoToDiscover}
            className="mt-4 inline-flex min-h-[46px] items-center justify-center rounded-xl bg-accent px-5 text-sm font-bold text-accent-contrast hover:bg-accent-hover"
          >
            Zu den Rezepten
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {SUPERMARKET_CATEGORY_ORDER.map((category) => {
            const catItems = groupedItems[category];
            if (catItems.length === 0) return null;

            return (
              <section
                key={category}
                className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft"
              >
                <div className="flex items-center justify-between border-b border-line bg-subtle/60 px-4 py-2.5">
                  <h2 className="text-sm font-bold text-ink-900">
                    {SUPERMARKET_CATEGORY_LABELS[category]}
                  </h2>
                  <span className="text-xs font-semibold text-ink-500 tabular-nums">
                    {catItems.filter((i) => !i.checked).length} / {catItems.length}
                  </span>
                </div>

                <ul className="divide-y divide-line">
                  {catItems.map((item) => {
                    const qtyText = formatAmount(item.amount, item.unit);
                    return (
                      <li key={item.id} className="flex items-center gap-2 px-2.5 py-1">
                        <button
                          type="button"
                          onClick={() => onToggleItem(item.id)}
                          className="flex min-h-[48px] flex-1 items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-subtle/50"
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                              item.checked
                                ? 'border-accent bg-accent text-accent-contrast'
                                : 'border-ink-500/60 bg-surface'
                            }`}
                          >
                            {item.checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                          </span>

                          <div className="min-w-0 flex-1">
                            <span
                              className={`block text-sm font-medium ${
                                item.checked ? 'text-ink-500 line-through' : 'text-ink-900'
                              }`}
                            >
                              {item.name}
                            </span>
                          </div>

                          {qtyText && (
                            <span
                              className={`shrink-0 rounded-lg bg-subtle px-2 py-0.5 text-xs font-bold tabular-nums ${
                                item.checked
                                  ? 'text-ink-500 line-through'
                                  : 'text-accent-text'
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
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-500 hover:bg-clay-soft hover:text-clay"
                        >
                          <Trash2 className="h-4 w-4" />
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
