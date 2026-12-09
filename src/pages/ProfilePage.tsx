import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  Loader2,
  LogOut,
  Upload,
  UserRound,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export function ProfilePage() {
  const navigate = useNavigate();
  const { session, profile, refreshProfile, signOut } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name ?? '');

  if (!session) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <UserRound className="h-10 w-10 text-cyan-500" />
        <p className="text-slate-500 dark:text-slate-400">
          Войдите, чтобы увидеть свой профиль.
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

  async function handleAvatarChange(file: File) {
    setError(null);
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'png';
      const path = `${session!.user.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      const { error: updErr } = await supabase
        .from('profiles')
        .update({ avatar_url: data.publicUrl })
        .eq('id', session!.user.id);
      if (updErr) throw updErr;
      await refreshProfile();
    } catch {
      setError('Не удалось загрузить фото, попробуйте другое');
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveName() {
    setSavingName(true);
    setError(null);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim() || null })
      .eq('id', session!.user.id);
    if (error) setError('Не удалось сохранить имя');
    else await refreshProfile();
    setSavingName(false);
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
        <h1 className="text-xl font-extrabold">Профиль</h1>
      </div>

      <div className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-cyan-500/5 dark:border-slate-800 dark:bg-slate-900">
        <motion.div
          whileTap={{ scale: 0.95 }}
          onClick={() => fileInputRef.current?.click()}
          className="relative cursor-pointer"
        >
          <div className="h-28 w-28 overflow-hidden rounded-full shadow-[0_0_25px_rgba(6,182,212,0.5)] ring-4 ring-cyan-500/50">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="Аватар"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400 dark:bg-slate-800">
                <UserRound className="h-12 w-12" />
              </span>
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.6)]">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
          </div>
        </motion.div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleAvatarChange(f);
            e.target.value = '';
          }}
        />

        <p className="mt-4 text-lg font-bold">
          {profile?.full_name || 'Без имени'}
        </p>
        <p className="text-sm text-slate-400">{profile?.email}</p>

        <div className="mt-6 w-full space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-xs font-bold uppercase tracking-widest text-slate-400"
            >
              Имя
            </label>
            <div className="flex gap-2">
              <input
                id="name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ваше имя"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 dark:border-slate-700 dark:bg-slate-800"
              />
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleSaveName}
                disabled={savingName}
                className="neon-btn neon-btn-cyan flex items-center justify-center bg-cyan-500 px-4 text-white disabled:opacity-60"
                aria-label="Сохранить имя"
              >
                {savingName ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Upload className="h-5 w-5" />
                )}
              </motion.button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              {error}
            </p>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => signOut().then(() => navigate('/'))}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            Выйти
          </motion.button>
        </div>
      </div>
    </div>
  );
}
