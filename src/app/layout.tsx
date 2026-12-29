import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { getCompaniesIndex } from '@/lib/data';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Company-wise DSA Questions',
  description:
    'Searchable company-wise LeetCode DSA questions ranked by frequency, with difficulty level, topics, and direct solve links.',
};

const themeScript = `
(function() {
  try {
    var saved = localStorage.getItem('cwdsa_theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { meta } = getCompaniesIndex();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <Navbar totalCompanies={meta.companyCount} />
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-zinc-200/80 py-6 dark:border-zinc-800/80">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
            <span>Company-wise DSA Questions · {meta.companyCount} companies</span>
            <span>
              Dataset:{' '}
              <a
                href="https://github.com/liquidslr/leetcode-company-wise-problems"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-800 dark:decoration-zinc-700 dark:hover:text-zinc-200"
              >
                liquidslr/leetcode-company-wise-problems
              </a>{' '}
              (updated {meta.generatedAt})
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
