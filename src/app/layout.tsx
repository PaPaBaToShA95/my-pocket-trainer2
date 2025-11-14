import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Мій карманний тренер",
  description: "Професійний помічник для тренувань і контролю прогресу.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uk">
      <body className="min-h-screen bg-neutral-950 text-neutral-100">
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-neutral-800 bg-neutral-950/80 backdrop-blur">
            <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
              <span className="font-semibold text-lg tracking-tight">
                Мій карманний тренер
              </span>
              <nav className="flex gap-4 text-sm text-neutral-300">
                <Link href="/" className="hover:text-white transition-colors">
                  Дашборд
                </Link>
                <Link
                  href="/workouts"
                  className="hover:text-white transition-colors"
                >
                  Тренування
                </Link>
                <Link href="/stats" className="hover:text-white transition-colors">
                  Статистика
                </Link>
                <Link
                  href="/profile"
                  className="hover:text-white transition-colors"
                >
                  Профіль
                </Link>
              </nav>
            </div>
          </header>

          <main className="flex-1">
            <div className="max-w-5xl mx-auto px-4 py-6">{children}</div>
          </main>

          <footer className="border-t border-neutral-800 text-xs text-neutral-500 py-3 text-center">
            © {new Date().getFullYear()} Мій карманний тренер
          </footer>
        </div>
      </body>
    </html>
  );
}
