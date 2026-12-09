import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

type TooltipProps = {
  text: string;
  children: React.ReactNode;
};

export function Tooltip({ text, children }: TooltipProps) {
  const { theme } = useTheme();
  const { session } = useAuth();

  // On touch devices there is no hover; long-press would be complex, so on
  // mobile we show the hint only when a user is signed in and taps the icon
  // — handled by parent. Here we use pure CSS hover for desktop.
  if (!session) return <span className="cursor-default">{children}</span>;

  return (
    <span className="group relative inline-flex cursor-help">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute right-0 top-6 z-30 w-52 rounded-xl px-3 py-2 text-left text-xs font-medium leading-snug shadow-lg transition-all duration-200 sm:group-hover:opacity-100 sm:group-hover:visible sm:opacity-0 sm:invisible ${
          theme === 'dark'
            ? 'bg-slate-800 text-slate-100 ring-1 ring-cyan-500/40'
            : 'bg-white text-slate-700 ring-1 ring-cyan-500/30'
        }`}
      >
        {text}
      </span>
    </span>
  );
}
