import Navbar from './Navbar';

export default function PageShell({ children, title, description, eyebrow, actions }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
        {(title || description || actions) && (
          <section className="page-hero">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                {eyebrow && <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{eyebrow}</p>}
                {title && <h1 className="text-3xl font-bold tracking-tight text-slate-900 lg:text-4xl">{title}</h1>}
                {description && <p className="mt-3 max-w-2xl text-sm text-slate-600 lg:text-base">{description}</p>}
              </div>
              {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
            </div>
          </section>
        )}
        {children}
      </main>
    </>
  );
}
