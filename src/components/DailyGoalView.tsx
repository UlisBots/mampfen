import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Minus,
  Plus,
  PlusCircle,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Trash2,
  Utensils,
} from 'lucide-react';
import {
  DailyGoals,
  DayLog,
  DEFAULT_DAILY_GOALS,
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

interface DailyGoalViewProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  goals: DailyGoals;
  onUpdateGoals: (nextGoals: DailyGoals) => void;
  getDayLog: (dateKey: string) => DayLog;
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

const QUICK_ADD_PRESETS: Array<{
  title: string;
  category: RecipeCategory;
  calories: number;
  protein: number;
  fiber: number;
}> = [
  { title: '1 Apfel', category: 'snack', calories: 80, protein: 0, fiber: 4 },
  { title: '1 gekochtes Ei', category: 'snack', calories: 85, protein: 7, fiber: 0 },
  { title: 'Becher Skyr natur (150 g)', category: 'snack', calories: 95, protein: 16, fiber: 0 },
  { title: 'Handvoll Mandeln (20 g)', category: 'snack', calories: 120, protein: 4, fiber: 2 },
  { title: 'Cappuccino mit Milch', category: 'snack', calories: 75, protein: 4, fiber: 0 },
];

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

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onLogCustomMeal(
      {
        title: customTitle.trim(),
        category: 'snack',
        calories: Number(customCalories) || 0,
        protein: Number(customProtein) || 0,
        fiber: Number(customFiber) || 0,
      },
      selectedDate
    );
    setCustomTitle('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomFiber('');
    setShowCustomEntry(false);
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
              <div>
                <p className="text-sm font-bold text-ink-900">Beliebte 1-Tap-Extras</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_ADD_PRESETS.map((preset) => (
                    <button
                      key={preset.title}
                      type="button"
                      onClick={() => onLogCustomMeal(preset, selectedDate)}
                      className="min-h-[42px] rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-left text-sm font-semibold text-ink-900 shadow-sm hover:border-sage-400 hover:bg-sage-50"
                    >
                      <span>+ {preset.title}</span>
                      <span className="ml-1.5 text-xs text-ink-500">
                        ({preset.calories} kcal{preset.protein > 0 ? `, ${preset.protein}g P` : ''})
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleCustomSubmit} className="space-y-3 border-t border-cream-300 pt-3">
                <p className="text-sm font-bold text-ink-900">Eigenen Eintrag erfassen</p>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="z. B. Gemüsesuppe im Restaurant"
                  aria-label="Name der Mahlzeit"
                  className="min-h-[48px] w-full rounded-xl border border-cream-300 bg-white px-3.5 text-base text-ink-900 focus:border-sage-500 focus:outline-none"
                />
                <div className="grid grid-cols-3 gap-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-ink-700">kcal</span>
                    <input
                      type="number"
                      min={0}
                      max={2500}
                      value={customCalories}
                      onChange={(e) => setCustomCalories(e.target.value)}
                      placeholder="250"
                      className="mt-1 min-h-[46px] w-full rounded-xl border border-cream-300 bg-white px-3 text-base font-semibold text-ink-900 focus:border-sage-500 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-ink-700">Protein (g)</span>
                    <input
                      type="number"
                      min={0}
                      max={150}
                      value={customProtein}
                      onChange={(e) => setCustomProtein(e.target.value)}
                      placeholder="15"
                      className="mt-1 min-h-[46px] w-full rounded-xl border border-cream-300 bg-white px-3 text-base font-semibold text-ink-900 focus:border-sage-500 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-ink-700">Ballastst. (g)</span>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={customFiber}
                      onChange={(e) => setCustomFiber(e.target.value)}
                      placeholder="5"
                      className="mt-1 min-h-[46px] w-full rounded-xl border border-cream-300 bg-white px-3 text-base font-semibold text-ink-900 focus:border-sage-500 focus:outline-none"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={!customTitle.trim()}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-sage-600 text-base font-bold text-white hover:bg-sage-700 disabled:opacity-45"
                >
                  <Check className="h-5 w-5" />
                  <span>Zum Tag hinzufügen</span>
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
