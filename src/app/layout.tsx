import type { Metadata } from "next";
import { Bricolage_Grotesque, Fraunces, Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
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

// Display fonts for headings (one per theme direction).
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz", "SOFT"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "AI Native Course",
    template: "%s · AI Native Course",
  },
  description: "Learn AI fundamentals from basic to advanced, one concept at a time, by building.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${fraunces.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <div className="mx-auto flex min-h-screen max-w-[92rem] flex-col md:flex-row">
          <aside className="border-b border-slate-200 bg-sidebar px-4 py-5 md:sticky md:top-0 md:h-screen md:w-[19rem] md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:py-7 [scrollbar-width:thin]">
            <Link href="/" className="mb-7 flex items-center gap-3 px-2">
              <span
                aria-hidden
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-500 to-accent2 font-mono text-sm font-bold text-white shadow-md shadow-accent-200"
              >
                AI
              </span>
              <span>
                <span className="block font-display text-[17px] font-bold tracking-tight text-slate-900">
                  AI Native Course
                </span>
                <span className="block text-xs text-slate-500">Basic to advanced, by building</span>
              </span>
            </Link>
            <Suspense fallback={<SidebarNavFallback />}>
              <SidebarNav />
            </Suspense>
          </aside>
          <main className="relative flex min-w-0 flex-1 flex-col bg-surface px-5 py-10 md:px-12 lg:px-16 lg:py-14">
            <div aria-hidden className="page-hero-wash pointer-events-none absolute inset-x-0 top-0 h-80" />
            <div className="relative flex-1">{children}</div>
            <footer className="relative mt-20 max-w-3xl border-t border-slate-200 pt-6 text-xs leading-6 text-slate-500">
              <strong className="font-semibold text-slate-600">Disclaimer:</strong> This is a personal learning journal,
              written while learning AI with the help of an AI assistant. It’s shared in case it helps others, but it
              may contain mistakes or simplifications. Please double-check anything important against official sources.
            </footer>
          </main>
        </div>
      </body>
    </html>
  );
}
