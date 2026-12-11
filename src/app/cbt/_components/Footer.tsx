"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  const isExamRunner = pathname.startsWith("/cbt/attempt/") && !pathname.endsWith("/result");
  if (isExamRunner) return null;

  return (
    <footer className="border-t border-base-300/80 bg-base-200/50 py-6 sm:py-8 text-xs sm:text-sm text-base-content/70">
      <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:text-left">
        <p className="font-medium leading-relaxed">
          CISSA CBT Portal • Faculty of Communication &amp; Information Sciences, University of Ilorin
        </p>
        <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold">
          <Link href="/cbt" className="py-1 hover:text-primary transition-colors">
            Courses
          </Link>
          <Link href="/cbt/records" className="py-1 hover:text-primary transition-colors">
            My Records
          </Link>
          <Link href="/" className="py-1 hover:text-primary transition-colors">
            CISSA Home
          </Link>
        </div>
      </div>
    </footer>
  );
}
