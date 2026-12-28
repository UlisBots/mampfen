import React, { useMemo } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Minus,
  Plus,
  Utensils,
} from 'lucide-react';
import { DailyGoals, DayLog } from '../types/recipe';
import {
  formatDayNumber,
  formatFriendlyDate,
  formatShortWeekday,
  getLast7DateKeys,
  getTodayKey,
} from '../utils/dates';

interface DailyGoalViewProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  goals: DailyGoals;
  getDayLog: (dateKey: string) => DayLog;
  onSetWaterGlasses: (dateKey: string, count: number) => void;
  onGoToMeals: () => void;
  onGoToDiscover: () => void;
}

interface ProgressRowProps {
  label: string;
  currentLabel: string;
  targetLabel: string;
  ratio: number;
  remainingText: string;
  barColor: string;
  softBg: string;
  accentText: string;
  rightSlot?: React.ReactNode;
}

const ProgressRow: React.FC<ProgressRowProps> = ({
  label,
  currentLabel,
  targetLabel,
  ratio,
  remainingText,
  barColor,
  softBg,
  accentText,
  rightSlot,
}) => {
  const clampedWidth = Math.min(100, Math.max(0, ratio));

  return (
    <div className={`rounded-2xl p-3.5 ${softBg}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold tracking-tight text-ink-900">{label}</span>
        <span className={`text-base font-bold tabular-nums ${accentText}`}>
          {currentLabel}{' '}
          <span className="text-sm font-medium text-ink-500">/ {targetLabel}</span>
        </span>
      </div>

      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface/90">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clampedWidth}%` }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-ink-700">
        <span>{remainingText}</span>
        <div className="flex items-center gap-2">
          <span className="font-semibold tabular-nums">{ratio} %</span>
          {rightSlot}
        </div>
      </div>
    </div>
  );
};

export const DailyGoalView: React.FC<DailyGoalViewProps> = ({
  selectedDate,
  onSelectDate,
  goals,
  getDayLog,
  onSetWaterGlasses,
  onGoToMeals,
  onGoToDiscover,
}) => {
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
      const proteinPct = Math.min(100, Math.round((protein / Math.max(1, goals.protein)) * 100));
      return {
        dateKey,
        protein,
        proteinPct,
        hasEntries: log.meals.length > 0 || log.waterGlasses > 0,
      };
    });
  }, [last7Days, getDayLog, goals.protein]);

  const goPrevDay = () => {
    if (activeIndex > 0) onSelectDate(last7Days[activeIndex - 1]);
  };

  const goNextDay = () => {
    if (activeIndex >= 0 && activeIndex < last7Days.length - 1) {
      onSelectDate(last7Days[activeIndex + 1]);
    }
  };

  const proteinRatio = Math.round((totals.protein / Math.max(1, goals.protein)) * 100);
  const fiberRatio = Math.round((totals.fiber / Math.max(1, goals.fiber)) * 100);
  const calorieRatio = Math.round((totals.calories / Math.max(1, goals.calories)) * 100);
  const waterRatio = Math.round((activeLog.waterGlasses / Math.max(1, goals.waterGlasses)) * 100);

  const proteinRemaining = Math.max(0, goals.protein - totals.protein);
  const fiberRemaining = Math.max(0, goals.fiber - totals.fiber);
  const calorieRemaining = Math.max(0, goals.calories - totals.calories);
  const waterRemaining = Math.max(0, goals.waterGlasses - activeLog.waterGlasses);

  const litersDrunk = (activeLog.waterGlasses * 0.25).toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="space-y-4 pb-28">
      {/* Compact, low-height header */}
      <header className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-soft">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-ink-900">Tagesziel</h1>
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

      {/* 4 Unified Progress Bars (Protein, Ballaststoffe, Kalorien, Wasser) */}
      <section className="space-y-2.5 rounded-3xl border border-line bg-surface p-4 shadow-soft">
        <ProgressRow
          label="Protein"
          currentLabel={`${totals.protein} g`}
          targetLabel={`${goals.protein} g`}
          ratio={proteinRatio}
          remainingText={
            proteinRemaining > 0
              ? `Noch ${proteinRemaining} g offen`
              : 'Proteinziel erreicht'
          }
          barColor="bg-accent"
          softBg="bg-accent-soft"
          accentText="text-accent-text"
        />

        <ProgressRow
          label="Ballaststoffe"
          currentLabel={`${totals.fiber} g`}
          targetLabel={`${goals.fiber} g`}
          ratio={fiberRatio}
          remainingText={
            fiberRemaining > 0
              ? `Noch ${fiberRemaining} g offen`
              : 'Ballaststoffziel erreicht'
          }
          barColor="bg-warm"
          softBg="bg-warm-soft"
          accentText="text-warm"
        />

        <ProgressRow
          label="Kalorien"
          currentLabel={`${totals.calories.toLocaleString('de-DE')}`}
          targetLabel={`${goals.calories.toLocaleString('de-DE')} kcal`}
          ratio={calorieRatio}
          remainingText={
            calorieRemaining > 0
              ? `Noch ${calorieRemaining.toLocaleString('de-DE')} kcal offen`
              : totals.calories > goals.calories
              ? `${(totals.calories - goals.calories).toLocaleString('de-DE')} kcal über Richtwert`
              : 'Kalorienziel erreicht'
          }
          barColor={totals.calories > goals.calories ? 'bg-clay' : 'bg-ink-700'}
          softBg="bg-subtle/75"
          accentText="text-ink-900"
        />

        {/* Water Progress Bar + Inline 1-Tap Controls */}
        <div className="rounded-2xl bg-water-soft p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Droplets className="h-4 w-4 text-water" />
              <span className="text-sm font-bold tracking-tight text-ink-900">Wasser</span>
              <span className="text-xs text-ink-500">({litersDrunk} l)</span>
            </div>
            <span className="text-base font-bold tabular-nums text-water">
              {activeLog.waterGlasses}{' '}
              <span className="text-sm font-medium text-ink-500">
                / {goals.waterGlasses} Gläser
              </span>
            </span>
          </div>

          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface/90">
            <div
              className="h-full rounded-full bg-water transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, waterRatio))}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-xs text-ink-700">
              {waterRemaining > 0
                ? `Noch ${waterRemaining} ${waterRemaining === 1 ? 'Glas' : 'Gläser'} (${waterRatio} %)`
                : `Trinkziel erreicht (${waterRatio} %)`}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSetWaterGlasses(selectedDate, activeLog.waterGlasses - 1)}
                disabled={activeLog.waterGlasses <= 0}
                aria-label="Ein Glas Wasser abziehen"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-900 hover:bg-subtle disabled:opacity-35"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onSetWaterGlasses(selectedDate, activeLog.waterGlasses + 1)}
                aria-label="Ein Glas Wasser hinzufügen"
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-water px-3 text-xs font-bold text-white hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>1 Glas</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Quick Action Bar (links to Mahlzeiten / Rezepte) */}
      <section className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onGoToMeals}
          className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-line bg-surface px-3.5 text-sm font-bold text-ink-900 shadow-soft transition-colors hover:bg-subtle/60"
        >
          <Utensils className="h-4 w-4 text-accent-text" />
          <span>
            {activeLog.meals.length === 0
              ? 'Mahlzeit erfassen'
              : `Mahlzeiten (${activeLog.meals.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={onGoToDiscover}
          className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-line bg-surface px-3.5 text-sm font-bold text-ink-900 shadow-soft transition-colors hover:bg-subtle/60"
        >
          <BookOpen className="h-4 w-4 text-accent-text" />
          <span>Rezepte ansehen</span>
        </button>
      </section>

      {/* 7-Day History Overview */}
      <section className="rounded-3xl border border-line bg-surface p-4 shadow-soft">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-ink-900">7-Tage-Übersicht</h2>
          <span className="text-xs text-ink-500">Protein-Fortschritt</span>
        </div>

        <div className="mt-3.5 grid grid-cols-7 gap-1.5">
          {weeklyStats.map((day) => {
            const isSelected = day.dateKey === selectedDate;
            const reached = day.protein >= goals.protein;
            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => onSelectDate(day.dateKey)}
                className={`flex flex-col items-center rounded-2xl border px-1 py-2 transition-colors ${
                  isSelected
                    ? 'border-accent bg-accent-soft'
                    : 'border-line bg-subtle/50 hover:bg-subtle'
                }`}
              >
                <span className="text-[11px] font-semibold text-ink-700">
                  {formatShortWeekday(day.dateKey)}
                </span>
                <div className="my-1.5 flex h-12 w-3 items-end overflow-hidden rounded-full bg-line/70">
                  <div
                    className={`w-full rounded-full transition-all ${
                      reached ? 'bg-accent' : 'bg-accent/65'
                    }`}
                    style={{ height: `${Math.max(day.proteinPct, day.hasEntries ? 12 : 0)}%` }}
                  />
                </div>
                <span
                  className={`text-xs font-bold ${
                    isSelected ? 'text-accent-text' : 'text-ink-900'
                  }`}
                >
                  {formatDayNumber(day.dateKey)}
                </span>
                <span className="text-[10px] font-medium text-ink-500">{day.protein}g</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
