'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PageShell from '@/components/PageShell';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { getUser } from '@/lib/auth';
import { EMPLOYMENT_TYPE_LABELS, formatCurrencyRange, formatDate } from '@/lib/ui';

export default function AdminOffersPage() {
  const router = useRouter();
  const [offers, setOffers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [moderationFilter, setModerationFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== 'admin') {
      router.push('/login');
      return;
    }
    load();
  }, [router, statusFilter, moderationFilter]);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (moderationFilter) params.set('moderation_status', moderationFilter);
      const response = await api.get(`/admin/offers?${params.toString()}`);
      setOffers(response.items || []);
    } catch (requestError) {
      alert(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateOffer(id, changes) {
    try {
      await api.put(`/admin/offers/${id}`, changes);
      load();
    } catch (requestError) {
      alert(requestError.message);
    }
  }

  async function deleteOffer(id) {
    if (!confirm('Удалить оффер?')) return;
    try {
      await api.delete(`/admin/offers/${id}`);
      load();
    } catch (requestError) {
      alert(requestError.message);
    }
  }

  return (
    <PageShell
      eyebrow="Админ-панель"
      title="Модерация офферов"
      description="Полный список предложений по студентам: можно быстро просмотреть статус, пометить спорный оффер и удалить запись."
    >
      <div className="flex flex-wrap gap-3">
        {['', 'pending', 'reviewing', 'accepted', 'rejected', 'withdrawn'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={statusFilter === status ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
          >
            {status ? <StatusBadge status={status} /> : 'Все статусы'}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        {['', 'approved', 'review', 'flagged', 'archived'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setModerationFilter(status)}
            className={moderationFilter === status ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
          >
            {status ? <StatusBadge status={status} /> : 'Вся модерация'}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Загружаем офферы...</p>
      ) : (
        <div className="grid gap-4">
          {offers.map((offer) => (
            <section key={offer.id} className="card">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-semibold text-slate-900">{offer.title}</h3>
                    <StatusBadge status={offer.status} />
                    <StatusBadge status={offer.moderation_status} />
                  </div>
                  <p className="mt-2 text-sm font-medium text-[color:var(--brand-700)]">{offer.company_name}</p>
                  <p className="mt-1 text-sm text-slate-500">{offer.first_name} {offer.last_name} • {offer.specialty}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="pill">{EMPLOYMENT_TYPE_LABELS[offer.employment_type] || offer.employment_type}</span>
                    <span className="pill pill-active">{formatCurrencyRange(offer.salary_from, offer.salary_to)}</span>
                    <span className="pill">Создан {formatDate(offer.created_at)}</span>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:min-w-[360px]">
                  <div>
                    <label className="label">Статус оффера</label>
                    <select className="select" value={offer.status} onChange={(e) => updateOffer(offer.id, { status: e.target.value })}>
                      {['pending', 'reviewing', 'accepted', 'rejected', 'withdrawn'].map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Модерация</label>
                    <select className="select" value={offer.moderation_status} onChange={(e) => updateOffer(offer.id, { moderation_status: e.target.value })}>
                      {['approved', 'review', 'flagged', 'archived'].map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                  <button type="button" onClick={() => deleteOffer(offer.id)} className="btn-danger md:col-span-2">
                    Удалить оффер
                  </button>
                </div>
              </div>
            </section>
          ))}

          {offers.length === 0 && (
            <section className="card text-center">
              <h3 className="text-xl font-semibold text-slate-900">Офферы по выбранным фильтрам не найдены</h3>
              <p className="mt-3 text-sm text-slate-500">Попробуйте убрать часть фильтров или обновить демо-данные в разделе студентов.</p>
            </section>
          )}
        </div>
      )}
    </PageShell>
  );
}
