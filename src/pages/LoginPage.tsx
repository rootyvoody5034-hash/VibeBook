import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { NotebookPen, Mail, Lock, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Mode = 'login' | 'signup';

export function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
        if (data.session) {
          navigate('/');
        } else {
          setNotice('Аккаунт создан. Войдите с вашей почтой и паролем.');
          setMode('login');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate('/');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? translateError(err.message)
          : 'Что-то пошло не так, попробуйте ещё раз',
      );
    } finally {
      setBusy(false);
    }
  }

  function translateError(message: string) {
    if (message.includes('Invalid login credentials'))
      return 'Неверная почта или пароль';
    if (message.includes('already registered'))
      return 'Пользователь с такой почтой уже зарегистрирован';
    if (message.toLowerCase().includes('password'))
      return 'Пароль должен быть не короче 6 символов';
    return message;
  }

  async function signInWithGoogle() {
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) setError('Не удалось открыть вход через Google');
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-cyan-500/5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.35)]">
            <NotebookPen className="h-7 w-7 text-cyan-500" />
          </div>
          <h1 className="text-2xl font-extrabold">
            {mode === 'login' ? 'С возвращением' : 'Создать блокнот'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {mode === 'login'
              ? 'Войдите, чтобы продолжить учёт'
              : 'Пара шагов — и вы в деле'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ваше имя"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          )}
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Почта"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Пароль (минимум 6 символов)"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
              >
                {error}
              </motion.p>
            )}
            {notice && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
              >
                {notice}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={busy}
            className="neon-btn neon-btn-cyan flex w-full items-center justify-center gap-2 bg-cyan-500 py-3 text-white"
          >
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : mode === 'login' ? (
              'Войти'
            ) : (
              'Зарегистрироваться'
            )}
          </motion.button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          или
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={signInWithGoogle}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <GoogleIcon />
          Продолжить с Google
        </motion.button>

        <button
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login');
            setError(null);
            setNotice(null);
          }}
          className="mt-5 w-full text-center text-sm text-slate-400 transition hover:text-cyan-500"
        >
          {mode === 'login'
            ? 'Нет аккаунта? Создайте за минуту'
            : 'Уже есть аккаунт? Войти'}
        </button>
      </motion.div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M24 12.25c0-.79-.07-1.54-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57C21.5 18.44 24 15.7 24 12.25z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.57-2.77c-1 .66-2.27 1.06-4.37 1.06a7.13 7.13 0 0 1-6.7-4.91H1.6v2.9A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.47a7.2 7.2 0 0 1 0-4.94V6.63H1.6a12 12 0 0 0 0 10.74l3.7-2.9z"
      />
      <path
        fill="#EA4335"
        d="M12 4.62c1.62 0 3.06.56 4.2 1.65l3.15-3.15C17.45 1.2 15.24 0 12 0A12 12 0 0 0 1.6 6.63l3.7 2.9A7.13 7.13 0 0 1 12 4.62z"
      />
    </svg>
  );
}
