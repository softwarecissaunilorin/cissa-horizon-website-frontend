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
                ? "border-base-300/90 bg-base-100/92 shadow-[0_12px_32px_rgba(20,15,10,0.12)] backdrop-blur-xl"
                : "border-base-300/75 bg-base-100/80 shadow-[0_8px_24px_rgba(20,15,10,0.08)] backdrop-blur-lg"
            }`}
          >
            <Link
              href="/cbt"
              className="group flex min-w-0 items-center gap-2.5 sm:gap-3 transition-transform duration-200 active:scale-95"
            >
              <div className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/20 transition-all duration-300 group-hover:ring-primary/45 group-hover:scale-105">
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
                <span className="text-[1rem] sm:text-[1.12rem] font-bold tracking-tight text-neutral-900 leading-none truncate">
                  CISSA CBT
                </span>
                <span className="hidden sm:inline-block text-[0.65rem] font-medium uppercase tracking-[0.16em] text-neutral-500 mt-0.5">
                  Unilorin • Practice &amp; Records
                </span>
              </div>
            </Link>

            <nav className="ml-auto hidden items-center gap-1.5 lg:flex" aria-label="Primary">
              <ul className="flex items-center gap-1">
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
                        className={`flex items-center rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-primary text-white shadow-xs"
                            : "text-neutral-600 hover:bg-black/5 hover:text-neutral-950"
                        }`}
                      >
                        <Icon className="mr-1.5 h-4 w-4" />
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                className="ml-2 inline-flex items-center gap-2 rounded-full border border-base-300 bg-base-100 px-3.5 py-1.5 text-xs font-semibold text-neutral-800 shadow-xs transition-all hover:border-primary/40 hover:bg-base-200/70 active:scale-95"
              >
                <UserCircle2 className="h-4 w-4 text-primary" />
                <span className="max-w-[150px] truncate">
                  {profile.studentName ? `${profile.studentName} (${profile.department})` : "Set Student ID"}
                </span>
              </button>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-base-300 bg-base-100 px-3 text-xs font-semibold text-neutral-800 shadow-xs active:scale-95"
              >
                <UserCircle2 className="h-4 w-4 shrink-0 text-primary" />
                <span className="max-w-[96px] truncate">
                  {profile.studentName ? profile.matricNo || profile.studentName : "Profile"}
                </span>
              </button>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-base-300 bg-base-100 text-neutral-900 shadow-xs transition-colors hover:bg-base-200 active:scale-95"
                aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isMobileMenuOpen}
                onClick={() => setIsMobileMenuOpen((v) => !v)}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </header>

          {isMobileMenuOpen ? (
            <div className="mt-2 rounded-3xl border border-base-300/90 bg-base-100/95 p-2.5 shadow-[0_16px_40px_rgba(20,15,10,0.14)] backdrop-blur-xl lg:hidden">
              <ul className="space-y-1">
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
                        className={`flex min-h-11 items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                          isActive
                            ? "bg-primary text-white shadow-xs"
                            : "text-neutral-800 hover:bg-base-200"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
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
