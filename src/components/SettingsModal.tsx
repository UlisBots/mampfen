import React, { useRef, useState } from 'react';
import { Download, Smartphone, Type, Upload, X } from 'lucide-react';
import { AppBackupData, FontScale } from '../types/recipe';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  installPromptEvent: BeforeInstallPromptEvent | null;
  onInstallApp: () => void;
  onExportBackup: () => AppBackupData;
  onImportBackup: (data: unknown) => boolean;
  onNotify: (message: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  fontScale,
  onChangeFontScale,
  installPromptEvent,
  onInstallApp,
  onExportBackup,
  onImportBackup,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  if (!open) return null;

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
        onClose();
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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/50 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-cream-100 p-5 shadow-xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="settings-modal-title" className="text-xl font-bold text-ink-900">
            Einstellungen & Hilfe
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Einstellungen schließen"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cream-300 bg-white text-ink-900 hover:bg-cream-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Font Size Toggle */}
          <section className="rounded-2xl border border-cream-300 bg-white p-4 shadow-soft">
            <div className="flex items-center gap-2 text-base font-bold text-ink-900">
              <Type className="h-5 w-5 text-sage-700" />
              <span>Schriftgröße</span>
            </div>
            <p className="mt-1 text-sm text-ink-700">
              Wähle „Extra groß“ für noch entspannteres Lesen ohne Lesebrille.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeFontScale('normal')}
                className={`min-h-[48px] rounded-xl border text-base font-bold transition-colors ${
                  fontScale === 'normal'
                    ? 'border-sage-600 bg-sage-600 text-white'
                    : 'border-cream-300 bg-cream-50 text-ink-900 hover:bg-sage-50'
                }`}
              >
                Normal (A)
              </button>
              <button
                type="button"
                onClick={() => onChangeFontScale('large')}
                className={`min-h-[48px] rounded-xl border text-lg font-bold transition-colors ${
                  fontScale === 'large'
                    ? 'border-sage-600 bg-sage-600 text-white'
                    : 'border-cream-300 bg-cream-50 text-ink-900 hover:bg-sage-50'
                }`}
              >
                Extra groß (A+)
              </button>
            </div>
          </section>

          {/* Install PWA Guide */}
          <section className="rounded-2xl border border-cream-300 bg-white p-4 shadow-soft">
            <div className="flex items-center gap-2 text-base font-bold text-ink-900">
              <Smartphone className="h-5 w-5 text-sage-700" />
              <span>Auf den Startbildschirm legen</span>
            </div>
            {installPromptEvent ? (
              <div className="mt-2.5 space-y-2.5">
                <p className="text-sm text-ink-700">
                  Installiere „Frisch & Stark“ direkt als App – funktioniert auch offline in der
                  Küche oder im Supermarkt.
                </p>
                <button
                  type="button"
                  onClick={onInstallApp}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-sage-600 px-4 text-base font-bold text-white hover:bg-sage-700"
                >
                  <Smartphone className="h-5 w-5" />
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

          {/* Backup & Restore */}
          <section className="rounded-2xl border border-cream-300 bg-white p-4 shadow-soft">
            <h3 className="text-base font-bold text-ink-900">Datensicherung (lokal)</h3>
            <p className="mt-1 text-sm text-ink-700">
              Alle Daten bleiben privat auf deinem Gerät. Hier kannst du Ziele, Favoriten,
              Tagesverlauf und Einkaufsliste sichern oder auf ein neues Handy übertragen.
            </p>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-sage-600 bg-white px-4 text-base font-bold text-sage-700 hover:bg-sage-50"
              >
                <Download className="h-5 w-5" />
                <span>Sicherung speichern</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-4 text-base font-bold text-ink-900 hover:bg-cream-200"
              >
                <Upload className="h-5 w-5" />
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
              <p className="mt-2 text-sm font-semibold text-terracotta-600">{importError}</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
