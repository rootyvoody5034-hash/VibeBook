import { ArrowLeft, Moon, Sun, UserRound } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { session, profile } = useAuth();
  const canGoBack = location.pathname !== '/';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          {canGoBack && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate(-1)}
              aria-label="Назад"
              className="neon-btn neon-btn-cyan flex h-10 w-10 items-center justify-center rounded-full bg-white text-cyan-600 dark:bg-slate-800 dark:text-cyan-400"
            >
              <ArrowLeft className="h-5 w-5" />
            </motion.button>
          )}
          <button
            onClick={() => navigate('/')}
            className="text-left leading-none"
          >
            <span className="text-2xl font-extrabold tracking-tight">
              <span className="text-slate-900 dark:text-white">Vibe</span>
              <span className="neon-cyan-glow text-cyan-600 dark:text-cyan-300">
                Book
              </span>
            </span>
            <p className="mt-0.5 hidden text-[11px] text-slate-400 sm:block">
              Блокнот, в который хочется писать
            </p>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.85, rotate: 25 }}
            onClick={toggleTheme}
            aria-label="Переключить тему"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-cyan-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-cyan-300"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </motion.button>

          {session ? (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('/profile')}
              aria-label="Профиль"
              className="relative h-10 w-10 overflow-hidden rounded-full ring-2 ring-cyan-500/60 shadow-[0_0_12px_rgba(6,182,212,0.5)]"
            >
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Аватар"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <UserRound className="h-5 w-5" />
                </span>
              )}
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
              className="neon-btn neon-btn-cyan bg-cyan-500 px-4 py-2 text-sm text-white"
            >
              Войти
            </motion.button>
          )}
        </div>
      </div>
    </header>
  );
}
