'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PageShell from '@/components/PageShell';
import StudentProfileSections from '@/components/student/StudentProfileSections';
import { api } from '@/lib/api';
import { getUser } from '@/lib/auth';
import { EMPLOYMENT_TYPE_LABELS, formatCurrencyRange } from '@/lib/ui';

function OfferComposer({ student, onSent }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    employment_type: 'internship',
    salary_from: '',
    salary_to: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/offers', {
        student_id: student.id,
        title: form.title,
        description: form.description || undefined,
        employment_type: form.employment_type,
        salary_from: form.salary_from ? Number(form.salary_from) : undefined,
        salary_to: form.salary_to ? Number(form.salary_to) : undefined,
      });
      setSuccess('Оффер отправлен. Карточка кандидата обновит конкуренцию после перезагрузки.');
      onSent();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <h3 className="text-lg font-semibold text-slate-900">Сделать предложение</h3>
      <p className="mt-2 text-sm text-slate-600">
        Полезнее всего конкретная роль, понятный формат и прозрачная компенсация.
      </p>

      {error && <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {success && <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</div>}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="label">Роль</label>
          <input className="input" value={form.title} onChange={(e) => setField('title', e.target.value)} required />
        </div>
        <div>
          <label className="label">Описание</label>
          <textarea className="textarea" rows={4} value={form.description} onChange={(e) => setField('description', e.target.value)} />
        </div>
        <div>
          <label className="label">Тип занятости</label>
          <select className="select" value={form.employment_type} onChange={(e) => setField('employment_type', e.target.value)}>
            {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Зарплата от</label>
            <input className="input" type="number" value={form.salary_from} onChange={(e) => setField('salary_from', e.target.value)} />
          </div>
          <div>
            <label className="label">Зарплата до</label>
            <input className="input" type="number" value={form.salary_to} onChange={(e) => setField('salary_to', e.target.value)} />
          </div>
        </div>

        <div className="soft-card">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Предпросмотр оффера</div>
          <div className="mt-3 text-sm text-slate-600">
            <div className="font-semibold text-slate-900">{form.title || 'Название роли'}</div>
            <div className="mt-1">{EMPLOYMENT_TYPE_LABELS[form.employment_type]}</div>
            <div className="mt-1">{formatCurrencyRange(form.salary_from ? Number(form.salary_from) : null, form.salary_to ? Number(form.salary_to) : null)}</div>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Отправляем...' : 'Отправить оффер'}
        </button>
      </form>
    </section>
  );
}

export default function EmployerStudentProfilePageClient({ studentId }) {
  const router = useRouter();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== 'employer') {
      router.push('/login');
      return;
    }
    load();
  }, [router, studentId]);

  async function load() {
    setLoading(true);
    try {
      const response = await api.get(`/students/${studentId}`);
      setStudent(response);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <PageShell title="Профиль студента"><p className="text-sm text-slate-500">Загружаем профиль...</p></PageShell>;
  }

  if (!student) {
    return <PageShell title="Профиль студента"><p className="text-sm text-rose-700">{error || 'Студент не найден'}</p></PageShell>;
  }

  return (
    <PageShell
      eyebrow="Каталог работодателя"
      title={student.full_name}
      description="Подробный профиль студента СПО с блоками по образованию, практике, достижениям и конкурентной активности."
      actions={<Link href="/employer/students" className="btn-secondary">Назад к каталогу</Link>}
    >
      {error && <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      <StudentProfileSections
        student={student}
        actions={<Link href="/employer/students" className="btn-secondary">Вернуться</Link>}
        sidebar={<OfferComposer student={student} onSent={load} />}
      />
    </PageShell>
  );
}
