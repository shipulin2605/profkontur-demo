'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PageShell from '@/components/PageShell';
import StatusBadge from '@/components/StatusBadge';
import StudentFormFields from '@/components/student/StudentFormFields';
import StudentProfileSections from '@/components/student/StudentProfileSections';
import { api } from '@/lib/api';
import { getUser } from '@/lib/auth';
import { buildStudentForm, formatCurrencyRange, serializeStudentForm } from '@/lib/ui';

function OfferSnapshot({ offers }) {
  return (
    <section className="card">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Входящие офферы</h3>
          <p className="mt-1 text-sm text-slate-500">Короткий срез по последним предложениям.</p>
        </div>
        <Link href="/student/offers" className="btn-secondary btn-sm">Открыть сравнение</Link>
      </div>

      {offers.length ? (
        <div className="mt-4 space-y-3">
          {offers.slice(0, 3).map((offer) => (
            <div key={offer.id} className="soft-card">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-900">{offer.title}</span>
                <StatusBadge status={offer.status} />
              </div>
              <p className="mt-1 text-sm font-medium text-[color:var(--brand-700)]">{offer.company_name}</p>
              <p className="mt-2 text-sm text-slate-600">{formatCurrencyRange(offer.salary_from, offer.salary_to)}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">Пока нет входящих предложений. Хорошо заполненный профиль ускорит отклик работодателей.</p>
      )}
    </section>
  );
}

export default function StudentProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [offersData, setOffersData] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
      const [profileResponse, offersResponse] = await Promise.all([
        api.get('/students/me'),
        api.get('/students/me/offers'),
      ]);

      setProfile(profileResponse);
      setOffersData(offersResponse);
      setForm(buildStudentForm(profileResponse));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const updated = await api.put('/students/me', serializeStudentForm(form));
      setProfile(updated);
      setForm(buildStudentForm(updated));
      setSuccess('Профиль обновлен. Работодатели увидят изменения сразу.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <PageShell title="Мой профиль"><p className="text-sm text-slate-500">Загружаем профиль...</p></PageShell>;
  }

  if (error && !profile) {
    return <PageShell title="Мой профиль"><p className="text-sm text-rose-700">{error}</p></PageShell>;
  }

  return (
    <PageShell
      eyebrow="Кабинет студента"
      title="Профиль и готовность к предложениям"
      description="Здесь видно, как ваш профиль выглядит для работодателей, и можно сразу обновить данные по практике, навыкам и достижениям."
    >
      {success && <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</div>}
      {error && <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      {profile && (
        <StudentProfileSections
          student={profile}
          actions={<Link href="/student/offers" className="btn-primary">Сравнить офферы</Link>}
          sidebar={
            <section className="card">
              <h3 className="text-lg font-semibold text-slate-900">Позиция на рынке</h3>
              <p className="mt-4 text-sm text-slate-600">
                Сейчас по профилю видна вилка {formatCurrencyRange(profile.salary_min, profile.salary_max)}. Чем подробнее заполнены практики и достижения, тем проще работодателю сделать сильный оффер.
              </p>
              <div className="mt-4 soft-card">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Статус видимости</div>
                <div className="mt-2 text-sm font-semibold text-slate-900">
                  {profile.is_visible ? 'Профиль открыт работодателям' : 'Профиль скрыт от каталога'}
                </div>
              </div>
            </section>
          }
          footer={<OfferSnapshot offers={offersData?.offers || []} />}
        />
      )}

      <section className="card">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Редактирование профиля</h2>
            <p className="mt-2 text-sm text-slate-600">
              Данные из этой формы сразу влияют на карточку в каталоге работодателя и на сравнение по кандидатам.
            </p>
          </div>
        </div>

        {form && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <StudentFormFields form={form} setField={setField} />
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Сохраняем...' : 'Сохранить изменения'}
              </button>
              <button type="button" onClick={() => setForm(buildStudentForm(profile))} className="btn-secondary">
                Вернуть текущие значения
              </button>
            </div>
          </form>
        )}
      </section>
    </PageShell>
  );
}
