'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/Avatar';
import PageShell from '@/components/PageShell';
import StudentFormFields from '@/components/student/StudentFormFields';
import { api } from '@/lib/api';
import { getUser } from '@/lib/auth';
import { buildStudentForm, formatCurrencyRange, serializeStudentForm } from '@/lib/ui';

function StudentModal({ title, form, setForm, onClose, onSubmit, loading, showPasswordField }) {
  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="card max-h-[92vh] w-full max-w-5xl overflow-y-auto">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} className="btn-secondary btn-sm">Закрыть</button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
          className="mt-6 space-y-6"
        >
          <StudentFormFields
            form={form}
            setField={setField}
            showAdminFields
            showPasswordField={showPasswordField}
          />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Сохраняем...' : 'Сохранить'}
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

export default function AdminStudentsPage() {
  const router = useRouter();
  const [overview, setOverview] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalState, setModalState] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== 'admin') {
      router.push('/login');
      return;
    }
    load();
  }, [router]);

  async function load() {
    setLoading(true);
    try {
      const [overviewResponse, studentsResponse] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/students'),
      ]);
      setOverview(overviewResponse);
      setStudents(studentsResponse.items || []);
    } catch (requestError) {
      alert(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function refreshDemoData() {
    setSaving(true);
    try {
      await api.post('/admin/refresh-demo-data', {});
      await load();
    } catch (requestError) {
      alert(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function createStudent() {
    setSaving(true);
    try {
      await api.post('/admin/students', serializeStudentForm(form));
      setModalState(null);
      setForm(null);
      await load();
    } catch (requestError) {
      alert(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateStudent() {
    setSaving(true);
    try {
      await api.put(`/admin/students/${modalState.student.id}`, serializeStudentForm(form));
      setModalState(null);
      setForm(null);
      await load();
    } catch (requestError) {
      alert(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteStudent(studentId) {
    if (!confirm('Удалить студента и связанный аккаунт?')) return;
    try {
      await api.delete(`/admin/students/${studentId}`);
      load();
    } catch (requestError) {
      alert(requestError.message);
    }
  }

  return (
    <PageShell
      eyebrow="Админ-панель"
      title="Студенты и демо-данные"
      description="Реальное управление профилями студентов СПО: создание, редактирование, удаление, контроль видимости и обновление локального демо-набора."
      actions={
        <>
          <button
            type="button"
            onClick={() => {
              setForm(buildStudentForm());
              setModalState({ type: 'create' });
            }}
            className="btn-primary"
          >
            Добавить студента
          </button>
          <button type="button" onClick={refreshDemoData} disabled={saving} className="btn-secondary">
            {saving ? 'Обновляем демо...' : 'Обновить демо-данные'}
          </button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <div className="metric-tile">
          <div className="metric-value">{overview?.total_students || 0}</div>
          <div className="metric-label">Всего студентов</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{overview?.visible_students || 0}</div>
          <div className="metric-label">В каталоге</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{overview?.open_students || 0}</div>
          <div className="metric-label">Открыты к офферам</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{overview?.total_offers || 0}</div>
          <div className="metric-label">Офферов в системе</div>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Загружаем студентов...</p>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {students.map((student) => (
            <section key={student.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4">
                  <Avatar name={student.full_name} src={student.photo_url} size="md" />
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{student.full_name}</h3>
                    <p className="mt-1 text-sm font-medium text-[color:var(--brand-700)]">{student.specialty}</p>
                    <p className="mt-1 text-sm text-slate-500">{student.institution}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="pill">{student.email}</span>
                      <span className="pill">Курс {student.course || '—'}</span>
                      <span className="pill">Ср. балл {student.gpa || '—'}</span>
                      <span className="pill pill-active">{formatCurrencyRange(student.competition.salary_min, student.competition.salary_max)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setForm(buildStudentForm(student));
                      setModalState({ type: 'edit', student });
                    }}
                    className="btn-secondary btn-sm"
                  >
                    Изменить
                  </button>
                  <button type="button" onClick={() => deleteStudent(student.id)} className="btn-danger btn-sm">
                    Удалить
                  </button>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-600 line-clamp-2">{student.bio}</p>
            </section>
          ))}
        </div>
      )}

      {modalState?.type === 'create' && form && (
        <StudentModal
          title="Новый студент"
          form={form}
          setForm={setForm}
          onClose={() => {
            setModalState(null);
            setForm(null);
          }}
          onSubmit={createStudent}
          loading={saving}
          showPasswordField
        />
      )}

      {modalState?.type === 'edit' && form && (
        <StudentModal
          title={`Редактирование: ${modalState.student.full_name}`}
          form={form}
          setForm={setForm}
          onClose={() => {
            setModalState(null);
            setForm(null);
          }}
          onSubmit={updateStudent}
          loading={saving}
        />
      )}
    </PageShell>
  );
}
