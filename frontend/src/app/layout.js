import './globals.css';

export const metadata = {
  title: 'ПрофКонтур',
  description: 'Платформа партнёрских офферов и практик для студентов СПО',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body className="min-h-screen text-slate-900">
        {children}
      </body>
    </html>
  );
}
