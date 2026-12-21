import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { SidebarNav, SidebarNavFallback } from "@/components/Sidebar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "AI Native Course",
    template: "%s · AI Native Course",
  },
  description: "Learn AI fundamentals from basic to advanced, one concept at a time, by building.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <div className="mx-auto flex min-h-screen max-w-7xl flex-col md:flex-row">
          <aside className="border-b border-zinc-200 px-4 py-5 md:sticky md:top-0 md:h-screen md:w-72 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:py-8 dark:border-zinc-800">
            <Link href="/" className="mb-6 block px-2">
              <span className="block text-lg font-bold tracking-tight">AI Native Course</span>
              <span className="block text-xs text-zinc-500">Basic to advanced, by building</span>
            </Link>
            <Suspense fallback={<SidebarNavFallback />}>
              <SidebarNav />
            </Suspense>
          </aside>
          <main className="flex min-w-0 flex-1 flex-col px-5 py-10 md:px-12 lg:px-16">
            <div className="flex-1">{children}</div>
            <footer className="mt-20 max-w-3xl border-t border-zinc-200 pt-6 text-xs leading-6 text-zinc-500 dark:border-zinc-800">
              <strong className="font-semibold text-zinc-600 dark:text-zinc-400">Disclaimer:</strong> This is a personal
              learning journal, written while learning AI with the help of an AI assistant. It’s shared in case it helps
              others, but it may contain mistakes or simplifications. Please double-check anything important against
              official sources.
            </footer>
          </main>
        </div>
      </body>
    </html>
  );
}
