'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import BrandMark from '@/components/BrandMark';
import { DEMO_LOGIN_SHORTCUTS } from '@/lib/demoData';
import { api } from '@/lib/api';
import { DEMO_MODE, roleHome, saveAuth } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.post('/auth/login', form);
      saveAuth(data.token, data.user);
      router.push(roleHome(data.user.role));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function signInWithAccount(account) {
    setForm({ email: account.email, password: account.password });
    if (!DEMO_MODE) return;

    setError('');
    setLoading(true);
    try {
      const data = await api.post('/auth/login', {
        email: account.email,
        password: account.password,
      });
      saveAuth(data.token, data.user);
      router.push(roleHome(data.user.role));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-4 py-8 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="card relative overflow-hidden">
          <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-[radial-gradient(circle_at_top_right,rgba(240,140,82,0.22),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(74,159,177,0.18),transparent_45%)] lg:block" />
          <div className="relative flex h-full flex-col justify-between gap-8 p-2 lg:p-6">
            <div className="space-y-8">
              <BrandMark href="/login" />
              <div className="max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Сильный MVP для колледжей и работодателей
                </p>
                <h1 className="mt-4 text-4xl font-bold leading-tight text-slate-900 lg:text-5xl">
                  Платформа, где сильные студенты СПО получают не просто отклики, а реальные офферы.
                </h1>
                <p className="mt-4 text-base text-slate-600">
                  Внутри уже есть насыщенные профили, конкурентная аналитика по кандидатам и рабочая админка для управления тестовыми данными.
                </p>
                {DEMO_MODE && (
                  <div className="mt-5 inline-flex rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
                    Demo mode: frontend-only, без backend и базы
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {DEMO_LOGIN_SHORTCUTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => signInWithAccount(account)}
                  className="soft-card text-left transition hover:-translate-y-1"
                >
                  <div className="text-sm font-semibold text-slate-900">{account.title}</div>
                  <p className="mt-2 text-sm text-slate-600">{account.hint}</p>
                  <div className="mt-4 text-xs text-slate-500">
                    <div>{account.email}</div>
                    <div>{account.password}</div>
                  </div>
                  {DEMO_MODE && <div className="mt-4 text-xs font-semibold text-[color:var(--brand-700)]">Одним кликом</div>}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="card flex items-center justify-center p-2 lg:p-6">
          <div className="w-full max-w-md rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-[0_24px_60px_rgba(16,40,52,0.10)]">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Вход в систему</p>
              <h2 className="mt-3 text-2xl font-bold text-slate-900">Продолжить в ПрофКонтур</h2>
              <p className="mt-2 text-sm text-slate-600">
                {DEMO_MODE
                  ? 'Используйте быстрый вход по роли или войдите тестовым аккаунтом. Все действия выполняются только на mock data в браузере.'
                  : 'Используйте тестовый аккаунт или свой локальный профиль, если уже регистрировались.'}
              </p>
            </div>

            {error && <div className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email</label>
                <input
                  className="input"
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                />
              </div>
              <div>
                <label className="label">Пароль</label>
                <input
                  className="input"
                  type="password"
                  required
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Входим...' : 'Открыть кабинет'}
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 text-sm text-slate-600">
              <div className="font-semibold text-slate-800">Что доступно после входа</div>
              <ul className="mt-2 space-y-2">
                <li>Работодатель видит фильтруемый каталог студентов СПО и конкуренцию по офферам.</li>
                <li>Студент сравнивает входящие предложения и обновляет профиль без лишних шагов.</li>
                <li>Администратор управляет данными, пользователями и модерацией офферов.</li>
              </ul>
            </div>

            <p className="mt-6 text-center text-sm text-slate-500">
              Нет аккаунта?{' '}
              <Link href="/register" className="font-semibold text-slate-900 hover:text-[color:var(--brand-700)]">
                Зарегистрироваться
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
