import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Calculator,
  Calendar,
  ChevronLeft,
  ChevronRight,
  History,
  Info,
  Layers,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Tooltip } from '@/components/Tooltip';
import { BalanceModal } from '@/components/BalanceModal';
import { useLedger } from '@/hooks/useLedger';
import {
  addDays,
  entriesTotals,
  formatDateTime,
  formatDayLabel,
  toISODate,
  type LedgerMode,
} from '@/lib/ledger';

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.1 + i * 0.12, duration: 0.4 },
  }),
};

export function HomePage() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const { entries, history, ready, addEntry, deleteEntry, closeDay } = useLedger();

  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [mode, setMode] = useState<LedgerMode>('day');
  const [showHistory, setShowHistory] = useState(false);
  const [showBalance, setShowBalance] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (mode === 'combined') setShowDatePicker(false);
  }, [mode]);

  const visibleEntries = useMemo(
    () =>
      mode === 'day'
        ? entries.filter((e) => e.date === selectedDate)
        : entries,
    [entries, mode, selectedDate],
  );

  const totals = useMemo(
    () => entriesTotals(visibleEntries),
    [visibleEntries],
  );

  if (!session) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <Wallet className="h-10 w-10 text-cyan-500" />
        <p className="text-slate-500 dark:text-slate-400">
          Войдите, чтобы открыть свой блокнот.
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

  if (!ready) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
      </div>
    );
  }

  const dayIsEmpty = mode === 'day' && visibleEntries.length === 0;

  function handleCloseDay() {
    const date = mode === 'day' ? selectedDate : toISODate(new Date());
    closeDay(date);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16">
      <div className="py-6 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {mode === 'day' ? formatDayLabel(selectedDate) : 'Сводный баланс'}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {mode === 'day'
            ? 'Каждый день — свой отдельный расчёт'
            : 'Все записи за весь период'}
        </p>
      </div>

      {/* Дата + режим + история */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {mode === 'day' && (
          <div className="relative">
            <button
              onClick={() => setShowDatePicker((v) => !v)}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Calendar className="h-4 w-4 text-cyan-500" />
              {formatDayLabel(selectedDate)}
            </button>
            <AnimatePresence>
              {showDatePicker && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute left-1/2 top-full z-30 mt-2 w-72 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="mb-3 grid grid-cols-3 gap-2">
                    <button
                      onClick={() => {
                        setSelectedDate(addDays(selectedDate, -1));
                        setShowDatePicker(false);
                      }}
                      className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Вчера
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDate(toISODate(new Date()));
                        setShowDatePicker(false);
                      }}
                      className="rounded-xl bg-cyan-500 py-2 text-xs font-bold text-white"
                    >
                      Сегодня
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDate(addDays(selectedDate, 1));
                        setShowDatePicker(false);
                      }}
                      className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    >
                      Завтра
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-800"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <div className="flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <button
            onClick={() => setMode('day')}
            className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
              mode === 'day'
                ? 'bg-cyan-500 text-white shadow-[0_0_12px_rgba(6,182,212,0.5)]'
                : 'text-slate-500 hover:text-cyan-500'
            }`}
          >
            По дням
          </button>
          <button
            onClick={() => setMode('combined')}
            className={`flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
              mode === 'combined'
                ? 'bg-cyan-500 text-white shadow-[0_0_12px_rgba(6,182,212,0.5)]'
                : 'text-slate-500 hover:text-cyan-500'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Объединить
          </button>
        </div>

        <button
          onClick={() => setShowHistory((v) => !v)}
          className="relative flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <History className="h-4 w-4 text-cyan-500" />
          История
          {history.length > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white">
              {history.length}
            </span>
          )}
        </button>
      </div>

      {/* Кнопки КРЕДИТ / ДЕБЕТ */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <motion.button
          custom={0}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          whileTap={{ scale: 0.96 }}
          onClick={() =>
            navigate(
              `/notebook/credit?date=${selectedDate}&mode=${mode}`,
            )
          }
          className="neon-btn neon-btn-green relative flex flex-col items-center gap-2 rounded-3xl bg-emerald-50 px-6 py-8 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
        >
          <span className="absolute right-3 top-3 text-emerald-400/70">
            <Tooltip text="Кредит — это когда деньги приходят (доход)">
              <Info className="h-4 w-4" />
            </Tooltip>
          </span>
          <ArrowDownToLine className="h-9 w-9" />
          <span className="text-2xl font-extrabold tracking-widest">КРЕДИТ</span>
          <span className="text-xs font-medium uppercase tracking-widest opacity-70">
            Доход (Income)
          </span>
        </motion.button>

        <motion.button
          custom={1}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          whileTap={{ scale: 0.96 }}
          onClick={() =>
            navigate(`/notebook/debit?date=${selectedDate}&mode=${mode}`)
          }
          className="neon-btn neon-btn-red relative flex flex-col items-center gap-2 rounded-3xl bg-rose-50 px-6 py-8 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
        >
          <span className="absolute right-3 top-3 text-rose-400/70">
            <Tooltip text="Дебет — это когда деньги уходят (расход)">
              <Info className="h-4 w-4" />
            </Tooltip>
          </span>
          <ArrowUpFromLine className="h-9 w-9" />
          <span className="text-2xl font-extrabold tracking-widest">ДЕБЕТ</span>
          <span className="text-xs font-medium uppercase tracking-widest opacity-70">
            Расход (Expense)
          </span>
        </motion.button>
      </div>

      {/* Посчитать баланс + Новый расчёт */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <motion.button
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowBalance(true)}
          className="neon-btn neon-btn-cyan flex flex-1 items-center justify-center gap-3 bg-cyan-500 px-6 py-5 text-lg text-white"
        >
          <Calculator className="h-5 w-5" />
          Посчитать баланс
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.4 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleCloseDay}
          disabled={mode === 'day' && dayIsEmpty}
          className="flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 px-5 py-4 text-sm font-bold text-slate-600 transition hover:border-rose-300 hover:text-rose-500 disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-500/50 dark:hover:text-rose-400"
        >
          <RotateCcw className="h-4 w-4" />
          Новый расчёт (Закрыть день)
        </motion.button>
      </div>

      {/* История расчётов */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-slate-400">
                <History className="h-4 w-4" />
                История расчётов
              </h2>
              {history.length === 0 ? (
                <p className="py-4 text-center text-sm text-slate-400">
                  Пока нет закрытых дней. Нажмите «Новый расчёт (Закрыть день)»,
                  чтобы сохранить итоги.
                </p>
              ) : (
                <ul className="space-y-2">
                  <AnimatePresence initial={false}>
                    {history.map((h) => (
                      <motion.li
                        key={h.id}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold">
                              {formatDayLabel(h.date)}
                            </p>
                            <p className="text-xs text-slate-400">
                              закрыт {formatDateTime(h.closedAt)} · записей: {h.entryCount}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 text-sm font-extrabold ${
                              h.balance >= 0
                                ? 'text-emerald-500'
                                : 'text-rose-500'
                            }`}
                          >
                            {h.balance.toLocaleString('ru-RU')} ₽
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-3 text-xs">
                          <span className="text-emerald-500">
                            К: {h.credit.toLocaleString('ru-RU')}
                          </span>
                          <span className="text-rose-500">
                            Д: {h.debit.toLocaleString('ru-RU')}
                          </span>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Последние записи выбранного дня / все записи */}
      <div className="mt-8">
        <h2 className="mb-3 flex items-center justify-between gap-2 text-sm font-bold uppercase tracking-widest text-slate-400">
          <span className="flex items-center gap-2">
            <Wallet className="h-4 w-4" />
            {mode === 'day' ? 'Записи дня' : 'Все записи'}
          </span>
          {mode === 'day' && (
            <button
              onClick={() => navigate(`/notebook/credit?date=${selectedDate}`)}
              className="flex items-center gap-1 text-xs font-bold normal-case text-cyan-500 transition hover:text-cyan-600"
            >
              <Plus className="h-3.5 w-3.5" />
              Добавить
            </button>
          )}
        </h2>
        {visibleEntries.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400 dark:border-slate-700">
            {mode === 'day'
              ? 'В этот день записей нет. Добавьте первую через Кредит или Дебет.'
              : 'Записей пока нет вообще.'}
          </div>
        ) : (
          <ul className="space-y-2">
            <AnimatePresence initial={false}>
              {visibleEntries.map((t) => (
                <motion.li
                  key={t.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {t.description || (t.type === 'credit' ? 'Кредит' : 'Дебет')}
                    </p>
                    <p className="text-xs text-slate-400">
                      {mode === 'combined' && (
                        <>
                          {new Date(t.date + 'T00:00:00').toLocaleDateString('ru-RU', {
                            day: 'numeric',
                            month: 'short',
                          })}
                          {' · '}
                        </>
                      )}
                      {t.type === 'credit' ? 'Кредит (доход)' : 'Дебет (расход)'}
                    </p>
                  </div>
                  <div className="ml-3 flex shrink-0 items-center gap-2">
                    <span
                      className={`text-sm font-extrabold ${
                        t.type === 'credit' ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {t.type === 'credit' ? '+' : '−'}
                      {t.amount.toLocaleString('ru-RU')} ₽
                    </span>
                    <button
                      onClick={() => deleteEntry(t.id)}
                      aria-label="Удалить запись"
                      className="rounded-full p-1.5 text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <BalanceModal
        open={showBalance}
        totalCredit={totals.credit}
        totalDebit={totals.debit}
        onClose={() => setShowBalance(false)}
      />
    </div>
  );
}
