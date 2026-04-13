'use client';

import Avatar from '@/components/Avatar';
import { EMPLOYMENT_TYPE_LABELS, INTEREST_LABELS, READINESS_LABELS, formatCurrencyRange, summarizeStudentMeta } from '@/lib/ui';

function ListBlock({ title, items, emptyLabel }) {
  return (
    <section className="card">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {items?.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {items.map((item) => (
            <span key={item} className="pill">
              {item}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">{emptyLabel}</p>
      )}
    </section>
  );
}

export default function StudentProfileSections({
  student,
  actions,
  sidebar,
  footer,
}) {
  return (
    <div className="space-y-6">
      <section className="card">
        <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
          <Avatar name={student.full_name} src={student.photo_url} size="xl" />
          <div className="space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="badge bg-sky-100 text-sky-800">{READINESS_LABELS[student.readiness_status]}</span>
                  <span className="badge bg-orange-100 text-orange-800">{INTEREST_LABELS[student.interest_level]}</span>
                </div>
                <h2 className="mt-4 text-3xl font-bold text-slate-900">{student.full_name}</h2>
                <p className="mt-2 text-lg font-medium text-[color:var(--brand-700)]">
                  {student.specialty}
                </p>
                <p className="mt-2 text-sm text-slate-600">{student.institution}</p>
                <p className="mt-3 text-sm text-slate-500">{summarizeStudentMeta(student)}</p>
              </div>
              {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="metric-tile">
                <div className="metric-value">{student.gpa || '—'}</div>
                <div className="metric-label">Средний балл</div>
              </div>
              <div className="metric-tile">
                <div className="metric-value">{student.competition.total_offers}</div>
                <div className="metric-label">Всего офферов</div>
              </div>
              <div className="metric-tile">
                <div className="metric-value">{student.demand_score}</div>
                <div className="metric-label">Индекс востребованности</div>
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-4">
              <div className="text-sm font-semibold text-slate-800">О себе</div>
              <p className="mt-2 text-sm leading-6 text-slate-600">{student.bio || 'Студент пока не добавил описание.'}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="card">
            <h3 className="text-lg font-semibold text-slate-900">Образование и траектория</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="soft-card">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Основное</div>
                <div className="mt-2 text-sm text-slate-700">{student.education}</div>
                <div className="mt-4 text-sm text-slate-600">Год выпуска: {student.graduation_year || 'не указан'}</div>
              </div>
              <div className="soft-card">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Предпочтения</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {student.preferred_roles?.length ? student.preferred_roles.map((role) => (
                    <span key={role} className="pill pill-active">{role}</span>
                  )) : <span className="text-sm text-slate-500">Роли не указаны</span>}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {student.desired_employment_types?.length ? student.desired_employment_types.map((type) => (
                    <span key={type} className="pill">{EMPLOYMENT_TYPE_LABELS[type] || type}</span>
                  )) : <span className="text-sm text-slate-500">Формат не выбран</span>}
                </div>
              </div>
            </div>
          </section>

          <ListBlock title="Навыки" items={student.skills} emptyLabel="Навыки пока не заполнены." />

          <div className="grid gap-6 lg:grid-cols-2">
            <ListBlock title="Достижения" items={student.achievements} emptyLabel="Пока без зафиксированных достижений." />
            <ListBlock title="Грамоты и сертификаты" items={student.certificates} emptyLabel="Сертификаты пока не добавлены." />
          </div>

          <ListBlock title="Практики" items={student.practices} emptyLabel="Практика еще не описана." />

          <section className="card">
            <h3 className="text-lg font-semibold text-slate-900">Дополнительная информация</h3>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              {student.additional_info || 'Дополнительная информация пока не заполнена.'}
            </p>
          </section>

          {footer}
        </div>

        <aside className="space-y-6">
          <section className="card">
            <h3 className="text-lg font-semibold text-slate-900">Конкурентная активность</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Активных офферов</span>
                <strong className="text-slate-900">{student.competition.active_offers}</strong>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Просматриваются</span>
                <strong className="text-slate-900">{student.competition.reviewing_offers}</strong>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Вилка предложений</div>
                <div className="mt-2 text-sm font-semibold text-slate-900">
                  {formatCurrencyRange(student.competition.salary_min, student.competition.salary_max)}
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Роли в конкуренции</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {student.competition.role_tracks?.length ? student.competition.role_tracks.map((role) => (
                    <span key={role} className="pill">{role}</span>
                  )) : <span className="text-sm text-slate-500">Пока без офферов</span>}
                </div>
              </div>
            </div>
          </section>

          {sidebar}
        </aside>
      </div>
    </div>
  );
}
