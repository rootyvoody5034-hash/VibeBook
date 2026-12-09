import { AnimatePresence, motion } from 'framer-motion';
import { Calculator, X } from 'lucide-react';

type BalanceModalProps = {
  open: boolean;
  totalCredit: number;
  totalDebit: number;
  onClose: () => void;
};

export function BalanceModal({
  open,
  totalCredit,
  totalDebit,
  onClose,
}: BalanceModalProps) {
  const balance = totalCredit - totalDebit;
  const inPlus = balance > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 12, opacity: 0 }}
            transition={{ type: 'spring', damping: 22, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white p-1 shadow-2xl dark:bg-slate-900 [border:2px_solid_rgba(6,182,212,0.6)] [box-shadow:0_0_30px_rgba(6,182,212,0.45),0_0_80px_rgba(6,182,212,0.2)]"
          >
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                    <Calculator className="h-5 w-5 text-cyan-500" />
                  </div>
                  <h2 className="text-lg font-extrabold">Ваш баланс</h2>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Закрыть"
                  className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-emerald-50 py-3 dark:bg-emerald-500/10">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Кредит
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                    {totalCredit.toLocaleString('ru-RU')} ₽
                  </p>
                </div>
                <div className="rounded-2xl bg-rose-50 py-3 dark:bg-rose-500/10">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Дебет
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-rose-600 dark:text-rose-400">
                    {totalDebit.toLocaleString('ru-RU')} ₽
                  </p>
                </div>
                <div className="rounded-2xl bg-cyan-50 py-3 dark:bg-cyan-500/10">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    Баланс
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-cyan-600 dark:text-cyan-400">
                    {balance.toLocaleString('ru-RU')} ₽
                  </p>
                </div>
              </div>

              <p className="mt-5 rounded-2xl bg-slate-50 px-4 py-4 text-sm leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
                {totalCredit === 0 && totalDebit === 0
                  ? 'Пока нет записей. Добавьте первую через Кредит или Дебет.'
                  : inPlus
                    ? `Ваш кредит: ${totalCredit.toLocaleString('ru-RU')} ₽. Ваш дебет: ${totalDebit.toLocaleString('ru-RU')} ₽. Баланс: ${balance.toLocaleString('ru-RU')} ₽. Ты в плюсе, так держать!`
                    : balance < 0
                      ? `Ваш кредит: ${totalCredit.toLocaleString('ru-RU')} ₽. Ваш дебет: ${totalDebit.toLocaleString('ru-RU')} ₽. Баланс: ${(balance * -1).toLocaleString('ru-RU')} ₽. Сейчас чуть в минусе — всё поправимо!`
                      : 'Ваш кредит равен дебету. Баланс: 0 ₽. Вышли в ноль!'}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
