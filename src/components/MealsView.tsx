import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pencil,
  PlusCircle,
  RotateCcw,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import {
  DayLog,
  QuickExtraPreset,
  Recipe,
  RECIPE_CATEGORY_LABELS,
  RecipeCategory,
} from '../types/recipe';
import {
  formatFriendlyDate,
  formatTimeShort,
  getLast7DateKeys,
  getTodayKey,
} from '../utils/dates';
import { FoodLookupField } from './FoodLookupField';

interface MealsViewProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  getDayLog: (dateKey: string) => DayLog;
  recipes: Recipe[];
  quickExtras: QuickExtraPreset[];
  onAddQuickExtra: (preset: Omit<QuickExtraPreset, 'id'>) => void;
  onUpdateQuickExtra: (id: string, preset: Omit<QuickExtraPreset, 'id'>) => void;
  onRemoveQuickExtra: (id: string) => void;
  onResetQuickExtras: () => void;
  onLogRecipe: (recipe: Recipe, servings: number, dateKey: string) => void;
  onLogCustomMeal: (
    entry: {
      title: string;
      category: RecipeCategory;
      calories: number;
      protein: number;
      fiber: number;
    },
    dateKey: string
  ) => void;
  onRemoveMeal: (dateKey: string, mealId: string) => void;
  onOpenRecipeById: (recipeId: string) => void;
  onGoToDiscover: () => void;
}

export const MealsView: React.FC<MealsViewProps> = ({
  selectedDate,
  onSelectDate,
  getDayLog,
  recipes,
  quickExtras,
  onAddQuickExtra,
  onUpdateQuickExtra,
  onRemoveQuickExtra,
  onResetQuickExtras,
  onLogRecipe,
  onLogCustomMeal,
  onRemoveMeal,
  onOpenRecipeById,
  onGoToDiscover,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [managingExtras, setManagingExtras] = useState(false);
  const [editingExtraId, setEditingExtraId] = useState<string | null>(null);
  const [saveAsExtra, setSaveAsExtra] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customFiber, setCustomFiber] = useState('');

  const last7Days = useMemo(() => getLast7DateKeys(), []);
  const todayKey = getTodayKey();
  const activeIndex = last7Days.indexOf(selectedDate);
  const activeLog = getDayLog(selectedDate);

  const goPrevDay = () => {
    if (activeIndex > 0) onSelectDate(last7Days[activeIndex - 1]);
  };

  const goNextDay = () => {
    if (activeIndex >= 0 && activeIndex < last7Days.length - 1) {
      onSelectDate(last7Days[activeIndex + 1]);
    }
  };

  const resetCustomForm = () => {
    setCustomTitle('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomFiber('');
    setEditingExtraId(null);
    setSaveAsExtra(false);
  };

  const handleStartEditExtra = (preset: QuickExtraPreset) => {
    setEditingExtraId(preset.id);
    setCustomTitle(preset.title);
    setCustomCalories(String(preset.calories));
    setCustomProtein(String(preset.protein));
    setCustomFiber(String(preset.fiber));
    setSaveAsExtra(true);
    setShowAddForm(true);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const payload = {
      title: customTitle.trim(),
      category: 'snack' as RecipeCategory,
      calories: Number(customCalories) || 0,
      protein: Number(customProtein) || 0,
      fiber: Number(customFiber) || 0,
    };

    if (editingExtraId) {
      onUpdateQuickExtra(editingExtraId, payload);
    } else {
      onLogCustomMeal(payload, selectedDate);
      if (saveAsExtra) {
        onAddQuickExtra(payload);
      }
      setShowAddForm(false);
    }
    resetCustomForm();
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Compact Header with Date Switcher */}
      <header className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-soft">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-ink-900">Mahlzeiten</h1>
          {selectedDate !== todayKey && (
            <button
              type="button"
              onClick={() => onSelectDate(todayKey)}
              className="text-xs font-semibold text-accent-text underline underline-offset-2"
            >
              Zurück zu heute
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-subtle/80 p-1">
          <button
            type="button"
            onClick={goPrevDay}
            disabled={activeIndex <= 0}
            aria-label="Vorheriger Tag"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-900 hover:bg-surface disabled:opacity-35"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="min-w-[82px] px-1 text-center text-sm font-bold text-ink-900">
            {formatFriendlyDate(selectedDate)}
          </span>
          <button
            type="button"
            onClick={goNextDay}
            disabled={activeIndex < 0 || activeIndex >= last7Days.length - 1}
            aria-label="Nächster Tag"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-900 hover:bg-surface disabled:opacity-35"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* 1. 1-Tap Extras (2-column compact grid with multi-line titles) */}
      <section className="rounded-3xl border border-line bg-surface p-4 shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink-900">Schnelleingabe</h2>
          <div className="flex items-center gap-1.5">
            {managingExtras && (
              <button
                type="button"
                onClick={onResetQuickExtras}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-accent-text hover:bg-accent-soft"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Standard</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setManagingExtras((m) => !m);
                if (editingExtraId) resetCustomForm();
              }}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-line bg-subtle/60 px-2.5 text-xs font-bold text-ink-700 hover:bg-accent-soft hover:text-accent-text"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>{managingExtras ? 'Fertig' : 'Bearbeiten'}</span>
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {quickExtras.map((preset) => (
            <div
              key={preset.id}
              className="flex min-h-[60px] items-stretch overflow-hidden rounded-2xl border border-line bg-subtle/40"
            >
              <button
                type="button"
                onClick={() =>
                  managingExtras
                    ? handleStartEditExtra(preset)
                    : onLogCustomMeal(preset, selectedDate)
                }
                className="flex min-w-0 flex-1 flex-col justify-between px-3 py-2 text-left transition-colors hover:bg-accent-soft/60"
              >
                <div className="line-clamp-2 break-words text-sm font-semibold leading-snug text-ink-900">
                  {managingExtras ? preset.title : `+ ${preset.title}`}
                </div>
                <div className="mt-1 text-[11px] font-medium text-ink-500 tabular-nums">
                  {preset.calories} kcal · {preset.protein}g P · {preset.fiber}g B
                </div>
              </button>

              {managingExtras && (
                <button
                  type="button"
                  onClick={() => onRemoveQuickExtra(preset.id)}
                  aria-label={`${preset.title} löschen`}
                  className="flex w-9 shrink-0 items-center justify-center border-l border-line text-ink-500 hover:bg-clay-soft hover:text-clay"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 2. Collapsible Food & Recipe Lookup / Custom Entry */}
      <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
        <button
          type="button"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            if (showAddForm && editingExtraId) resetCustomForm();
          }}
          className="flex min-h-[54px] w-full items-center justify-between gap-3 bg-accent-soft/65 px-4 py-3 text-left transition-colors hover:bg-accent-soft"
        >
          <span className="flex items-center gap-2 text-sm font-bold text-accent-text">
            <PlusCircle className="h-4 w-4 shrink-0" />
            <span>
              {editingExtraId
                ? '1-Tap-Extra bearbeiten'
                : 'Lebensmittel oder Rezept erfassen'}
            </span>
          </span>
          {showAddForm ? (
            <ChevronUp className="h-5 w-5 shrink-0 text-accent-text" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0 text-accent-text" />
          )}
        </button>

        {showAddForm && (
          <form onSubmit={handleCustomSubmit} className="space-y-3 p-4">
            {editingExtraId && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-accent-text">
                  Bearbeitungsmodus für 1-Tap-Extra
                </span>
                <button
                  type="button"
                  onClick={resetCustomForm}
                  aria-label="Bearbeitung abbrechen"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-500 hover:bg-subtle"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <FoodLookupField
              title={customTitle}
              calories={customCalories}
              protein={customProtein}
              fiber={customFiber}
              onChangeTitle={setCustomTitle}
              onChangeCalories={setCustomCalories}
              onChangeProtein={setCustomProtein}
              onChangeFiber={setCustomFiber}
              recipes={editingExtraId ? [] : recipes}
              onQuickLogRecipe={
                editingExtraId
                  ? undefined
                  : (recipe) => {
                      onLogRecipe(recipe, 1, selectedDate);
                      resetCustomForm();
                      setShowAddForm(false);
                    }
              }
            />

            {!editingExtraId && (
              <label className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-subtle/40 px-3 py-2 text-sm font-medium text-ink-900">
                <input
                  type="checkbox"
                  checked={saveAsExtra}
                  onChange={(e) => setSaveAsExtra(e.target.checked)}
                  className="h-4 w-4 rounded border-line accent-accent"
                />
                <span>Auch als 1-Tap-Extra speichern</span>
              </label>
            )}

            <button
              type="submit"
              disabled={!customTitle.trim()}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-accent text-base font-bold text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-45"
            >
              <Check className="h-5 w-5" />
              <span>{editingExtraId ? '1-Tap-Extra speichern' : 'Zum Tag hinzufügen'}</span>
            </button>
          </form>
        )}
      </section>

      {/* 3. Logged Meals List (immediately visible without scrolling past a big form!) */}
      <section className="rounded-3xl border border-line bg-surface p-4 shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink-900">
            Protokoll ({formatFriendlyDate(selectedDate)})
          </h2>
          <span className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-semibold text-ink-700">
            {activeLog.meals.length === 1 ? '1 Eintrag' : `${activeLog.meals.length} Einträge`}
          </span>
        </div>

        {activeLog.meals.length === 0 ? (
          <div className="mt-3 rounded-2xl bg-subtle/50 p-5 text-center">
            <Utensils className="mx-auto h-7 w-7 text-ink-500" />
            <p className="mt-2 text-sm font-semibold text-ink-900">
              Noch keine Mahlzeiten eingetragen
            </p>
            <p className="mt-1 text-xs text-ink-500">
              Nutze oben die Schnelleingabe, die Suche oder wähle ein Rezept.
            </p>
            <button
              type="button"
              onClick={onGoToDiscover}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-accent px-4 text-sm font-bold text-accent-contrast hover:bg-accent-hover"
            >
              Rezepte entdecken
            </button>
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {activeLog.meals.map((meal) => {
              const content = (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-accent-text">
                    <span>
                      {meal.isCustom ? 'Eigener Eintrag' : RECIPE_CATEGORY_LABELS[meal.category]}
                    </span>
                    {!meal.isCustom && (
                      <>
                        <span>·</span>
                        <span>
                          {meal.servings} {meal.servings === 1 ? 'Portion' : 'Portionen'}
                        </span>
                      </>
                    )}
                    {meal.loggedAt && (
                      <>
                        <span>·</span>
                        <span>{formatTimeShort(meal.loggedAt)} Uhr</span>
                      </>
                    )}
                  </div>
                  <div className="mt-0.5 text-sm font-bold leading-snug text-ink-900">
                    {meal.title}
                  </div>
                  <div className="mt-0.5 text-xs text-ink-700 tabular-nums">
                    <span className="font-semibold text-accent-text">{meal.protein} g Protein</span>{' '}
                    · <span>{meal.fiber} g Ballaststoffe</span> · <span>{meal.calories} kcal</span>
                  </div>
                </>
              );

              return (
                <li key={meal.id} className="flex items-center justify-between gap-2 py-3">
                  {meal.recipeId ? (
                    <button
                      type="button"
                      onClick={() => onOpenRecipeById(meal.recipeId!)}
                      className="min-w-0 flex-1 text-left hover:opacity-80"
                    >
                      {content}
                    </button>
                  ) : (
                    <div className="min-w-0 flex-1">{content}</div>
                  )}

                  <button
                    type="button"
                    onClick={() => onRemoveMeal(selectedDate, meal.id)}
                    aria-label={`${meal.title} entfernen`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-500 hover:bg-clay-soft hover:text-clay"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
