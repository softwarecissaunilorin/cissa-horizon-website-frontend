"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardList, Home, Menu, UserCircle2, X } from "lucide-react";

import { DEFAULT_PROFILE, loadStudentProfile } from "@/lib/cbt/student-profile";
import type { StudentProfile } from "@/lib/cbt/types";

import ProfileModal from "./ProfileModal";

const navLinks = [
  { label: "Courses", href: "/cbt", icon: BookOpen },
  { label: "My Records", href: "/cbt/records", icon: ClipboardList },
  { label: "CISSA Home", href: "/", icon: Home },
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
            className={`flex items-center justify-between gap-2 sm:gap-4 rounded-full border px-3 py-2 sm:px-5 sm:py-2.5 transition-all duration-300 ${
              isScrolled
                ? "border-white/20 bg-gradient-to-r from-[#160e07]/95 via-[#2b1a0c]/95 to-[#1a1008]/95 shadow-[0_14px_38px_rgba(16,10,4,0.38),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl"
                : "border-white/15 bg-gradient-to-r from-[#1a1109]/88 via-[#2e1c0d]/86 to-[#1d1209]/88 shadow-[0_10px_30px_rgba(16,10,4,0.28),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl"
            }`}
          >
            <Link
              href="/cbt"
              className="group flex min-w-0 items-center gap-2.5 sm:gap-3 transition-transform duration-200 active:scale-95"
            >
              <div className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-amber-400/35 transition-all duration-300 group-hover:ring-amber-300/65 group-hover:scale-105">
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
                <span className="text-[1rem] sm:text-[1.12rem] font-bold tracking-tight text-white leading-none truncate">
                  CISSA CBT
                </span>
                <span className="hidden sm:inline-block text-[0.65rem] font-medium uppercase tracking-[0.16em] text-amber-200/70 mt-0.5">
                  Unilorin • Practice &amp; Records
                </span>
              </div>
            </Link>

            <nav className="ml-auto hidden items-center gap-1.5 lg:flex" aria-label="Primary">
              <ul className="flex items-center gap-1.5">
                {navLinks.map((link) => {
                  const Icon = link.icon;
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
                        className={`group flex items-center rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "border border-amber-300/35 bg-gradient-to-r from-[#8c4c0b] via-[#a85d12] to-[#c47a1f] text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                            : "text-white/75 hover:text-white hover:bg-gradient-to-r hover:from-white/12 hover:to-white/5"
                        }`}
                      >
                        <Icon
                          className={`mr-1.5 h-4 w-4 transition-transform ${
                            isActive
                              ? "text-white"
                              : "text-amber-300/75 group-hover:text-amber-200 group-hover:scale-110"
                          }`}
                        />
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                className="ml-2 inline-flex items-center gap-2 rounded-full border border-white/75 bg-gradient-to-r from-[#8c4c0b]/70 via-[#a55c14]/70 to-[#c78628]/65 px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:border-white hover:from-[#8c4c0b] hover:via-[#a85d12] hover:to-[#cf8d2c] active:scale-95"
              >
                <UserCircle2 className="h-4 w-4 text-amber-200" />
                <span className="max-w-[150px] truncate">
                  {profile.studentName ? `${profile.studentName} (${profile.department})` : "Set Student ID"}
                </span>
              </button>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/50 bg-gradient-to-r from-[#8c4c0b]/60 to-[#c78628]/50 px-3 text-xs font-semibold text-white transition-all hover:border-white active:scale-95"
              >
                <UserCircle2 className="h-4 w-4 shrink-0 text-amber-200" />
                <span className="max-w-[96px] truncate">
                  {profile.studentName ? profile.matricNo || profile.studentName : "Profile"}
                </span>
              </button>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-white/15 to-white/5 text-white shadow-xs transition-all hover:border-white/35 hover:from-white/25 hover:to-white/10 active:scale-95"
                aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isMobileMenuOpen}
                onClick={() => setIsMobileMenuOpen((v) => !v)}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </header>

          {isMobileMenuOpen ? (
            <div className="mt-2 rounded-3xl border border-amber-400/20 bg-gradient-to-b from-[#170f08]/98 via-[#25170b]/98 to-[#110a04]/98 p-2.5 shadow-[0_20px_48px_rgba(10,6,2,0.5)] backdrop-blur-xl lg:hidden">
              <ul className="space-y-1.5">
                {navLinks.map((link) => {
                  const Icon = link.icon;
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
                            ? "border border-amber-300/35 bg-gradient-to-r from-[#8c4c0b] via-[#a85d12] to-[#c78424] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                            : "border border-transparent bg-gradient-to-r from-white/[0.04] to-transparent text-white/85 hover:border-white/10 hover:from-white/10 hover:to-white/5 hover:text-white"
                        }`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-amber-300"}`} />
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
