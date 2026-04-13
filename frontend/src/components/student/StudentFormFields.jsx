'use client';

import {
  ACCOUNT_STATUS_OPTIONS,
  AVATAR_OPTIONS,
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPE_OPTIONS,
  READINESS_OPTIONS,
} from '@/lib/ui';

export default function StudentFormFields({
  form,
  setField,
  showAdminFields = false,
  showPasswordField = false,
}) {
  function toggleEmploymentType(value) {
    const current = new Set(form.desired_employment_types || []);
    if (current.has(value)) {
      current.delete(value);
    } else {
      current.add(value);
    }
    setField('desired_employment_types', [...current]);
  }

  return (
    <div className="space-y-6">
      {showAdminFields && (
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Статус пользователя</label>
            <select
              className="select"
              value={form.account_status}
              onChange={(e) => setField('account_status', e.target.value)}
            >
              {ACCOUNT_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {showPasswordField && (
        <div>
          <label className="label">Пароль для входа</label>
          <input
            className="input"
            type="password"
            value={form.password}
            onChange={(e) => setField('password', e.target.value)}
            minLength={6}
            required={showPasswordField}
          />
          <p className="helper-text">Для демо-студентов удобно оставлять простой пароль `student123`.</p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="label">Фамилия</label>
          <input className="input" value={form.last_name} onChange={(e) => setField('last_name', e.target.value)} required />
        </div>
        <div>
          <label className="label">Имя</label>
          <input className="input" value={form.first_name} onChange={(e) => setField('first_name', e.target.value)} required />
        </div>
        <div>
          <label className="label">Отчество</label>
          <input className="input" value={form.middle_name} onChange={(e) => setField('middle_name', e.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">Учебное заведение</label>
          <input className="input" value={form.institution} onChange={(e) => setField('institution', e.target.value)} />
        </div>
        <div>
          <label className="label">Специальность СПО</label>
          <input className="input" value={form.specialty} onChange={(e) => setField('specialty', e.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div>
          <label className="label">Город</label>
          <input className="input" value={form.city} onChange={(e) => setField('city', e.target.value)} />
        </div>
        <div>
          <label className="label">Курс</label>
          <input className="input" type="number" min={1} max={4} value={form.course} onChange={(e) => setField('course', e.target.value)} />
        </div>
        <div>
          <label className="label">Средний балл</label>
          <input className="input" type="number" min={2} max={5} step="0.1" value={form.gpa} onChange={(e) => setField('gpa', e.target.value)} />
        </div>
        <div>
          <label className="label">Год выпуска</label>
          <input className="input" type="number" min={2025} max={2035} value={form.graduation_year} onChange={(e) => setField('graduation_year', e.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="label">Готовность к офферам</label>
          <select className="select" value={form.readiness_status} onChange={(e) => setField('readiness_status', e.target.value)}>
            {READINESS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Аватар</label>
          <select className="select" value={form.photo_url} onChange={(e) => setField('photo_url', e.target.value)}>
            {AVATAR_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <label className="toggle-row">
            <input
              type="checkbox"
              className="checkbox"
              checked={Boolean(form.is_visible)}
              onChange={(e) => setField('is_visible', e.target.checked)}
            />
            <span>Показывать профиль работодателям</span>
          </label>
        </div>
      </div>

      <div>
        <label className="label">Коротко о себе</label>
        <textarea className="textarea" rows={3} value={form.bio} onChange={(e) => setField('bio', e.target.value)} />
      </div>

      <div>
        <label className="label">Дополнительная информация</label>
        <textarea className="textarea" rows={3} value={form.additional_info} onChange={(e) => setField('additional_info', e.target.value)} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">Навыки</label>
          <textarea className="textarea" rows={5} value={form.skills} onChange={(e) => setField('skills', e.target.value)} placeholder="По одному навыку на строку" />
        </div>
        <div>
          <label className="label">Желаемые роли</label>
          <textarea className="textarea" rows={5} value={form.preferred_roles} onChange={(e) => setField('preferred_roles', e.target.value)} placeholder="По одной роли на строку" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="label">Достижения</label>
          <textarea className="textarea" rows={5} value={form.achievements} onChange={(e) => setField('achievements', e.target.value)} placeholder="Олимпиады, хакатоны, благодарности" />
        </div>
        <div>
          <label className="label">Грамоты и сертификаты</label>
          <textarea className="textarea" rows={5} value={form.certificates} onChange={(e) => setField('certificates', e.target.value)} placeholder="По одному на строку" />
        </div>
        <div>
          <label className="label">Практики</label>
          <textarea className="textarea" rows={5} value={form.practices} onChange={(e) => setField('practices', e.target.value)} placeholder="Учебная и производственная практика" />
        </div>
      </div>

      <div>
        <label className="label">Предпочтительный формат занятости</label>
        <div className="flex flex-wrap gap-2">
          {EMPLOYMENT_TYPE_OPTIONS.map((option) => {
            const active = (form.desired_employment_types || []).includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleEmploymentType(option.value)}
                className={active ? 'pill pill-active' : 'pill'}
              >
                {EMPLOYMENT_TYPE_LABELS[option.value]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
