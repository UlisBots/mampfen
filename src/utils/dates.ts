export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function getLast7DateKeys(referenceDate: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(referenceDate);
    d.setDate(d.getDate() - offset);
    keys.push(toDateKey(d));
  }
  return keys;
}

export function formatShortWeekday(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '');
}

export function formatDayNumber(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return String(date.getDate());
}

export function formatFriendlyDate(dateKey: string): string {
  const today = getTodayKey();
  if (dateKey === today) {
    return 'Heute';
  }
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  if (dateKey === toDateKey(yesterdayDate)) {
    return 'Gestern';
  }
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatTimeShort(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
