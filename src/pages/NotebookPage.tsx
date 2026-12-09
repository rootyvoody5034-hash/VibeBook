import { useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  NotebookPen,
  Save,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Tooltip } from '@/components/Tooltip';
import { useLedger } from '@/hooks/useLedger';
import {
  addDays,
  formatDayLabel,
  toISODate,
  type LedgerEntryType,
} from '@/lib/ledger';

const config = {
  credit: {
    title: 'Новая запись: Кредит',
    subtitle: 'Доход — деньги приходят',
    accent: 'text-emerald-500',
    buttonClass: 'neon-btn-green bg-emerald-500 text-white',
  },
  debit: {
    title: 'Новая запись: Дебет',
    subtitle: 'Расход — деньги уходят',
    accent: 'text-rose-500',
    buttonClass: 'neon-btn-red bg-rose-500 text-white',
  },
} as const;

export function NotebookPage() {
  const { kind } = useParams<{ kind: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const { addEntry } = useLedger();
  const entryKind: LedgerEntryType = kind === 'debit' ? 'debit' : 'credit';
  const c = config[entryKind];

  const initialDate = searchParams.get('date');
  const [date, setDate] = useState(
    initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)
      ? initialDate
      : toISODate(new Date()),
  );
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <NotebookPen className="h-10 w-10 text-cyan-500" />
        <p className="text-slate-500 dark:text-slate-400">
          Войдите, чтобы делать записи в блокноте.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="neon-btn neon-btn-cyan bg-cyan-500 px-6 py-3 text-white"
        >
          Войти
        </button>
      </div>
    );
  }

  function shiftDate(days: number) {
    setDate((d) => addDays(d, days));
  }

  function handleSave(e: FormEvent) {
    const parsedAmount = Number(amount.replace(',', '.').replace(/\s/g, ''));
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Введите сумму больше нуля');
      return;
    }
    setError(null);
    setSaving(true);
    addEntry(entryKind, parsedAmount, description.trim() || null, date);
    navigate('/');
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-16">
      <div className="flex items-center gap-3 py-6">
        <button
          onClick={() => navigate(-1)}
          aria-label="Назад"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold">{c.title}</h1>
          <p className={`text-xs font-medium ${c.accent}`}>{c.subtitle}</p>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900">
        <Calendar className="h-4 w-4 shrink-0 text-cyan-500" />
        <button
          onClick={() => shiftDate(-1)}
          className="rounded-lg px-2 py-1 text-xs font-bold text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          −1 день
        </button>
        <input
          type="date"
          value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)}
          className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-center text-sm font-bold outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-800"
        />
        <button
          onClick={() => shiftDate(1)}
          className="rounded-lg px-2 py-1 text-xs font-bold text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          +1 день
        </button>
      </div>
      <p className="-mt-2 mb-4 text-center text-xs text-slate-400">
        Запись попадёт в расчёт за: {formatDayLabel(date)}
      </p>

      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -0.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl bg-white shadow-2xl shadow-cyan-500/10 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700"
      >
        <div className="absolute left-0 top-0 h-full w-2 bg-gradient-to-b from-cyan-400 to-blue-600 opacity-70" />
        <form onSubmit={handleSave} className="space-y-6 p-6 pl-8">
          <div>
            <label
              htmlFor="amount"
              className="mb-1 block text-xs font-bold uppercase tracking-widest text-slate-400"
            >
              Сумма
            </label>
            <div className="relative">
              <input
                id="amount"
                type="text"
                inputMode="decimal"
                required
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value.replace(/[^\d.,\s]/g, ''))
                }
                placeholder="1 500"
                className="notebook-lines w-full rounded-none border-0 border-b-2 border-slate-200 bg-transparent py-2 pr-8 text-3xl font-extrabold outline-none transition focus:border-cyan-400 dark:border-slate-700"
              />
              <span className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-300">
                ₽
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-xs font-bold uppercase tracking-widest text-slate-400"
            >
              Описание
            </label>
            <textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Например: Зарплата, Продукты, Аренда"
              className="notebook-lines w-full resize-none rounded-none border-0 bg-transparent py-1 text-lg leading-[36px] outline-none placeholder:text-slate-300"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              {error}
            </p>
          )}

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="submit"
            disabled={saving}
            className={`neon-btn flex w-full items-center justify-center gap-2 py-4 text-lg disabled:opacity-60 ${c.buttonClass}`}
          >
            {saving ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Сохраняем...
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                Сохранить
              </>
            )}
          </motion.button>
        </form>
      </motion.div>

      <p className="mt-4 flex items-start gap-2 px-2 text-xs leading-relaxed text-slate-400">
        <span className="mt-0.5 shrink-0">
          <Tooltip
            text={
              entryKind === 'credit'
                ? 'Кредит — это когда деньги приходят (доход)'
                : 'Дебет — это когда деньги уходят (расход)'
            }
          >
            <NotebookPen className="h-4 w-4 text-cyan-500" />
          </Tooltip>
        </span>
        {entryKind === 'credit'
          ? 'Кредит — это когда деньги приходят (доход). Записывайте сюда всё, что заработали или получили.'
          : 'Дебет — это когда деньги уходят (расход). Записывайте сюда всё, что потратили.'}
      </p>
    </div>
  );
}
