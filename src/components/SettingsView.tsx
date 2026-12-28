import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Smartphone,
  Sun,
  Target,
  Type,
  Upload,
} from 'lucide-react';
import {
  AppBackupData,
  AppearanceMode,
  ColorScheme,
  DailyGoals,
  DEFAULT_DAILY_GOALS,
  FontScale,
} from '../types/recipe';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface SettingsViewProps {
  goals: DailyGoals;
  onUpdateGoals: (nextGoals: DailyGoals) => void;
  colorScheme: ColorScheme;
  onChangeColorScheme: (scheme: ColorScheme) => void;
  appearanceMode: AppearanceMode;
  onChangeAppearanceMode: (mode: AppearanceMode) => void;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  installPromptEvent: BeforeInstallPromptEvent | null;
  onInstallApp: () => void;
  onExportBackup: () => AppBackupData;
  onImportBackup: (data: unknown) => boolean;
  onNotify: (message: string) => void;
}

const COLOR_SCHEMES: Array<{
  id: ColorScheme;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
}> = [
  {
    id: 'sage',
    name: 'Salbei & Stein',
    subtitle: 'Ruhiges Salbeigrün auf Leinen',
    swatches: ['#F7F6F2', '#4D6B57', '#8A6C3A'],
  },
  {
    id: 'sand',
    name: 'Sand & Espresso',
    subtitle: 'Warmes Alabaster & gedecktes Taupe',
    swatches: ['#F8F5F0', '#6F5A46', '#8C7042'],
  },
  {
    id: 'slate',
    name: 'Schiefer & Nebel',
    subtitle: 'Kühles Off-White & Schiefergrau',
    swatches: ['#F4F6F8', '#485D72', '#406C82'],
  },
];

const APPEARANCE_MODES: Array<{
  id: AppearanceMode;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'light', label: 'Hell', icon: <Sun className="h-4 w-4" /> },
  { id: 'dark', label: 'Dunkel', icon: <Moon className="h-4 w-4" /> },
  { id: 'system', label: 'System', icon: <Monitor className="h-4 w-4" /> },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  goals,
  onUpdateGoals,
  colorScheme,
  onChangeColorScheme,
  appearanceMode,
  onChangeAppearanceMode,
  fontScale,
  onChangeFontScale,
  installPromptEvent,
  onInstallApp,
  onExportBackup,
  onImportBackup,
  onNotify,
}) => {
  const [draftGoals, setDraftGoals] = useState<DailyGoals>(goals);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    setDraftGoals(goals);
  }, [goals]);

  const hasUnsavedGoals =
    draftGoals.calories !== goals.calories ||
    draftGoals.protein !== goals.protein ||
    draftGoals.fiber !== goals.fiber ||
    draftGoals.waterGlasses !== goals.waterGlasses;

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoals(draftGoals);
  };

  const handleResetGoals = () => {
    setDraftGoals(DEFAULT_DAILY_GOALS);
    onUpdateGoals(DEFAULT_DAILY_GOALS);
  };

  const handleDownloadBackup = () => {
    const data = onExportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frisch-und-stark-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Datensicherung heruntergeladen');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const ok = onImportBackup(parsed);
      if (ok) {
        onNotify('Datensicherung erfolgreich wiederhergestellt');
      } else {
        setImportError('Die gewählte Datei ist keine gültige Sicherung dieser App.');
      }
    } catch {
      setImportError('Die Datei konnte nicht gelesen werden.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Compact Header */}
      <header className="rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft">
        <h1 className="text-lg font-bold tracking-tight text-ink-900">Einstellungen</h1>
      </header>

      {/* Personal Daily Goals (moved to top for direct access from Tagesziel) */}
      <form
        onSubmit={handleSaveGoals}
        className="space-y-3.5 rounded-3xl border border-line bg-surface p-4 shadow-soft"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-bold text-ink-900">
            <Target className="h-5 w-5 text-accent-text" />
            <span>Persönliche Tagesziele</span>
          </div>
          <button
            type="button"
            onClick={handleResetGoals}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-accent-text hover:bg-accent-soft"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Standard</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="text-xs font-semibold text-ink-700">Kalorien (kcal)</span>
            <input
              type="number"
              min={800}
              max={4000}
              step={50}
              value={draftGoals.calories}
              onChange={(e) =>
                setDraftGoals((prev) => ({ ...prev, calories: Number(e.target.value) || 0 }))
              }
              className="mt-1 min-h-[46px] w-full rounded-xl border border-line bg-subtle/50 px-3 text-base font-bold text-ink-900 focus:border-accent focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-ink-700">Protein (g)</span>
            <input
              type="number"
              min={30}
              max={250}
              step={5}
              value={draftGoals.protein}
              onChange={(e) =>
                setDraftGoals((prev) => ({ ...prev, protein: Number(e.target.value) || 0 }))
              }
              className="mt-1 min-h-[46px] w-full rounded-xl border border-line bg-subtle/50 px-3 text-base font-bold text-ink-900 focus:border-accent focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-ink-700">Ballaststoffe (g)</span>
            <input
              type="number"
              min={10}
              max={80}
              step={1}
              value={draftGoals.fiber}
              onChange={(e) =>
                setDraftGoals((prev) => ({ ...prev, fiber: Number(e.target.value) || 0 }))
              }
              className="mt-1 min-h-[46px] w-full rounded-xl border border-line bg-subtle/50 px-3 text-base font-bold text-ink-900 focus:border-accent focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-ink-700">Wasser (Gläser à 250 ml)</span>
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
              className="mt-1 min-h-[46px] w-full rounded-xl border border-line bg-subtle/50 px-3 text-base font-bold text-ink-900 focus:border-accent focus:outline-none"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={!hasUnsavedGoals}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-accent text-sm font-bold text-accent-contrast hover:bg-accent-hover disabled:opacity-45"
        >
          <Check className="h-4 w-4" />
          <span>{hasUnsavedGoals ? 'Änderungen speichern' : 'Tagesziele aktuell'}</span>
        </button>
      </form>

      {/* Appearance: 3 Reduced Color Schemes + Dark Mode */}
      <section className="space-y-4 rounded-3xl border border-line bg-surface p-4 shadow-soft">
        <div className="flex items-center gap-2 text-base font-bold text-ink-900">
          <Palette className="h-5 w-5 text-accent-text" />
          <span>Farbschema & Modus</span>
        </div>

        <div className="space-y-2">
          {COLOR_SCHEMES.map((scheme) => {
            const active = colorScheme === scheme.id;
            return (
              <button
                key={scheme.id}
                type="button"
                onClick={() => onChangeColorScheme(scheme.id)}
                className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-accent bg-accent-soft'
                    : 'border-line bg-subtle/40 hover:bg-subtle'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-ink-900">{scheme.name}</div>
                  <div className="text-xs text-ink-500">{scheme.subtitle}</div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {scheme.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="h-5 w-5 rounded-full border border-line shadow-sm"
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                  ))}
                  {active && (
                    <span className="ml-1 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-contrast">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-500">
            Darstellung
          </p>
          <div className="grid grid-cols-3 gap-2">
            {APPEARANCE_MODES.map((mode) => {
              const active = appearanceMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onChangeAppearanceMode(mode.id)}
                  className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border text-sm font-bold transition-colors ${
                    active
                      ? 'border-accent bg-accent text-accent-contrast'
                      : 'border-line bg-subtle/50 text-ink-900 hover:bg-subtle'
                  }`}
                >
                  {mode.icon}
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Font Size */}
      <section className="rounded-3xl border border-line bg-surface p-4 shadow-soft">
        <div className="flex items-center gap-2 text-base font-bold text-ink-900">
          <Type className="h-5 w-5 text-accent-text" />
          <span>Schriftgröße</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeFontScale('normal')}
            className={`min-h-[48px] rounded-xl border text-sm font-bold transition-colors ${
              fontScale === 'normal'
                ? 'border-accent bg-accent text-accent-contrast'
                : 'border-line bg-subtle/50 text-ink-900 hover:bg-subtle'
            }`}
          >
            Normal (A)
          </button>
          <button
            type="button"
            onClick={() => onChangeFontScale('large')}
            className={`min-h-[48px] rounded-xl border text-base font-bold transition-colors ${
              fontScale === 'large'
                ? 'border-accent bg-accent text-accent-contrast'
                : 'border-line bg-subtle/50 text-ink-900 hover:bg-subtle'
            }`}
          >
            Extra groß (A+)
          </button>
        </div>
      </section>

      {/* PWA Install Guide */}
      <section className="rounded-3xl border border-line bg-surface p-4 shadow-soft">
        <div className="flex items-center gap-2 text-base font-bold text-ink-900">
          <Smartphone className="h-5 w-5 text-accent-text" />
          <span>Auf den Startbildschirm legen</span>
        </div>
        {installPromptEvent ? (
          <div className="mt-2.5 space-y-2.5">
            <p className="text-sm text-ink-700">
              Installiere die App direkt auf deinem Smartphone – funktioniert auch offline.
            </p>
            <button
              type="button"
              onClick={onInstallApp}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-bold text-accent-contrast hover:bg-accent-hover"
            >
              <Smartphone className="h-4 w-4" />
              <span>App jetzt installieren</span>
            </button>
          </div>
        ) : (
          <ul className="mt-2 space-y-1.5 text-sm text-ink-700">
            <li>
              <strong>iPhone (Safari):</strong> Unten auf das Teilen-Symbol tippen und{' '}
              <em>„Zum Home-Bildschirm“</em> wählen.
            </li>
            <li>
              <strong>Android (Chrome):</strong> Oben rechts auf das Menü (⋮) tippen und{' '}
              <em>„Zum Startbildschirm hinzufügen“</em> wählen.
            </li>
          </ul>
        )}
      </section>

      {/* Local Backup & Restore */}
      <section className="rounded-3xl border border-line bg-surface p-4 shadow-soft">
        <h2 className="text-base font-bold text-ink-900">Datensicherung (lokal)</h2>
        <p className="mt-1 text-xs text-ink-500">
          Alle Daten bleiben privat auf deinem Gerät. Sichere oder übertrage Ziele, Favoriten,
          Verlauf, Wochenplan, 1-Tap-Extras und Einstellungen jederzeit als JSON-Datei.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-accent bg-surface px-4 text-sm font-bold text-accent-text hover:bg-accent-soft"
          >
            <Download className="h-4 w-4" />
            <span>Sicherung speichern</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-line bg-subtle/50 px-4 text-sm font-bold text-ink-900 hover:bg-subtle"
          >
            <Upload className="h-4 w-4" />
            <span>Sicherung laden</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {importError && (
          <p className="mt-2 text-xs font-semibold text-clay">{importError}</p>
        )}
      </section>

      {/* Subtle Informational Disclaimer for Broader Customer Base */}
      <p className="px-2 pt-1 text-center text-xs leading-relaxed text-ink-500">
        Alle Nährwerte und Tagesziele sind Richtwerte zur allgemeinen Orientierung und ersetzen
        keine ärztliche oder medizinische Ernährungsberatung.
      </p>
    </div>
  );
};
