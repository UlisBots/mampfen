import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Timer,
  Utensils,
  X,
} from 'lucide-react';
import { useWakeLock } from '../hooks/useWakeLock';
import { Recipe } from '../types/recipe';
import { formatAmount } from '../utils/quantities';
import { extractStepMinutes, formatCountdown, playGentleChime } from '../utils/timer';

interface CookingModeViewProps {
  recipe: Recipe;
  servings: number;
  onClose: () => void;
  onCompleteAndLog: () => void;
}

export const CookingModeView: React.FC<CookingModeViewProps> = ({
  recipe,
  servings,
  onClose,
  onCompleteAndLog,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const { isSupported, isLocked } = useWakeLock(true);

  const [timerLabel, setTimerLabel] = useState<string | null>(null);
  const [timerInitialSeconds, setTimerInitialSeconds] = useState<number>(0);
  const [timerRemaining, setTimerRemaining] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  const totalSteps = recipe.steps.length;
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;
  const progressPercent = Math.round(((currentStep + 1) / totalSteps) * 100);

  const stepMinutes = useMemo(
    () => extractStepMinutes(recipe.steps[currentStep] ?? ''),
    [recipe.steps, currentStep]
  );

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          setTimerFinished(true);
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const startStepTimer = (minutes: number) => {
    const secs = minutes * 60;
    setTimerLabel(`Schritt ${currentStep + 1} (${minutes} Min.)`);
    setTimerInitialSeconds(secs);
    setTimerRemaining(secs);
    setTimerFinished(false);
    setTimerRunning(true);
  };

  const resetTimer = () => {
    setTimerRemaining(timerInitialSeconds);
    setTimerRunning(false);
    setTimerFinished(false);
  };

  const dismissTimer = () => {
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerLabel(null);
    setTimerInitialSeconds(0);
    setTimerRemaining(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-canvas">
      {/* Top Bar */}
      <header className="border-b border-line bg-surface px-4 py-3.5 shadow-soft">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-accent-text">
              <span>Kochmodus</span>
              <span>·</span>
              <span>
                Schritt {currentStep + 1} von {totalSteps}
              </span>
            </div>
            <h1 className="truncate text-base font-bold text-ink-900">{recipe.title}</h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kochmodus schließen"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-subtle/60 text-ink-900 hover:bg-subtle"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-auto mt-3 max-w-2xl">
          <div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 overflow-y-auto px-4 py-5">
        <div className="flex items-center gap-2 rounded-2xl bg-accent-soft px-4 py-2.5 text-xs font-medium text-accent-text">
          <Sun className="h-4 w-4 shrink-0" />
          <span>
            {isLocked
              ? 'Bildschirm bleibt beim Kochen automatisch an'
              : isSupported
              ? 'Bildschirm-Wachhalter bereit'
              : 'Tipp: Display-Helligkeit bei Bedarf kurz hochstellen'}
          </span>
        </div>

        {timerLabel && (
          <div
            className={`rounded-2xl border-2 p-4 shadow-soft ${
              timerFinished ? 'border-clay bg-clay-soft' : 'border-accent bg-surface'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {timerFinished ? (
                  <Bell className="h-6 w-6 text-clay" />
                ) : (
                  <Timer className="h-6 w-6 text-accent-text" />
                )}
                <div>
                  <div className="text-xs font-semibold text-ink-700">{timerLabel}</div>
                  <div
                    className={`text-2xl font-bold tabular-nums ${
                      timerFinished ? 'text-clay' : 'text-ink-900'
                    }`}
                  >
                    {timerFinished ? 'Zeit ist um!' : formatCountdown(timerRemaining)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!timerFinished && (
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    aria-label={timerRunning ? 'Timer pausieren' : 'Timer fortsetzen'}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-contrast hover:bg-accent-hover"
                  >
                    {timerRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetTimer}
                  aria-label="Timer zurücksetzen"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-subtle/60 text-ink-900 hover:bg-subtle"
                >
                  <RotateCcw className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={dismissTimer}
                  aria-label="Timer schließen"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-subtle/60 text-ink-700 hover:bg-subtle"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-line bg-surface shadow-soft">
          <button
            type="button"
            onClick={() => setShowIngredients((prev) => !prev)}
            className="flex min-h-[50px] w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-ink-900"
          >
            <span>
              Zutaten ({servings} {servings === 1 ? 'Portion' : 'Portionen'})
            </span>
            {showIngredients ? (
              <ChevronUp className="h-5 w-5 text-accent-text" />
            ) : (
              <ChevronDown className="h-5 w-5 text-accent-text" />
            )}
          </button>
          {showIngredients && (
            <ul className="divide-y divide-line border-t border-line px-4 pb-3">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx} className="flex justify-between gap-3 py-2 text-sm">
                  <span className="text-ink-900">{ing.name}</span>
                  <span className="shrink-0 font-bold text-accent-text">
                    {formatAmount(ing.amount * servings, ing.unit)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <section className="flex flex-1 flex-col justify-center rounded-3xl border border-accent/40 bg-surface p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex w-fit items-center rounded-full bg-accent-soft px-3.5 py-1 text-sm font-bold text-accent-text">
              Schritt {currentStep + 1}
            </span>

            {stepMinutes !== null && (
              <button
                type="button"
                onClick={() => startStepTimer(stepMinutes)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-warm-soft px-3.5 py-2 text-xs font-bold text-warm transition-opacity hover:opacity-85"
              >
                <Timer className="h-4 w-4" />
                <span>Timer starten ({stepMinutes} Min.)</span>
              </button>
            )}
          </div>

          <p className="mt-5 text-xl font-medium leading-relaxed text-ink-900">
            {recipe.steps[currentStep]}
          </p>
        </section>

        <div className="flex items-center justify-center gap-2 py-1">
          {recipe.steps.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentStep(idx)}
              aria-label={`Zu Schritt ${idx + 1} springen`}
              className={`h-3 rounded-full transition-all ${
                idx === currentStep
                  ? 'w-8 bg-accent'
                  : idx < currentStep
                  ? 'w-3 bg-accent/45'
                  : 'w-3 bg-line'
              }`}
            />
          ))}
        </div>
      </main>

      <footer className="border-t border-line bg-surface px-4 py-3.5 safe-bottom">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
            className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-subtle/60 px-4 text-sm font-bold text-ink-900 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Zurück</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={() => setCurrentStep((s) => Math.min(totalSteps - 1, s + 1))}
              className="flex min-h-[52px] flex-[1.5] items-center justify-center gap-2 rounded-2xl bg-accent px-5 text-sm font-bold text-accent-contrast shadow-soft hover:bg-accent-hover"
            >
              <span>Nächster Schritt</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onCompleteAndLog}
              className="flex min-h-[52px] flex-[1.5] items-center justify-center gap-2 rounded-2xl bg-clay px-5 text-sm font-bold text-white shadow-soft hover:opacity-90"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">Fertig & als gegessen eintragen</span>
              <span className="inline sm:hidden flex items-center gap-1">
                <Utensils className="h-4 w-4" /> Fertig & buchen
              </span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
