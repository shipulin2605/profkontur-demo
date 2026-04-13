'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BrandMark from '@/components/BrandMark';
import { DEMO_MODE, getUser, roleHome } from '@/lib/auth';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const user = getUser();
    if (user) {
      router.replace(roleHome(user.role));
    }
  }, [router]);

  return (
    <main className="min-h-screen px-4 py-8 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="card relative overflow-hidden">
          <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-[radial-gradient(circle_at_top_right,rgba(240,140,82,0.22),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(74,159,177,0.18),transparent_48%)] lg:block" />
          <div className="relative space-y-8">
            <BrandMark href="/" />
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                Демо-витрина платформы
              </p>
              <h1 className="mt-4 text-4xl font-bold leading-tight text-slate-900 lg:text-5xl">
                Публичный frontend-only demo для ПрофКонтура без backend, базы и Docker.
              </h1>
              <p className="mt-4 text-base text-slate-600">
                Откройте логин, выберите роль и посмотрите полный пользовательский путь на mock data:
                каталог студентов, офферы, сравнение предложений и админку.
              </p>
              {DEMO_MODE && (
                <div className="mt-5 inline-flex rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
                  Demo mode активен
                </div>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  title: 'Студент',
                  text: 'Профиль, редактирование, входящие офферы и сравнение предложений.',
                },
                {
                  title: 'Работодатель',
                  text: 'Каталог СПО-студентов, фильтры, конкурентная сводка и отправка офферов.',
                },
                {
                  title: 'Администратор',
                  text: 'Управление студентами, пользователями, офферами и сброс демо-данных.',
                },
              ].map((item) => (
                <div key={item.title} className="soft-card">
                  <div className="font-semibold text-slate-900">{item.title}</div>
                  <p className="mt-2 text-sm text-slate-600">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Быстрый старт</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">Открыть демо</h2>
            <p className="mt-3 text-sm text-slate-600">
              Демо-режим хранит все действия только в браузере через localStorage. Можно свободно отправлять офферы,
              менять статусы и редактировать данные без сервера.
            </p>
          </div>

          <div className="mt-8 grid gap-3">
            <Link href="/login" className="btn-primary text-center">
              Перейти ко входу
            </Link>
            <Link href="/register" className="btn-secondary text-center">
              Открыть регистрацию
            </Link>
          </div>

          <div className="mt-8 rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-5 text-sm text-slate-600">
            <div className="font-semibold text-slate-900">Что отключено в demo mode</div>
            <ul className="mt-3 space-y-2">
              <li>Нет запросов к backend API и Postgres.</li>
              <li>Нет зависимости от Docker и реальной авторизации.</li>
              <li>Все роли и сценарии работают на встроенных mock data.</li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
