'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import BrandMark from '@/components/BrandMark';
import { api } from '@/lib/api';
import { DEMO_MODE, roleHome, saveAuth } from '@/lib/auth';
import { READINESS_OPTIONS } from '@/lib/ui';

const STUDENT_PLACEHOLDERS = [
  'Информационные системы и программирование',
  'Сетевое и системное администрирование',
  'Автоматизация технологических процессов',
  'Дизайн по отраслям',
  'Операционная деятельность в логистике',
];

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    institution: '',
    specialty: '',
    course: '',
    city: '',
    bio: '',
    readiness_status: 'open',
    company_name: '',
    industry: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const specialtyExample = useMemo(
    () => STUDENT_PLACEHOLDERS[Math.floor(Math.random() * STUDENT_PLACEHOLDERS.length)],
    []
  );

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const payload = role === 'student'
      ? {
          email: form.email,
          password: form.password,
          role,
          first_name: form.first_name,
          last_name: form.last_name,
          institution: form.institution,
          specialty: form.specialty,
          course: form.course ? Number(form.course) : undefined,
          city: form.city || undefined,
          bio: form.bio || undefined,
          readiness_status: form.readiness_status,
        }
      : {
          email: form.email,
          password: form.password,
          role,
          company_name: form.company_name,
          industry: form.industry || undefined,
          city: form.city || undefined,
          description: form.description || undefined,
        };

    try {
      const data = await api.post('/auth/register', payload);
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
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="card h-fit">
          <BrandMark href="/login" />
          <div className="mt-8 space-y-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Регистрация</p>
              <h1 className="mt-3 text-3xl font-bold text-slate-900">Создать профиль в ПрофКонтур</h1>
              <p className="mt-3 text-sm text-slate-600">
                {DEMO_MODE
                  ? 'В demo mode регистрация создает mock-профиль только в браузере, без сервера и базы.'
                  : 'Мы оставляем регистрацию короткой, а подробный профиль можно докрутить уже внутри кабинета.'}
              </p>
            </div>

            <div className="grid gap-3">
              <div className="soft-card">
                <div className="font-semibold text-slate-900">Для студентов СПО</div>
                <p className="mt-2 text-sm text-slate-600">
                  После входа можно добавить практики, достижения, сертификаты, навыки и настроить готовность к предложениям.
                </p>
              </div>
              <div className="soft-card">
                <div className="font-semibold text-slate-900">Для работодателей</div>
                <p className="mt-2 text-sm text-slate-600">
                  В каталоге сразу доступны насыщенные профили, фильтры по СПО-специальностям и агрегированная конкуренция по офферам.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="mb-5 flex gap-2 rounded-[24px] bg-slate-100/80 p-2">
            {['student', 'employer'].map((currentRole) => (
              <button
                key={currentRole}
                type="button"
                onClick={() => setRole(currentRole)}
                className={role === currentRole ? 'btn-primary flex-1' : 'btn-secondary flex-1'}
              >
                {currentRole === 'student' ? 'Я студент СПО' : 'Я работодатель'}
              </button>
            ))}
          </div>

          {error && <div className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" required value={form.email} onChange={(e) => setField('email', e.target.value)} />
              </div>
              <div>
                <label className="label">Пароль</label>
                <input className="input" type="password" required minLength={6} value={form.password} onChange={(e) => setField('password', e.target.value)} />
              </div>
            </div>

            {role === 'student' ? (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="label">Имя</label>
                    <input className="input" required value={form.first_name} onChange={(e) => setField('first_name', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Фамилия</label>
                    <input className="input" required value={form.last_name} onChange={(e) => setField('last_name', e.target.value)} />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="label">Учебное заведение</label>
                    <input className="input" value={form.institution} onChange={(e) => setField('institution', e.target.value)} placeholder="Например, колледж автоматизации" />
                  </div>
                  <div>
                    <label className="label">Специальность СПО</label>
                    <input className="input" value={form.specialty} onChange={(e) => setField('specialty', e.target.value)} placeholder={specialtyExample} />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="label">Курс</label>
                    <input className="input" type="number" min={1} max={4} value={form.course} onChange={(e) => setField('course', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Город</label>
                    <input className="input" value={form.city} onChange={(e) => setField('city', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Готовность</label>
                    <select className="select" value={form.readiness_status} onChange={(e) => setField('readiness_status', e.target.value)}>
                      {READINESS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label">Коротко о себе</label>
                  <textarea className="textarea" rows={4} value={form.bio} onChange={(e) => setField('bio', e.target.value)} placeholder="Расскажите о сильных сторонах, практике и интересующей траектории." />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="label">Компания</label>
                  <input className="input" required value={form.company_name} onChange={(e) => setField('company_name', e.target.value)} />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="label">Отрасль</label>
                    <input className="input" value={form.industry} onChange={(e) => setField('industry', e.target.value)} placeholder="ИТ, производство, логистика..." />
                  </div>
                  <div>
                    <label className="label">Город</label>
                    <input className="input" value={form.city} onChange={(e) => setField('city', e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="label">Краткое описание</label>
                  <textarea className="textarea" rows={4} value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Какие задачи, какой формат и для каких специальностей СПО подходите." />
                </div>
              </>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Создаем профиль...' : 'Создать кабинет'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Уже есть аккаунт?{' '}
            <Link href="/login" className="font-semibold text-slate-900 hover:text-[color:var(--brand-700)]">
              Войти
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
