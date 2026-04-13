'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/Avatar';
import PageShell from '@/components/PageShell';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { getUser } from '@/lib/auth';
import { EMPLOYMENT_TYPE_LABELS, READINESS_LABELS, formatCurrencyRange, formatDate } from '@/lib/ui';

export default function EmployerOffersPage() {
  const router = useRouter();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== 'employer') {
      router.push('/login');
      return;
    }
    load();
  }, [router]);

  async function load() {
    try {
      const response = await api.get('/offers');
      setOffers(response);
    } catch (requestError) {
      alert(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function withdraw(id) {
    if (!confirm('Отозвать оффер?')) return;
    try {
      await api.put(`/offers/${id}/withdraw`, {});
      load();
    } catch (requestError) {
      alert(requestError.message);
    }
  }

  const stats = useMemo(() => ({
    active: offers.filter((offer) => ['pending', 'reviewing'].includes(offer.status)).length,
    accepted: offers.filter((offer) => offer.status === 'accepted').length,
    reviewing: offers.filter((offer) => offer.status === 'reviewing').length,
  }), [offers]);

  if (loading) {
    return <PageShell title="Мои офферы"><p className="text-sm text-slate-500">Загружаем предложения...</p></PageShell>;
  }

  return (
    <PageShell
      eyebrow="Кабинет работодателя"
      title="Отправленные офферы"
      description="Здесь видно, какие предложения еще активны, что уже просматривается студентами и где есть шанс усилить предложение."
      actions={<Link href="/employer/students" className="btn-secondary">Вернуться к подбору</Link>}
    >
      <div className="grid gap-4 md:grid-cols-3">
        <div className="metric-tile">
          <div className="metric-value">{offers.length}</div>
          <div className="metric-label">Всего офферов</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{stats.active}</div>
          <div className="metric-label">Активны</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{stats.reviewing}</div>
          <div className="metric-label">Просматриваются</div>
        </div>
      </div>

      {offers.length === 0 ? (
        <section className="card text-center">
          <h3 className="text-xl font-semibold text-slate-900">У вас пока нет офферов</h3>
          <p className="mt-3 text-sm text-slate-500">
            Перейдите в каталог студентов и отправьте первое предложение кандидату, который подходит под ваш профиль практики.
          </p>
        </section>
      ) : (
        <div className="grid gap-4">
          {offers.map((offer) => (
            <section key={offer.id} className="card">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex gap-4">
                  <Avatar name={`${offer.last_name} ${offer.first_name}`} src={offer.photo_url} size="md" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-semibold text-slate-900">{offer.title}</h3>
                      <StatusBadge status={offer.status} />
                    </div>
                    <p className="mt-2 text-sm font-medium text-[color:var(--brand-700)]">
                      {offer.first_name} {offer.last_name}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {offer.specialty} • {offer.student_city}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="pill">{EMPLOYMENT_TYPE_LABELS[offer.employment_type] || offer.employment_type}</span>
                      <span className="pill">{READINESS_LABELS[offer.readiness_status] || 'Статус не указан'}</span>
                      <span className="pill pill-active">{formatCurrencyRange(offer.salary_from, offer.salary_to)}</span>
                      <span className="pill">Отправлен {formatDate(offer.created_at)}</span>
                    </div>
                  </div>
                </div>
                {['pending', 'reviewing'].includes(offer.status) && (
                  <button onClick={() => withdraw(offer.id)} className="btn-danger">Отозвать</button>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </PageShell>
  );
}
