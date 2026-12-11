"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  const isExamRunner = pathname.startsWith("/cbt/attempt/") && !pathname.endsWith("/result");
  if (isExamRunner) return null;

  return (
    <footer className="border-t border-base-300/70 bg-base-200/45 py-8 text-sm text-base-content/70 backdrop-blur-sm">
      <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
        <p className="font-medium">
          CISSA CBT Portal • Faculty of Communication &amp; Information Sciences, University of Ilorin
        </p>
        <div className="flex items-center gap-5 text-xs font-semibold">
          <Link href="/cbt" className="hover:text-primary transition-colors">
            Courses
          </Link>
          <Link href="/cbt/records" className="hover:text-primary transition-colors">
            My Records
          </Link>
          <Link href="/" className="hover:text-primary transition-colors">
            CISSA Home
          </Link>
        </div>
      </div>
    </footer>
  );
}
