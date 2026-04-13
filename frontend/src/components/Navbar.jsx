'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DEMO_MODE, getUser, logout } from '@/lib/auth';
import BrandMark from './BrandMark';
import { ROLE_LABELS } from '@/lib/ui';

const NAV = {
  student: [
    { href: '/student/offers', label: 'Офферы' },
    { href: '/student/profile', label: 'Профиль' },
  ],
  employer: [
    { href: '/employer/students', label: 'Студенты' },
    { href: '/employer/offers', label: 'Мои офферы' },
  ],
  admin: [
    { href: '/admin/students', label: 'Студенты' },
    { href: '/admin/users', label: 'Пользователи' },
    { href: '/admin/offers', label: 'Офферы' },
  ],
};

export default function Navbar() {
  const router = useRouter();
  const user = getUser();
  if (!user) return null;

  const links = NAV[user.role] || [];

  function handleLogout() {
    logout();
    router.push('/login');
  }

  const roleLabel = ROLE_LABELS[user.role] || user.role;

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        <div className="flex items-center justify-between gap-6">
          <BrandMark href={user ? '/' : '/login'} compact subtitle={false} />
        </div>
        <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {DEMO_MODE && <span className="pill pill-active">Demo mode</span>}
            {links.map(l => (
              <Link key={l.href} href={l.href} className="pill">
                {l.label}
            </Link>
          ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <div className="rounded-2xl border border-slate-200/80 bg-white/80 px-3 py-2 text-right text-xs text-slate-500">
              <div className="font-semibold text-slate-700">{roleLabel}</div>
              <div>{user.email}</div>
            </div>
            <button onClick={handleLogout} className="btn-secondary btn-sm">Выйти</button>
          </div>
        </div>
      </div>
    </nav>
  );
}
