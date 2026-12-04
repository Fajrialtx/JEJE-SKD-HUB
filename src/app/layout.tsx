import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "CPNS SKD Hub — E-Learning Harian & Simulasi CAT",
  description:
    "Aplikasi belajar CPNS SKD (TWK, TIU, TKP) berbasis Kanban multi-minggu, Bank Soal PDF/Gambar, dan Simulasi Ujian Mingguan CAT 110 Soal.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('jeje-skd-theme');
    document.documentElement.classList.remove('dark', 'pastel');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (saved === 'pastel') {
      document.documentElement.classList.add('pastel');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased transition-colors duration-200">
        <ThemeProvider>
          <Navbar />
          <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
