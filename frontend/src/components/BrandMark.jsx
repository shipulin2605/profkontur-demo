'use client';

import Link from 'next/link';

export default function BrandMark({ href = '/', compact = false, subtitle = true }) {
  const iconClass = compact ? 'h-10 w-10' : 'h-12 w-12';

  return (
    <Link href={href} className="flex items-center gap-3 text-left">
      <img src="/assets/logo-profkontur.svg" alt="ПрофКонтур" className={iconClass} />
      <span className="flex flex-col">
        <span className="brand-wordmark text-lg leading-none">ПрофКонтур</span>
        {subtitle && (
          <span className="text-xs text-slate-500">
            Платформа партнерских офферов для студентов СПО
          </span>
        )}
      </span>
    </Link>
  );
}
