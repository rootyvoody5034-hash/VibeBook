import { useCallback, useEffect, useState } from 'react';
import {
  entriesTotals,
  type ClosedDay,
  type LedgerEntry,
  type LedgerEntryType,
} from '@/lib/ledger';
import { useAuth } from '@/context/AuthContext';

function entriesKey(userId: string) {
  return `vibebook-ledger-${userId}`;
}
function historyKey(userId: string) {
  return `vibebook-history-${userId}`;
}

function load<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked — keep the app running, data stays in memory
  }
}

export function useLedger() {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [history, setHistory] = useState<ClosedDay[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!userId) {
      setEntries([]);
      setHistory([]);
      setReady(false);
      return;
    }
    setEntries(load<LedgerEntry>(entriesKey(userId)));
    setHistory(load<ClosedDay>(historyKey(userId)));
    setReady(true);
  }, [userId]);

  const persistEntries = useCallback(
    (next: LedgerEntry[]) => {
      setEntries(next);
      if (userId) save(entriesKey(userId), next);
    },
    [userId],
  );

  const persistHistory = useCallback(
    (next: ClosedDay[]) => {
      setHistory(next);
      if (userId) save(historyKey(userId), next);
    },
    [userId],
  );

  function addEntry(type: LedgerEntryType, amount: number, description: string | null, date: string) {
    const entry: LedgerEntry = {
      id: crypto.randomUUID(),
      date,
      type,
      amount,
      description,
      created_at: new Date().toISOString(),
    };
    persistEntries([entry, ...entries]);
  }

  function deleteEntry(id: string) {
    persistEntries(entries.filter((e) => e.id !== id));
  }

  function closeDay(date: string): ClosedDay | null {
    const dayEntries = entries.filter((e) => e.date === date);
    if (dayEntries.length === 0) return null;
    const { credit, debit, balance } = entriesTotals(dayEntries);
    const snapshot: ClosedDay = {
      id: crypto.randomUUID(),
      date,
      closedAt: new Date().toISOString(),
      credit,
      debit,
      balance,
      entryCount: dayEntries.length,
    };
    persistHistory([snapshot, ...history]);
    persistEntries(entries.filter((e) => e.date !== date));
    return snapshot;
  }

  return { entries, history, ready, addEntry, deleteEntry, closeDay };
}
