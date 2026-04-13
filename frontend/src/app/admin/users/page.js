'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PageShell from '@/components/PageShell';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { getUser } from '@/lib/auth';
import { ACCOUNT_STATUS_LABELS, ACCOUNT_STATUS_OPTIONS, ROLE_LABELS } from '@/lib/ui';

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [employers, setEmployers] = useState([]);
  const [overview, setOverview] = useState(null);
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== 'admin') {
      router.push('/login');
      return;
    }
    load();
  }, [router, roleFilter]);

  async function load() {
    setLoading(true);
    try {
      const [overviewResponse, usersResponse, employersResponse] = await Promise.all([
        api.get('/admin/overview'),
        api.get(`/admin/users${roleFilter ? `?role=${roleFilter}` : ''}`),
        api.get('/admin/employers'),
      ]);
      setOverview(overviewResponse);
      setUsers(usersResponse.items || []);
      setEmployers(employersResponse.items || []);
    } catch (requestError) {
      alert(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(userId, accountStatus) {
    try {
      await api.put(`/admin/users/${userId}`, { account_status: accountStatus });
      load();
    } catch (requestError) {
      alert(requestError.message);
    }
  }

  async function deleteUser(userId) {
    if (!confirm('Удалить пользователя?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      load();
    } catch (requestError) {
      alert(requestError.message);
    }
  }

  return (
    <PageShell
      eyebrow="Админ-панель"
      title="Пользователи и работодатели"
      description="Здесь видно, кто находится в системе, какой у аккаунта статус и какие работодатели уже взаимодействуют со студентами."
    >
      <div className="grid gap-4 md:grid-cols-4">
        <div className="metric-tile">
          <div className="metric-value">{overview?.total_users || 0}</div>
          <div className="metric-label">Всего пользователей</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{overview?.students || 0}</div>
          <div className="metric-label">Студентов</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{overview?.employers || 0}</div>
          <div className="metric-label">Работодателей</div>
        </div>
        <div className="metric-tile">
          <div className="metric-value">{overview?.suspended_users || 0}</div>
          <div className="metric-label">Приостановленных аккаунтов</div>
        </div>
      </div>

      <section className="card">
        <div className="flex flex-wrap gap-2">
          {[
            { value: '', label: 'Все' },
            { value: 'student', label: 'Студенты' },
            { value: 'employer', label: 'Работодатели' },
            { value: 'admin', label: 'Админы' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setRoleFilter(option.value)}
              className={roleFilter === option.value ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            >
              {option.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Загружаем пользователей...</p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="pb-3 pr-4 font-semibold">Пользователь</th>
                  <th className="pb-3 pr-4 font-semibold">Роль</th>
                  <th className="pb-3 pr-4 font-semibold">Статус</th>
                  <th className="pb-3 pr-4 font-semibold">Дата</th>
                  <th className="pb-3 font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-slate-900">{user.display_name || user.email}</div>
                      <div className="text-xs text-slate-500">{user.email}</div>
                    </td>
                    <td className="py-3 pr-4">{ROLE_LABELS[user.role]}</td>
                    <td className="py-3 pr-4">
                      <select
                        className="select max-w-[180px]"
                        value={user.account_status}
                        onChange={(e) => updateStatus(user.id, e.target.value)}
                      >
                        {ACCOUNT_STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-4 text-slate-500">
                      {new Date(user.created_at).toLocaleDateString('ru-RU')}
                    </td>
                    <td className="py-3">
                      <button type="button" onClick={() => deleteUser(user.id)} className="btn-danger btn-sm">
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Работодатели-партнеры</h2>
            <p className="mt-2 text-sm text-slate-600">Отдельный список компаний и объема их активности на платформе.</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {employers.map((employer) => (
            <div key={employer.id} className="soft-card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{employer.company_name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{employer.industry} • {employer.city}</p>
                  <p className="mt-3 text-sm text-slate-600">{employer.description}</p>
                </div>
                <StatusBadge status={employer.account_status === 'pending' ? 'pending_user' : employer.account_status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
                <span className="pill">{employer.email}</span>
                <span className="pill">{ACCOUNT_STATUS_LABELS[employer.account_status]}</span>
                <span className="pill pill-active">Офферов: {employer.offers_sent}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
