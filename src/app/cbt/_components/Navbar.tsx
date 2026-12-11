"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardList, Menu, UserCircle2, X } from "lucide-react";

import { DEFAULT_PROFILE, loadStudentProfile } from "@/lib/cbt/student-profile";
import type { StudentProfile } from "@/lib/cbt/types";

import ProfileModal from "./ProfileModal";

const navLinks = [
  { label: "Courses", href: "/cbt", icon: BookOpen },
  { label: "My Records", href: "/cbt/records", icon: ClipboardList },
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
            className={`flex items-center justify-between gap-4 rounded-full border px-3.5 py-2 sm:px-5 sm:py-2.5 transition-all duration-300 ${
              isScrolled
                ? "border-primary/30 bg-base-200/85 shadow-[0_12px_36px_rgba(79,107,255,0.18)] backdrop-blur-xl"
                : "border-base-300/80 bg-base-200/70 shadow-[0_8px_28px_rgba(0,0,0,0.35),0_0_24px_rgba(79,107,255,0.12)] backdrop-blur-lg"
            }`}
          >
            <Link
              href="/cbt"
              className="group flex min-w-0 items-center gap-2.5 sm:gap-3 transition-transform duration-200 active:scale-95"
            >
              <div className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/40 shadow-[0_0_16px_rgba(99,102,241,0.35)] transition-all duration-300 group-hover:ring-primary/70">
                <Image
                  src="/assets/cissa.png"
                  alt="CISSA Logo"
                  fill
                  sizes="40px"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[1.05rem] font-bold tracking-tight text-base-content sm:text-[1.12rem] leading-none">
                  CISSA CBT
                </span>
                <span className="hidden sm:inline-block text-[0.65rem] font-medium uppercase tracking-[0.16em] text-base-content/55 mt-0.5">
                  Unilorin • Practice &amp; Records
                </span>
              </div>
            </Link>

            <nav className="ml-auto hidden items-center gap-2 lg:flex" aria-label="Primary">
              <ul className="flex items-center gap-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive =
                    link.href === "/cbt"
                      ? pathname === "/cbt" || pathname.startsWith("/cbt/courses")
                      : pathname.startsWith(link.href);

                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={`flex items-center rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-primary text-primary-content shadow-[0_0_20px_rgba(99,102,241,0.5)]"
                            : "text-base-content/75 hover:bg-base-300/50 hover:text-base-content"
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
                className="ml-2 inline-flex items-center gap-2 rounded-full border border-base-300/90 bg-base-100/70 px-3.5 py-1.5 text-xs font-semibold text-base-content transition-all hover:border-primary/50 hover:shadow-[0_0_16px_rgba(99,102,241,0.28)] active:scale-95"
              >
                <UserCircle2 className="h-4 w-4 text-secondary" />
                <span className="max-w-[140px] truncate">
                  {profile.studentName ? `${profile.studentName} (${profile.department})` : "Set Student ID"}
                </span>
              </button>
            </nav>

            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-base-300/90 bg-base-100/75 px-3 py-1.5 text-xs font-semibold text-base-content shadow-[0_0_12px_rgba(56,189,248,0.12)]"
              >
                <UserCircle2 className="h-4 w-4 text-secondary" />
                <span className="max-w-[90px] truncate">
                  {profile.studentName ? profile.matricNo || profile.studentName : "Profile"}
                </span>
              </button>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-base-300/90 bg-base-100/75 text-base-content shadow-xs hover:border-primary/50"
                aria-label="Toggle navigation menu"
                onClick={() => setIsMobileMenuOpen((v) => !v)}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </header>

          {isMobileMenuOpen ? (
            <div className="mt-2 rounded-3xl border border-primary/25 bg-base-200/95 p-3 shadow-[0_12px_36px_rgba(0,0,0,0.5),0_0_28px_rgba(99,102,241,0.18)] backdrop-blur-xl lg:hidden">
              <ul className="space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive =
                    link.href === "/cbt"
                      ? pathname === "/cbt" || pathname.startsWith("/cbt/courses")
                      : pathname.startsWith(link.href);

                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={`flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-semibold ${
                          isActive
                            ? "bg-primary text-white"
                            : "text-base-content hover:bg-base-200"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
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
