import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Minus,
  Pencil,
  Plus,
  PlusCircle,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import {
  DailyGoals,
  DayLog,
  DEFAULT_DAILY_GOALS,
  QuickExtraPreset,
  RECIPE_CATEGORY_LABELS,
  RecipeCategory,
} from '../types/recipe';
import {
  formatDayNumber,
  formatFriendlyDate,
  formatShortWeekday,
  formatTimeShort,
  getLast7DateKeys,
  getTodayKey,
} from '../utils/dates';
import { FoodLookupField } from './FoodLookupField';

interface DailyGoalViewProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  goals: DailyGoals;
  onUpdateGoals: (nextGoals: DailyGoals) => void;
  getDayLog: (dateKey: string) => DayLog;
  quickExtras: QuickExtraPreset[];
  onAddQuickExtra: (preset: Omit<QuickExtraPreset, 'id'>) => void;
  onUpdateQuickExtra: (id: string, preset: Omit<QuickExtraPreset, 'id'>) => void;
  onRemoveQuickExtra: (id: string) => void;
  onResetQuickExtras: () => void;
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
  onSetWaterGlasses: (dateKey: string, count: number) => void;
  onOpenRecipeById: (recipeId: string) => void;
  onGoToDiscover: () => void;
  onOpenSettings: () => void;
}

interface ProgressRowProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  barColor: string;
  softBg: string;
  accentText: string;
  hint?: string;
}

const ProgressRow: React.FC<ProgressRowProps> = ({
  label,
  current,
  target,
  unit,
  barColor,
  softBg,
  accentText,
  hint,
}) => {
  const safeTarget = Math.max(1, target);
  const ratio = Math.round((current / safeTarget) * 100);
  const clampedWidth = Math.min(100, Math.max(0, ratio));
  const remaining = Math.max(0, target - current);

  return (
    <div className={`rounded-2xl p-4 ${softBg}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-base font-bold text-ink-900">{label}</span>
        <span className={`text-lg font-bold ${accentText}`}>
          {current.toLocaleString('de-DE')} / {target.toLocaleString('de-DE')} {unit}
        </span>
      </div>

      <div className="mt-2.5 h-3.5 w-full overflow-hidden rounded-full bg-white/90 shadow-inner">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clampedWidth}%` }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-sm text-ink-700">
        <span>
          {remaining > 0
            ? `Noch ${remaining.toLocaleString('de-DE')} ${unit} offen`
            : hint ?? 'Tagesziel erreicht!'}
        </span>
        <span className="font-semibold">{ratio} %</span>
      </div>
    </div>
  );
};

export const DailyGoalView: React.FC<DailyGoalViewProps> = ({
  selectedDate,
  onSelectDate,
  goals,
  onUpdateGoals,
  getDayLog,
  quickExtras,
  onAddQuickExtra,
  onUpdateQuickExtra,
  onRemoveQuickExtra,
  onResetQuickExtras,
  onLogCustomMeal,
  onRemoveMeal,
  onSetWaterGlasses,
  onOpenRecipeById,
  onGoToDiscover,
  onOpenSettings,
}) => {
  const [editingGoals, setEditingGoals] = useState(false);
  const [draftGoals, setDraftGoals] = useState<DailyGoals>(goals);
  const [showCustomEntry, setShowCustomEntry] = useState(false);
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

  const totals = useMemo(() => {
    return activeLog.meals.reduce(
      (acc, meal) => ({
        calories: acc.calories + meal.calories,
        protein: acc.protein + meal.protein,
        fiber: acc.fiber + meal.fiber,
      }),
      { calories: 0, protein: 0, fiber: 0 }
    );
  }, [activeLog.meals]);

  const weeklyStats = useMemo(() => {
    return last7Days.map((dateKey) => {
      const log = getDayLog(dateKey);
      const protein = log.meals.reduce((sum, m) => sum + m.protein, 0);
      const fiber = log.meals.reduce((sum, m) => sum + m.fiber, 0);
      const calories = log.meals.reduce((sum, m) => sum + m.calories, 0);
      const proteinPct = Math.min(100, Math.round((protein / Math.max(1, goals.protein)) * 100));
      return {
        dateKey,
        protein,
        fiber,
        calories,
        proteinPct,
        hasEntries: log.meals.length > 0 || log.waterGlasses > 0,
      };
    });
  }, [last7Days, getDayLog, goals.protein]);

  const openGoalEditor = () => {
    setDraftGoals(goals);
    setEditingGoals(true);
  };

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoals(draftGoals);
    setEditingGoals(false);
  };

  const handleResetGoals = () => {
    setDraftGoals(DEFAULT_DAILY_GOALS);
    onUpdateGoals(DEFAULT_DAILY_GOALS);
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
    setShowCustomEntry(true);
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
    }
    resetCustomForm();
    if (editingExtraId) {
      setShowCustomEntry(true);
    } else {
      setShowCustomEntry(false);
    }
  };

  const goPrevDay = () => {
    if (activeIndex > 0) {
      onSelectDate(last7Days[activeIndex - 1]);
    }
  };

  const goNextDay = () => {
    if (activeIndex >= 0 && activeIndex < last7Days.length - 1) {
      onSelectDate(last7Days[activeIndex + 1]);
    }
  };

  const litersDrunk = (activeLog.waterGlasses * 0.25).toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="space-y-5 pb-28">
      {/* Header & Day Switcher */}
      <header className="rounded-3xl bg-sage-600 px-5 py-5 text-white shadow-card">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-sage-100">Mein Fortschritt</p>
            <h1 className="text-2xl font-bold">Tagesziel</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={editingGoals ? () => setEditingGoals(false) : openGoalEditor}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-white/15 px-3.5 text-sm font-semibold text-white hover:bg-white/25"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>{editingGoals ? 'Schließen' : 'Ziele'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Einstellungen, Schriftgröße und Datensicherung"
              className="flex h-[46px] w-[46px] items-center justify-center rounded-2xl bg-white/15 text-white hover:bg-white/25"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Date Navigation */}
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/12 px-2 py-1.5">
          <button
            type="button"
            onClick={goPrevDay}
            disabled={activeIndex <= 0}
            aria-label="Vorheriger Tag"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-white hover:bg-white/15 disabled:opacity-35"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div className="text-center">
            <div className="text-lg font-bold">{formatFriendlyDate(selectedDate)}</div>
            {selectedDate !== todayKey && (
              <button
                type="button"
                onClick={() => onSelectDate(todayKey)}
                className="text-xs font-semibold text-sage-100 underline underline-offset-2"
              >
                Zurück zu heute
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={goNextDay}
            disabled={activeIndex < 0 || activeIndex >= last7Days.length - 1}
            aria-label="Nächster Tag"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-white hover:bg-white/15 disabled:opacity-35"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Editable Goals Form */}
      {editingGoals && (
        <form
          onSubmit={handleSaveGoals}
          className="space-y-4 rounded-3xl border-2 border-sage-300 bg-white p-5 shadow-card"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink-900">Persönliche Tagesziele</h2>
            <button
              type="button"
              onClick={handleResetGoals}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-sage-700 hover:bg-sage-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Standard</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm font-semibold text-ink-700">Kalorien (kcal)</span>
              <input
                type="number"
                min={800}
                max={4000}
                step={50}
                value={draftGoals.calories}
                onChange={(e) =>
                  setDraftGoals((prev) => ({ ...prev, calories: Number(e.target.value) || 0 }))
                }
                className="mt-1 min-h-[48px] w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-lg font-bold text-ink-900 focus:border-sage-500 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-ink-700">Protein (g)</span>
              <input
                type="number"
                min={30}
                max={250}
                step={5}
                value={draftGoals.protein}
                onChange={(e) =>
                  setDraftGoals((prev) => ({ ...prev, protein: Number(e.target.value) || 0 }))
                }
                className="mt-1 min-h-[48px] w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-lg font-bold text-ink-900 focus:border-sage-500 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-ink-700">Ballaststoffe (g)</span>
              <input
                type="number"
                min={10}
                max={80}
                step={1}
                value={draftGoals.fiber}
                onChange={(e) =>
                  setDraftGoals((prev) => ({ ...prev, fiber: Number(e.target.value) || 0 }))
                }
                className="mt-1 min-h-[48px] w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-lg font-bold text-ink-900 focus:border-sage-500 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-ink-700">Wasser (Gläser à 250 ml)</span>
              <input
                type="number"
                min={4}
                max={16}
                step={1}
                value={draftGoals.waterGlasses}
                onChange={(e) =>
                  setDraftGoals((prev) => ({
                    ...prev,
                    waterGlasses: Number(e.target.value) || 8,
                  }))
                }
                className="mt-1 min-h-[48px] w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-lg font-bold text-ink-900 focus:border-sage-500 focus:outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-sage-600 text-base font-bold text-white shadow-soft hover:bg-sage-700"
          >
            <Check className="h-5 w-5" />
            <span>Ziele speichern</span>
          </button>
        </form>
      )}

      {/* Progress Bars */}
      <section className="space-y-3 rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
        <ProgressRow
          label="Protein"
          current={totals.protein}
          target={goals.protein}
          unit="g"
          barColor="bg-sage-600"
          softBg="bg-sage-50"
          accentText="text-sage-800"
          hint="Stark – Proteinziel erreicht!"
        />
        <ProgressRow
          label="Ballaststoffe"
          current={totals.fiber}
          target={goals.fiber}
          unit="g"
          barColor="bg-ochre-600"
          softBg="bg-ochre-50"
          accentText="text-ochre-600"
          hint="Wunderbar – Ballaststoffziel erreicht!"
        />
        <ProgressRow
          label="Kalorien"
          current={totals.calories}
          target={goals.calories}
          unit="kcal"
          barColor={totals.calories > goals.calories ? 'bg-terracotta-500' : 'bg-ink-700'}
          softBg="bg-cream-100"
          accentText="text-ink-900"
          hint={
            totals.calories > goals.calories
              ? `${(totals.calories - goals.calories).toLocaleString('de-DE')} kcal über Richtwert`
              : 'Tagesziel genau getroffen!'
          }
        />
      </section>

      {/* Water Tracker */}
      <section className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-sky-600" />
              <h2 className="text-lg font-bold text-ink-900">Trink-Tracker</h2>
            </div>
            <p className="mt-0.5 text-sm text-ink-700">
              Wichtig bei ballaststoffreicher Ernährung (1 Glas = 250 ml)
            </p>
          </div>
          <div className="text-right">
            <div className="text-xl font-bold text-sky-700">
              {activeLog.waterGlasses} / {goals.waterGlasses}
            </div>
            <div className="text-xs font-medium text-ink-500">{litersDrunk} Liter</div>
          </div>
        </div>

        {/* Visual Glass Buttons */}
        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {Array.from({ length: goals.waterGlasses }).map((_, idx) => {
            const glassNum = idx + 1;
            const filled = glassNum <= activeLog.waterGlasses;
            return (
              <button
                key={glassNum}
                type="button"
                onClick={() =>
                  onSetWaterGlasses(
                    selectedDate,
                    filled && glassNum === activeLog.waterGlasses ? glassNum - 1 : glassNum
                  )
                }
                aria-label={`${glassNum} Gläser Wasser`}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-2xl border transition-colors ${
                  filled
                    ? 'border-sky-500 bg-sky-50 text-sky-700'
                    : 'border-cream-300 bg-cream-50 text-ink-500 hover:bg-sky-50/40'
                }`}
              >
                <Droplets className={`h-5 w-5 ${filled ? 'fill-sky-500 text-sky-600' : ''}`} />
                <span className="mt-0.5 text-xs font-bold">{glassNum}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onSetWaterGlasses(selectedDate, activeLog.waterGlasses - 1)}
            disabled={activeLog.waterGlasses <= 0}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm font-semibold text-ink-900 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
            <span>1 Glas</span>
          </button>
          <button
            type="button"
            onClick={() => onSetWaterGlasses(selectedDate, activeLog.waterGlasses + 1)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-sky-600 px-4 text-sm font-bold text-white hover:bg-sky-700"
          >
            <Plus className="h-4 w-4" />
            <span>1 Glas Wasser</span>
          </button>
        </div>
      </section>

      {/* 7-Day History Overview */}
      <section className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-ink-900">7-Tage-Übersicht</h2>
          <span className="text-sm text-ink-500">Protein-Fortschritt</span>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5">
          {weeklyStats.map((day) => {
            const isSelected = day.dateKey === selectedDate;
            const reached = day.protein >= goals.protein;
            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => onSelectDate(day.dateKey)}
                className={`flex flex-col items-center rounded-2xl border px-1 py-2.5 transition-colors ${
                  isSelected
                    ? 'border-sage-600 bg-sage-50 ring-2 ring-sage-200'
                    : 'border-cream-200 bg-cream-50 hover:bg-cream-100'
                }`}
              >
                <span className="text-xs font-semibold text-ink-700">
                  {formatShortWeekday(day.dateKey)}
                </span>
                <div className="my-2 flex h-14 w-3.5 items-end overflow-hidden rounded-full bg-cream-200">
                  <div
                    className={`w-full rounded-full transition-all ${
                      reached ? 'bg-sage-600' : 'bg-sage-400'
                    }`}
                    style={{ height: `${Math.max(day.proteinPct, day.hasEntries ? 12 : 0)}%` }}
                  />
                </div>
                <span
                  className={`text-sm font-bold ${
                    isSelected ? 'text-sage-800' : 'text-ink-900'
                  }`}
                >
                  {formatDayNumber(day.dateKey)}
                </span>
                <span className="text-[11px] font-medium text-ink-500">{day.protein}g</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Logged Meals & Quick Custom Add */}
      <section className="rounded-3xl border border-cream-300 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink-900">
            Mahlzeiten ({formatFriendlyDate(selectedDate)})
          </h2>
          <span className="rounded-full bg-cream-100 px-3 py-1 text-sm font-semibold text-ink-700">
            {activeLog.meals.length === 1 ? '1 Eintrag' : `${activeLog.meals.length} Einträge`}
          </span>
        </div>

        {/* Toggle Quick / Custom Meal Panel */}
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowCustomEntry((prev) => !prev)}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-sage-300 bg-sage-50 px-4 text-base font-bold text-sage-800 transition-colors hover:bg-sage-100"
          >
            <PlusCircle className="h-5 w-5" />
            <span>{showCustomEntry ? 'Schnelleingabe schließen' : 'Sonstiges / Extra eintragen'}</span>
          </button>

          {showCustomEntry && (
            <div className="mt-3 space-y-4 rounded-2xl border border-cream-300 bg-cream-50 p-4">
              {/* 2-column compact 1-Tap Extras */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink-900">1-Tap-Extras</p>
                  <div className="flex items-center gap-1.5">
                    {managingExtras && (
                      <button
                        type="button"
                        onClick={onResetQuickExtras}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-sage-700 hover:bg-sage-100"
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
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-cream-300 bg-white px-2.5 text-xs font-bold text-ink-700 hover:bg-sage-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>{managingExtras ? 'Fertig' : 'Bearbeiten'}</span>
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {quickExtras.map((preset) => (
                    <div
                      key={preset.id}
                      className="flex min-h-[54px] items-stretch overflow-hidden rounded-xl border border-cream-300 bg-white shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          managingExtras
                            ? handleStartEditExtra(preset)
                            : onLogCustomMeal(preset, selectedDate)
                        }
                        className="min-w-0 flex-1 px-2.5 py-2 text-left hover:bg-sage-50"
                      >
                        <div className="truncate text-sm font-bold leading-tight text-ink-900">
                          {managingExtras ? preset.title : `+ ${preset.title}`}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] font-medium text-ink-500">
                          {preset.calories} kcal · {preset.protein}g P · {preset.fiber}g B
                        </div>
                      </button>

                      {managingExtras && (
                        <button
                          type="button"
                          onClick={() => onRemoveQuickExtra(preset.id)}
                          aria-label={`${preset.title} löschen`}
                          className="flex w-9 shrink-0 items-center justify-center border-l border-cream-200 text-ink-500 hover:bg-terracotta-50 hover:text-terracotta-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Hybrid Open Food Facts Lookup + Live Scaling Form */}
              <form onSubmit={handleCustomSubmit} className="space-y-3 border-t border-cream-300 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink-900">
                    {editingExtraId
                      ? '1-Tap-Extra bearbeiten'
                      : 'Lebensmittel erfassen (Auto-Suche)'}
                  </p>
                  {editingExtraId && (
                    <button
                      type="button"
                      onClick={resetCustomForm}
                      aria-label="Bearbeitung abbrechen"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-500 hover:bg-cream-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <FoodLookupField
                  title={customTitle}
                  calories={customCalories}
                  protein={customProtein}
                  fiber={customFiber}
                  onChangeTitle={setCustomTitle}
                  onChangeCalories={setCustomCalories}
                  onChangeProtein={setCustomProtein}
                  onChangeFiber={setCustomFiber}
                />

                {!editingExtraId && (
                  <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl bg-white px-3 py-2 text-sm font-medium text-ink-900 border border-cream-200">
                    <input
                      type="checkbox"
                      checked={saveAsExtra}
                      onChange={(e) => setSaveAsExtra(e.target.checked)}
                      className="h-5 w-5 rounded border-sage-400 text-sage-600 focus:ring-sage-500"
                    />
                    <span>Auch dauerhaft als 1-Tap-Extra speichern</span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={!customTitle.trim()}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-sage-600 text-base font-bold text-white hover:bg-sage-700 disabled:opacity-45"
                >
                  <Check className="h-5 w-5" />
                  <span>
                    {editingExtraId ? '1-Tap-Extra speichern' : 'Zum Tag hinzufügen'}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>

        {activeLog.meals.length === 0 ? (
          <div className="mt-4 rounded-2xl bg-cream-50 p-5 text-center">
            <Utensils className="mx-auto h-8 w-8 text-sage-500" />
            <p className="mt-2 text-base font-semibold text-ink-900">
              Noch keine Mahlzeiten eingetragen
            </p>
            <p className="mt-1 text-sm text-ink-700">
              Öffne ein Rezept unter „Entdecken“ und tippe auf „Heute gegessen“ oder nutze oben die
              Schnelleingabe.
            </p>
            <button
              type="button"
              onClick={onGoToDiscover}
              className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-sage-600 px-5 text-base font-bold text-white hover:bg-sage-700"
            >
              Rezepte entdecken
            </button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-cream-200">
            {activeLog.meals.map((meal) => {
              const content = (
                <>
                  <div className="flex items-center gap-2 text-xs font-semibold text-sage-700">
                    <span>{meal.isCustom ? 'Eigener Eintrag' : RECIPE_CATEGORY_LABELS[meal.category]}</span>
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
                  <div className="mt-0.5 truncate text-base font-bold text-ink-900">
                    {meal.title}
                  </div>
                  <div className="mt-1 text-sm text-ink-700">
                    <span className="font-semibold text-sage-800">{meal.protein} g Protein</span> ·{' '}
                    <span>{meal.fiber} g Ballaststoffe</span> · <span>{meal.calories} kcal</span>
                  </div>
                </>
              );

              return (
                <li key={meal.id} className="flex items-center justify-between gap-3 py-3.5">
                  {meal.recipeId ? (
                    <button
                      type="button"
                      onClick={() => onOpenRecipeById(meal.recipeId!)}
                      className="min-w-0 flex-1 text-left hover:opacity-85"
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
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-500 hover:bg-terracotta-50 hover:text-terracotta-600"
                  >
                    <Trash2 className="h-5 w-5" />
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
