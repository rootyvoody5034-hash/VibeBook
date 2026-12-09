export type LedgerEntryType = 'credit' | 'debit';

export type LedgerEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  type: LedgerEntryType;
  amount: number;
  description: string | null;
  created_at: string;
};

export type ClosedDay = {
  id: string;
  date: string; // YYYY-MM-DD of the closed day
  closedAt: string; // ISO timestamp when closed
  credit: number;
  debit: number;
  balance: number;
  entryCount: number;
};

export type LedgerMode = 'day' | 'combined';

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function formatDayLabel(iso: string): string {
  const today = toISODate(new Date());
  if (iso === today) return 'Сегодня';
  if (iso === addDays(today, -1)) return 'Вчера';
  if (iso === addDays(today, 1)) return 'Завтра';
  return new Date(iso + 'T00:00:00').toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function entriesTotals(entries: LedgerEntry[]) {
  const credit = entries
    .filter((e) => e.type === 'credit')
    .reduce((s, e) => s + e.amount, 0);
  const debit = entries
    .filter((e) => e.type === 'debit')
    .reduce((s, e) => s + e.amount, 0);
  return { credit, debit, balance: credit - debit };
}
