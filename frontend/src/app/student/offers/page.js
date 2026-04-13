'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import PageShell from '@/components/PageShell';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { getUser } from '@/lib/auth';
import {
  EMPLOYMENT_TYPE_LABELS,
  formatCurrencyRange,
  formatDate,
} from '@/lib/ui';

function ComparisonTable({ offers }) {
  const comparableOffers = offers.slice(0, 3);

  return (
    <section className="card overflow-x-auto">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Быстрое сравнение офферов</h3>
          <p className="mt-1 text-sm text-slate-500">Первые три предложения в одном компактном сравнении.</p>
        </div>
      </div>

      <table className="mt-4 min-w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-500">
            <th className="pb-3 pr-4 font-semibold">Критерий</th>
            {comparableOffers.map((offer) => (
              <th key={offer.id} className="pb-3 pr-4 font-semibold text-slate-800">
                {offer.company_name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {[
            ['Роль', (offer) => offer.title],
            ['Формат', (offer) => EMPLOYMENT_TYPE_LABELS[offer.employment_type] || offer.employment_type],
            ['Вилка', (offer) => formatCurrencyRange(offer.salary_from, offer.salary_to)],
            ['Статус', (offer) => <StatusBadge status={offer.status} />],
            ['Получен', (offer) => formatDate(offer.created_at)],
          ].map(([label, render]) => (
            <tr key={label}>
              <td className="py-3 pr-4 font-medium text-slate-700">{label}</td>
              {comparableOffers.map((offer) => (
                <td key={offer.id} className="py-3 pr-4 text-slate-600">
                  {render(offer)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function StudentOffersPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== 'student') {
      router.push('/login');
      return;
    }
    load();
  }, [router]);

  async function load() {
    setLoading(true);
    try {
      const response = await api.get('/students/me/offers');
      setData(response);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function respond(offerId, status) {
    try {
      await api.put(`/offers/${offerId}/status`, { status });
      load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const topSalaryOffer = useMemo(() => {
    if (!data?.offers?.length) return null;
    return [...data.offers].sort((left, right) => (right.salary_to || 0) - (left.salary_to || 0))[0];
  }, [data]);

  if (loading) {
    return <PageShell title="Мои офферы"><p className="text-sm text-slate-500">Загружаем предложения...</p></PageShell>;
  }

  if (error && !data) {
    return <PageShell title="Мои офферы"><p className="text-sm text-rose-700">{error}</p></PageShell>;
  }

  const offers = data?.offers || [];
  const competition = data?.competition || {};

  return (
    <PageShell
      eyebrow="Кабинет студента"
      title="Входящие офферы и их сравнение"
      description="Сохраняйте предложения в статусе “Просматривается”, сравнивайте вилки и переходите к принятию решения без хаоса."
    >
      {error && <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <div className="grid gap-4 md:grid-cols-4">
        <div className="metric-tile">
          <div className="metric-value">{competition.total_offers || 0}</div>
          <div className="metric-label">Всего офферов</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{competition.pending_offers || 0}</div>
          <div className="metric-label">Новые предложения</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{competition.reviewing_offers || 0}</div>
          <div className="metric-label">В работе</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">
            {formatCurrencyRange(competition.salary_min, competition.salary_max)}
          </div>
          <div className="metric-label">Рыночная вилка</div>
        </div>
      </div>

      {topSalaryOffer && (
        <section className="card">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Подсказка</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">
                Самая высокая вилка сейчас у {topSalaryOffer.company_name}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {topSalaryOffer.title} • {formatCurrencyRange(topSalaryOffer.salary_from, topSalaryOffer.salary_to)}
              </p>
            </div>
            <StatusBadge status={topSalaryOffer.status} />
          </div>
        </section>
      )}

      {offers.length > 1 && <ComparisonTable offers={offers} />}

      {offers.length === 0 ? (
        <section className="card text-center">
          <h3 className="text-xl font-semibold text-slate-900">Пока без офферов</h3>
          <p className="mt-3 text-sm text-slate-500">
            Подробный профиль с практиками, сертификатами и навыками заметно повышает шанс на интерес работодателей.
          </p>
        </section>
      ) : (
        <div className="grid gap-4">
          {offers.map((offer) => (
            <section key={offer.id} className="card">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-semibold text-slate-900">{offer.title}</h3>
                    <StatusBadge status={offer.status} />
                    <span className="pill">{EMPLOYMENT_TYPE_LABELS[offer.employment_type] || offer.employment_type}</span>
                  </div>
                  <p className="mt-2 text-base font-medium text-[color:var(--brand-700)]">{offer.company_name}</p>
                  <p className="mt-1 text-sm text-slate-500">{offer.industry} • {offer.company_city}</p>
                  {offer.description && <p className="mt-4 text-sm leading-6 text-slate-600">{offer.description}</p>}
                  <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
                    <span className="pill pill-active">{formatCurrencyRange(offer.salary_from, offer.salary_to)}</span>
                    <span className="pill">Получен {formatDate(offer.created_at)}</span>
                  </div>
                </div>

                <div className="flex min-w-[240px] flex-col gap-2">
                  {offer.status !== 'accepted' && offer.status !== 'rejected' && offer.status !== 'withdrawn' && (
                    <>
                      <button onClick={() => respond(offer.id, 'reviewing')} className="btn-secondary">
                        Отметить как “просматривается”
                      </button>
                      <button onClick={() => respond(offer.id, 'accepted')} className="btn-primary">
                        Принять оффер
                      </button>
                      <button onClick={() => respond(offer.id, 'rejected')} className="btn-danger">
                        Отклонить
                      </button>
                    </>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </PageShell>
  );
}
