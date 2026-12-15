"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, UserCircle2, X } from "lucide-react";

import { DEFAULT_PROFILE, loadStudentProfile } from "@/lib/cbt/student-profile";
import type { StudentProfile } from "@/lib/cbt/types";

import ProfileModal from "./ProfileModal";

const navLinks = [
  { label: "Courses", href: "/cbt" },
  { label: "My Records", href: "/cbt/records" },
  { label: "CISSA Home", href: "/" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const isExamRunner = pathname.startsWith("/cbt/attempt/") && !pathname.endsWith("/result");

  useEffect(() => {
    setProfile(loadStudentProfile());

    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    const handleProfileUpdate = (e: Event) => {
      const custom = e as CustomEvent<StudentProfile>;
      if (custom.detail) setProfile(custom.detail);
      else setProfile(loadStudentProfile());
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("cissa-profile-updated", handleProfileUpdate);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("cissa-profile-updated", handleProfileUpdate);
    };
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  if (isExamRunner) return null;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 pointer-events-none">
        <div
          className={`mx-auto w-full px-3 sm:px-5 lg:px-8 transition-all duration-300 pointer-events-auto ${
            isScrolled ? "mt-2 sm:mt-3 lg:max-w-6xl" : "mt-3 sm:mt-4 lg:mt-5 lg:max-w-6xl"
          }`}
        >
          <header
            className={`flex items-center justify-between gap-2 sm:gap-4 rounded-full border px-3 py-2 sm:px-5 sm:py-2.5 transition-all duration-300 backdrop-blur-2xl backdrop-saturate-150 ${
              isScrolled
                ? "border-white/45 bg-gradient-to-r from-[#faf9f7]/35 via-[#edeae4]/30 to-[#e3dfd7]/35 shadow-[0_12px_34px_rgba(18,14,10,0.14),inset_0_1px_0_rgba(255,255,255,0.55)]"
                : "border-white/50 bg-gradient-to-r from-[#faf9f7]/45 via-[#ece8e1]/40 to-[#e1dcd3]/45 shadow-[0_8px_28px_rgba(18,14,10,0.12),inset_0_1px_0_rgba(255,255,255,0.65)]"
            }`}
          >
            <Link
              href="/cbt"
              className="group flex min-w-0 items-center gap-2.5 sm:gap-3 transition-transform duration-200 active:scale-95"
            >
              <div className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-[#8c4c0b]/25 transition-all duration-300 group-hover:ring-[#8c4c0b]/50 group-hover:scale-105">
                <Image
                  src="/assets/cissa.png"
                  alt="CISSA Logo"
                  fill
                  sizes="40px"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[1rem] sm:text-[1.12rem] font-bold tracking-tight text-neutral-950 leading-none truncate">
                  CISSA CBT
                </span>
                <span className="hidden sm:inline-block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-neutral-700 mt-0.5">
                  Unilorin • Practice &amp; Records
                </span>
              </div>
            </Link>

            <nav className="ml-auto hidden items-center gap-1.5 lg:flex" aria-label="Primary">
              <ul className="flex items-center gap-1.5">
                {navLinks.map((link) => {
                  const isActive =
                    link.href === "/cbt"
                      ? pathname === "/cbt" || pathname.startsWith("/cbt/courses")
                      : link.href === "/"
                        ? false
                        : pathname.startsWith(link.href);

                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={`group flex items-center rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "border border-amber-200/40 bg-gradient-to-r from-[#8c4c0b] via-[#a85d12] to-[#c47a1f] text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                            : "text-neutral-900 hover:text-neutral-950 hover:bg-white/45"
                        }`}
                      >
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                className="ml-2 inline-flex items-center gap-2 rounded-full border-[1.5px] border-white ring-1 ring-black/10 bg-gradient-to-r from-[#8c4c0b]/90 via-[#a55c14]/90 to-[#c78628]/90 px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:from-[#7c4209] hover:via-[#9a530f] hover:to-[#bc791e] active:scale-95"
              >
                <UserCircle2 className="h-4 w-4 text-white" />
                <span className="max-w-[150px] truncate">
                  {profile.studentName ? `${profile.studentName} (${profile.department})` : "Set Student ID"}
                </span>
              </button>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border-[1.5px] border-white ring-1 ring-black/10 bg-gradient-to-r from-[#8c4c0b]/90 to-[#c78628]/85 px-3 text-xs font-semibold text-white transition-all active:scale-95"
              >
                <UserCircle2 className="h-4 w-4 shrink-0 text-white" />
                <span className="max-w-[96px] truncate">
                  {profile.studentName ? profile.matricNo || profile.studentName : "Profile"}
                </span>
              </button>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/45 text-neutral-900 shadow-xs backdrop-blur-md transition-all hover:bg-white/65 active:scale-95"
                aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isMobileMenuOpen}
                onClick={() => setIsMobileMenuOpen((v) => !v)}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </header>

          {isMobileMenuOpen ? (
            <div className="mt-2 rounded-3xl border border-white/60 bg-gradient-to-b from-[#faf9f7]/75 via-[#f1eee8]/72 to-[#e7e2d9]/75 p-2.5 shadow-[0_20px_48px_rgba(18,14,10,0.22)] backdrop-blur-2xl backdrop-saturate-150 lg:hidden">
              <ul className="space-y-1.5">
                {navLinks.map((link) => {
                  const isActive =
                    link.href === "/cbt"
                      ? pathname === "/cbt" || pathname.startsWith("/cbt/courses")
                      : link.href === "/"
                        ? false
                        : pathname.startsWith(link.href);

                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex min-h-11 items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all ${
                          isActive
                            ? "border border-amber-200/40 bg-gradient-to-r from-[#8c4c0b] via-[#a85d12] to-[#c78424] text-white shadow-[0_6px_16px_rgba(140,76,11,0.2),inset_0_1px_0_rgba(255,255,255,0.22)]"
                            : "border border-white/50 bg-white/45 text-neutral-900 hover:border-[#8c4c0b]/30 hover:bg-white/75 hover:text-neutral-950"
                        }`}
                      >
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <ProfileModal
        open={isProfileOpen}
        initialProfile={profile}
        onClose={() => setIsProfileOpen(false)}
        onSaved={(updated) => setProfile(updated)}
      />
    </>
  );
}
