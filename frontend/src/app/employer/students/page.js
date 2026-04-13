'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/Avatar';
import PageShell from '@/components/PageShell';
import { api } from '@/lib/api';
import { getUser } from '@/lib/auth';
import {
  EMPLOYMENT_TYPE_LABELS,
  INTEREST_LABELS,
  READINESS_LABELS,
  formatCurrencyRange,
} from '@/lib/ui';

function OfferModal({ student, onClose, onSent }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    salary_from: '',
    salary_to: '',
    employment_type: 'internship',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/offers', {
        student_id: student.id,
        title: form.title,
        description: form.description || undefined,
        salary_from: form.salary_from ? Number(form.salary_from) : undefined,
        salary_to: form.salary_to ? Number(form.salary_to) : undefined,
        employment_type: form.employment_type,
      });
      onSent();
    } catch (requestError) {
      setError(requestError.message);
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={student.full_name} src={student.photo_url} size="md" />
            <div>
              <h2 className="text-xl font-bold text-slate-900">Оффер для {student.full_name}</h2>
              <p className="mt-1 text-sm text-slate-500">{student.specialty} • {student.institution}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn-secondary btn-sm">Закрыть</button>
        </div>

        {error && <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
          <div>
            <label className="label">Название роли</label>
            <input className="input" required value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="Например, Стажер frontend-команды" />
          </div>
          <div>
            <label className="label">Описание предложения</label>
            <textarea className="textarea" rows={4} value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Коротко опишите задачи, формат адаптации и ожидания от студента." />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="label">Формат</label>
              <select className="select" value={form.employment_type} onChange={(e) => setField('employment_type', e.target.value)}>
                {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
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
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Предпросмотр</div>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <div><strong className="text-slate-900">{form.title || 'Название роли'}</strong></div>
              <div>{EMPLOYMENT_TYPE_LABELS[form.employment_type]}</div>
              <div>{formatCurrencyRange(form.salary_from ? Number(form.salary_from) : null, form.salary_to ? Number(form.salary_to) : null)}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Отправляем...' : 'Отправить оффер'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CompetitionModal({ student, onClose }) {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api.get(`/offers/student/${student.id}`).then(setSummary).catch(() => setSummary({ total_offers: 0 }));
  }, [student.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Конкуренция за студента</h2>
            <p className="mt-1 text-sm text-slate-500">{student.full_name}</p>
          </div>
          <button type="button" onClick={onClose} className="btn-secondary btn-sm">Закрыть</button>
        </div>

        {!summary ? (
          <p className="mt-6 text-sm text-slate-500">Собираем конкурентную сводку...</p>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="metric-tile">
                <div className="metric-value">{summary.total_offers}</div>
                <div className="metric-label">Офферов от других работодателей</div>
              </div>
              <div className="metric-tile">
                <div className="metric-value">{INTEREST_LABELS[summary.interest_level]}</div>
                <div className="metric-label">Уровень интереса</div>
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Вилка конкурентных предложений</div>
              <div className="mt-2 text-lg font-semibold text-slate-900">
                {formatCurrencyRange(summary.salary_min, summary.salary_max)}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="soft-card">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Роли</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {summary.role_tracks?.length ? summary.role_tracks.map((role) => (
                    <span key={role} className="pill">{role}</span>
                  )) : <span className="text-sm text-slate-500">Пока без других офферов</span>}
                </div>
              </div>
              <div className="soft-card">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Тип занятости</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {summary.employment_types?.length ? summary.employment_types.map((type) => (
                    <span key={type} className="pill">{EMPLOYMENT_TYPE_LABELS[type] || type}</span>
                  )) : <span className="text-sm text-slate-500">Пока без активности</span>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CompareTray({ students, onRemove }) {
  return (
    <section className="card">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Быстрое сравнение кандидатов</h3>
          <p className="mt-1 text-sm text-slate-500">До трех студентов в одном срезе.</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {students.map((student) => (
          <div key={student.id} className="soft-card">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={student.full_name} src={student.photo_url} size="sm" />
                <div>
                  <div className="font-semibold text-slate-900">{student.full_name}</div>
                  <div className="text-xs text-slate-500">{student.specialty}</div>
                </div>
              </div>
              <button type="button" onClick={() => onRemove(student.id)} className="btn-secondary btn-sm">Убрать</button>
            </div>
            <div className="mt-4 grid gap-2 text-sm text-slate-600">
              <div className="flex items-center justify-between"><span>Курс</span><strong className="text-slate-900">{student.course}</strong></div>
              <div className="flex items-center justify-between"><span>Средний балл</span><strong className="text-slate-900">{student.gpa || '—'}</strong></div>
              <div className="flex items-center justify-between"><span>Офферы</span><strong className="text-slate-900">{student.competition.total_offers}</strong></div>
              <div className="flex items-center justify-between"><span>Интерес</span><strong className="text-slate-900">{INTEREST_LABELS[student.interest_level]}</strong></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function EmployerStudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({
    search: '',
    specialty: '',
    course: '',
    gpa_min: '',
    skill: '',
    readiness_status: '',
  });
  const [loading, setLoading] = useState(false);
  const [offerTarget, setOfferTarget] = useState(null);
  const [competitionTarget, setCompetitionTarget] = useState(null);
  const [compareIds, setCompareIds] = useState([]);

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== 'employer') {
      router.push('/login');
      return;
    }
    load();
  }, [router]);

  const comparedStudents = useMemo(
    () => students.filter((student) => compareIds.includes(student.id)),
    [students, compareIds]
  );

  const summary = useMemo(() => ({
    open: students.filter((student) => student.readiness_status === 'open').length,
    strong: students.filter((student) => Number(student.gpa || 0) >= 4.5).length,
    competed: students.filter((student) => student.competition.total_offers > 0).length,
  }), [students]);

  function setFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  async function load(nextFilters = filters) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(nextFilters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      const response = await api.get(`/students?${params.toString()}`);
      setStudents(response.items || []);
      setTotal(response.total || 0);
    } catch (requestError) {
      alert(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    load();
  }

  function toggleCompare(studentId) {
    setCompareIds((current) => {
      if (current.includes(studentId)) {
        return current.filter((id) => id !== studentId);
      }
      if (current.length >= 3) {
        return [...current.slice(1), studentId];
      }
      return [...current, studentId];
    });
  }

  return (
    <PageShell
      eyebrow="Кабинет работодателя"
      title={`Каталог студентов СПО — ${total}`}
      description="Подбирайте кандидатов по специальности, курсу, среднему баллу, навыкам и готовности к предложениям. Конкуренция показывается агрегированно и без раскрытия приватных деталей компаний."
      actions={<Link href="/employer/offers" className="btn-secondary">Мои офферы</Link>}
    >
      <div className="grid gap-4 md:grid-cols-3">
        <div className="metric-tile">
          <div className="metric-value">{total}</div>
          <div className="metric-label">Студентов в выдаче</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{summary.open}</div>
          <div className="metric-label">Открыты к предложениям</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{summary.competed}</div>
          <div className="metric-label">Уже в конкуренции</div>
        </div>
      </div>

      <form onSubmit={handleSearch} className="card grid gap-4 lg:grid-cols-[1.2fr_repeat(5,minmax(0,1fr))]">
        <div>
          <label className="label">Поиск по имени, колледжу или специальности</label>
          <input className="input" value={filters.search} onChange={(e) => setFilter('search', e.target.value)} placeholder="Например, ИСиП или Сергеева" />
        </div>
        <div>
          <label className="label">Специальность</label>
          <input className="input" value={filters.specialty} onChange={(e) => setFilter('specialty', e.target.value)} placeholder="Автоматизация" />
        </div>
        <div>
          <label className="label">Курс</label>
          <input className="input" type="number" min={1} max={4} value={filters.course} onChange={(e) => setFilter('course', e.target.value)} />
        </div>
        <div>
          <label className="label">Средний балл от</label>
          <input className="input" type="number" min={2} max={5} step="0.1" value={filters.gpa_min} onChange={(e) => setFilter('gpa_min', e.target.value)} />
        </div>
        <div>
          <label className="label">Навык</label>
          <input className="input" value={filters.skill} onChange={(e) => setFilter('skill', e.target.value)} placeholder="React, PLC, 1С" />
        </div>
        <div>
          <label className="label">Готовность</label>
          <select className="select" value={filters.readiness_status} onChange={(e) => setFilter('readiness_status', e.target.value)}>
            <option value="">Любая</option>
            {Object.entries(READINESS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-full flex flex-wrap gap-3">
          <button type="submit" className="btn-primary">Обновить выдачу</button>
          <button
            type="button"
            onClick={() => {
              const reset = { search: '', specialty: '', course: '', gpa_min: '', skill: '', readiness_status: '' };
              setFilters(reset);
              load(reset);
            }}
            className="btn-secondary"
          >
            Сбросить фильтры
          </button>
        </div>
      </form>

      {comparedStudents.length >= 2 && (
        <CompareTray
          students={comparedStudents}
          onRemove={(studentId) => setCompareIds((current) => current.filter((id) => id !== studentId))}
        />
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Собираем каталог студентов...</p>
      ) : students.length === 0 ? (
        <section className="card text-center">
          <h3 className="text-xl font-semibold text-slate-900">По этим фильтрам пока пусто</h3>
          <p className="mt-3 text-sm text-slate-500">
            Попробуйте убрать часть фильтров или снизить минимальный средний балл.
          </p>
        </section>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {students.map((student) => {
            const compared = compareIds.includes(student.id);
            return (
              <section key={student.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-4">
                    <Avatar name={student.full_name} src={student.photo_url} size="lg" />
                    <div>
                      <div className="flex flex-wrap gap-2">
                        <span className="badge bg-sky-100 text-sky-800">{READINESS_LABELS[student.readiness_status]}</span>
                        <span className="badge bg-orange-100 text-orange-800">{INTEREST_LABELS[student.interest_level]}</span>
                      </div>
                      <h3 className="mt-3 text-xl font-semibold text-slate-900">{student.full_name}</h3>
                      <p className="mt-1 text-sm font-medium text-[color:var(--brand-700)]">{student.specialty}</p>
                      <p className="mt-1 text-sm text-slate-500">{student.institution}</p>
                      <p className="mt-3 text-sm text-slate-600">{student.bio}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => toggleCompare(student.id)} className={compared ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}>
                    {compared ? 'В сравнении' : 'Сравнить'}
                  </button>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-4">
                  <div className="soft-card">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Курс</div>
                    <div className="mt-2 text-lg font-semibold text-slate-900">{student.course || '—'}</div>
                  </div>
                  <div className="soft-card">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Средний балл</div>
                    <div className="mt-2 text-lg font-semibold text-slate-900">{student.gpa || '—'}</div>
                  </div>
                  <div className="soft-card">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Офферы</div>
                    <div className="mt-2 text-lg font-semibold text-slate-900">{student.competition.total_offers}</div>
                  </div>
                  <div className="soft-card">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Вилка</div>
                    <div className="mt-2 text-sm font-semibold text-slate-900">
                      {formatCurrencyRange(student.competition.salary_min, student.competition.salary_max)}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {student.skills.slice(0, 6).map((skill) => (
                    <span key={skill} className="pill">{skill}</span>
                  ))}
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
                  <div className="rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-4">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Конкурентная сводка</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(student.competition.role_tracks || []).slice(0, 2).map((role) => (
                        <span key={role} className="pill pill-active">{role}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/employer/students/${student.id}`} className="btn-secondary btn-sm">Профиль</Link>
                    <button type="button" onClick={() => setCompetitionTarget(student)} className="btn-secondary btn-sm">Конкуренция</button>
                    <button type="button" onClick={() => setOfferTarget(student)} className="btn-primary btn-sm">Отправить оффер</button>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {offerTarget && (
        <OfferModal
          student={offerTarget}
          onClose={() => setOfferTarget(null)}
          onSent={() => {
            setOfferTarget(null);
            load();
          }}
        />
      )}

      {competitionTarget && (
        <CompetitionModal student={competitionTarget} onClose={() => setCompetitionTarget(null)} />
      )}
    </PageShell>
  );
}
