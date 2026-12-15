"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    ArrowRight,
    BookOpen,
    CalendarDays,
    ChevronRight,
    ClipboardCheck,
    Home,
    Info,
    Instagram,
    Menu,
    MessageCircleMore,
    MessagesSquare,
    Music2,
    Newspaper,
    Twitter,
    X,
    Youtube,
} from "lucide-react";

const navLinks = [
    { label: "Home", href: "/", icon: Home, description: "Welcome & overview" },
    { label: "About", href: "/about", icon: Info, description: "Our story & leaders" },
    { label: "Events", href: "/events", icon: CalendarDays, description: "Upcoming & past faculty events" },
    { label: "News", href: "/news", icon: Newspaper, description: "Official announcements" },
    { label: "Resources", href: "/materials", icon: BookOpen, description: "Lecture notes & past questions" },
    { label: "CBT", href: "/cbt", icon: ClipboardCheck, description: "Practice exams & student records" },
    { label: "Contact", href: "/contact", icon: MessageCircleMore, description: "Get in touch with executives" },
];

const socialLinks = [
    { label: "X", href: "https://x.com/cissa_unilorin?s=21", icon: Twitter },
    { label: "Instagram", href: "https://www.instagram.com/cissaunilorin?igsh=MWJqaXRnMXB3djJ5ag==", icon: Instagram },
    { label: "TikTok", href: "https://www.tiktok.com/@cissa_unilorin?_r=1&_t=ZM-91XFVYEl1uF", icon: Music2 },
    { label: "YouTube", href: "https://youtube.com/@cissapulse?si=VJDMiDFlFSlCtSQp", icon: Youtube },
    { label: "WhatsApp TV", href: "https://wa.me/7059834118", icon: MessageCircleMore },
    { label: "WhatsApp Group", href: "https://chat.whatsapp.com/G5LkBmXDxQa1mYWBvhrMaa", icon: MessagesSquare },
];

export default function Navbar() {
    const pathname = usePathname();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [hasMounted, setHasMounted] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        setHasMounted(true);

        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!isMobileMenuOpen) return;

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsMobileMenuOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = originalOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isMobileMenuOpen]);

    return (
        <div className="fixed inset-x-0 top-0 z-50 pointer-events-none">
            <div
                className={`mx-auto w-full transition-all duration-300 pointer-events-auto px-3 sm:px-5 lg:px-8 ${
                    isScrolled
                        ? "mt-2 sm:mt-3 lg:max-w-6xl"
                        : "mt-3 sm:mt-4 lg:mt-6 lg:max-w-6xl"
                }`}
            >
                <header
                    className={`flex items-center justify-between gap-4 rounded-full border px-3.5 py-2 sm:px-5 sm:py-2.5 transition-all duration-300 ${
                        isScrolled
                            ? "border-white/20 bg-gradient-to-r from-[#160e07]/95 via-[#2b1a0c]/95 to-[#1a1008]/95 shadow-[0_14px_38px_rgba(16,10,4,0.38),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl"
                            : "border-white/15 bg-gradient-to-r from-[#1a1109]/88 via-[#2e1c0d]/86 to-[#1d1209]/88 shadow-[0_10px_30px_rgba(16,10,4,0.28),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl"
                    }`}
                >
                    <Link
                        href="/"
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
                        <div className="flex flex-col">
                            <span className="text-[1.05rem] font-bold tracking-tight text-white sm:text-[1.12rem] leading-none">
                                CISSA
                            </span>
                            <span className="hidden sm:inline-block text-[0.65rem] font-medium uppercase tracking-[0.16em] text-amber-200/70 mt-0.5">
                                Unilorin
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="ml-auto hidden items-center lg:flex" aria-label="Primary">
                        <ul className="flex items-center gap-1.5">
                            {navLinks.map((link) => {
                                const Icon = link.icon;
                                const isCbt = link.href === "/cbt";
                                const isActive =
                                    hasMounted &&
                                    (pathname === link.href ||
                                        ((link.href === "/news" ||
                                            link.href === "/events" ||
                                            link.href === "/materials" ||
                                            link.href === "/cbt") &&
                                            pathname.startsWith(link.href)));

                                return (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className={`group relative flex items-center rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                                                isActive
                                                    ? `bg-gradient-to-r from-[#8c4c0b] via-[#a85d12] to-[#c47a1f] text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] ${
                                                          isCbt ? "border border-white" : "border border-amber-300/35"
                                                      }`
                                                    : isCbt
                                                        ? "border border-white/85 bg-gradient-to-r from-[#8c4c0b]/70 via-[#a55c14]/70 to-[#c78628]/65 text-white font-semibold hover:border-white hover:from-[#8c4c0b] hover:via-[#a85d12] hover:to-[#cf8d2c]"
                                                        : "text-white/75 hover:text-white hover:bg-gradient-to-r hover:from-white/12 hover:to-white/5"
                                            }`}
                                        >
                                            {Icon && (
                                                <Icon
                                                    className={`mr-1.5 h-4 w-4 transition-transform ${
                                                        isActive
                                                            ? "text-white"
                                                            : isCbt
                                                                ? "text-amber-200 group-hover:scale-110"
                                                                : "text-amber-300/75 group-hover:text-amber-200 group-hover:scale-110"
                                                    }`}
                                                />
                                            )}
                                            <span>{link.label}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    {/* Mobile Menu Trigger Button */}
                    <button
                        type="button"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-white/15 to-white/5 text-white shadow-xs transition-all duration-200 hover:border-white/35 hover:from-white/25 hover:to-white/10 active:scale-95 lg:hidden"
                        aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={isMobileMenuOpen}
                        aria-controls="mobile-navigation-overlay"
                        onClick={() => setIsMobileMenuOpen((current) => !current)}
                    >
                        {isMobileMenuOpen ? (
                            <X className="h-5 w-5 text-white" />
                        ) : (
                            <Menu className="h-5 w-5 text-white" />
                        )}
                    </button>
                </header>

                {/* Mobile Navigation Drawer */}
                <div
                    id="mobile-navigation-overlay"
                    className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ${
                        isMobileMenuOpen
                            ? "pointer-events-auto opacity-100"
                            : "pointer-events-none opacity-0"
                    }`}
                    aria-hidden={!isMobileMenuOpen}
                >
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />

                    {/* Sheet Drawer */}
                    <div
                        className={`absolute inset-x-0 top-0 max-h-[92vh] flex flex-col overflow-y-auto rounded-b-3xl border-b border-amber-400/20 bg-gradient-to-b from-[#170f08] via-[#25170b] to-[#110a04] text-white shadow-[0_24px_64px_rgba(0,0,0,0.65)] transition-transform duration-300 ease-out ${
                            isMobileMenuOpen ? "translate-y-0" : "-translate-y-full"
                        }`}
                        style={{
                            paddingTop: "calc(env(safe-area-inset-top, 0px) + 1.25rem)",
                            paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1.5rem)",
                        }}
                    >
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,119,6,0.16),transparent_55%)]"
                        />

                        {/* Drawer Header */}
                        <div className="relative flex items-center justify-between border-b border-white/10 px-5 pb-4">
                            <Link
                                href="/"
                                className="flex items-center gap-2.5"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-amber-400/40">
                                    <Image
                                        src="/assets/cissa.png"
                                        alt="CISSA Logo"
                                        fill
                                        sizes="36px"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-base font-bold tracking-tight text-white leading-tight">
                                        CISSA
                                    </span>
                                    <span className="text-[0.68rem] font-medium tracking-wider text-amber-200/65 uppercase">
                                        Faculty of CIS • Unilorin
                                    </span>
                                </div>
                            </Link>

                            <button
                                type="button"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-white/15 to-white/5 text-white transition-all hover:border-white/35 hover:from-white/25 hover:to-white/10 active:scale-95"
                                aria-label="Close menu"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Navigation Links */}
                        <nav aria-label="Mobile primary" className="relative px-4 py-4">
                            <ul className="space-y-1.5">
                                {navLinks.map((link) => {
                                    const Icon = link.icon;
                                    const isCbt = link.href === "/cbt";
                                    const isActive =
                                        hasMounted &&
                                        (pathname === link.href ||
                                            ((link.href === "/news" ||
                                                link.href === "/events" ||
                                                link.href === "/materials" ||
                                                link.href === "/cbt") &&
                                                pathname.startsWith(link.href)));

                                    return (
                                        <li key={link.href}>
                                            <Link
                                                href={link.href}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className={`group flex items-center justify-between rounded-2xl p-3 transition-all duration-200 ${
                                                    isActive
                                                        ? "border border-amber-300/35 bg-gradient-to-r from-[#8c4c0b] via-[#a85d12] to-[#c78424] text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                                                        : isCbt
                                                            ? "border border-white/65 bg-gradient-to-r from-[#8c4c0b]/55 via-[#a55c14]/45 to-[#c78628]/40 text-white font-semibold hover:border-white hover:from-[#8c4c0b]/80 hover:to-[#c78628]/65"
                                                            : "border border-transparent bg-gradient-to-r from-white/[0.04] to-transparent text-white/85 hover:border-white/10 hover:from-white/10 hover:to-white/5 hover:text-white"
                                                }`}
                                            >
                                                <div className="flex items-center gap-3.5">
                                                    <div
                                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                                            isActive
                                                                ? "bg-white/20 text-white"
                                                                : isCbt
                                                                    ? "bg-white/15 text-amber-200 ring-1 ring-white/25"
                                                                    : "bg-gradient-to-br from-white/10 to-white/5 text-amber-300 group-hover:from-white/15 group-hover:to-white/10"
                                                        }`}
                                                    >
                                                        <Icon className="h-5 w-5" />
                                                    </div>
                                                    <div className="text-left">
                                                        <div className="text-base leading-tight flex items-center gap-2">
                                                            <span>{link.label}</span>
                                                            {isCbt && !isActive && (
                                                                <span className="rounded-full border border-white/30 bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                                                                    Portal
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div
                                                            className={`text-xs ${
                                                                isActive
                                                                    ? "text-white/85"
                                                                    : isCbt
                                                                        ? "text-amber-100/80"
                                                                        : "text-white/55"
                                                            }`}
                                                        >
                                                            {link.description}
                                                        </div>
                                                    </div>
                                                </div>

                                                <ChevronRight
                                                    className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${
                                                        isActive
                                                            ? "text-white"
                                                            : isCbt
                                                                ? "text-white/80"
                                                                : "text-white/30"
                                                    }`}
                                                />
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </nav>

                        {/* Quick Action Button */}
                        <div className="relative px-4 pt-1 pb-3">
                            <a
                                href="https://chat.whatsapp.com/G5LkBmXDxQa1mYWBvhrMaa"
                                target="_blank"
                                rel="noreferrer"
                                className="group flex items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-500/20 via-emerald-500/10 to-teal-500/15 border border-emerald-400/30 p-3 text-emerald-300 transition-all hover:from-emerald-500/30 hover:to-teal-500/25 active:scale-[0.99]"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-neutral-950 font-bold">
                                        <MessagesSquare className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold text-white">
                                            Join CISSA WhatsApp
                                        </div>
                                        <div className="text-xs text-emerald-300/80">
                                            Get daily faculty updates
                                        </div>
                                    </div>
                                </div>
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </a>
                        </div>

                        {/* Social Links Footer */}
                        <div className="relative mt-auto border-t border-white/10 px-5 pt-4">
                            <p className="text-[0.65rem] font-bold uppercase tracking-[0.25em] text-white/50 mb-3">
                                Stay Connected
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                                {socialLinks.map((social) => {
                                    const SocialIcon = social.icon;
                                    return (
                                        <a
                                            key={social.label}
                                            href={social.href}
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label={social.label}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 transition-all hover:border-white/40 hover:bg-white/15 hover:text-white active:scale-95"
                                        >
                                            <SocialIcon className="h-4 w-4" />
                                        </a>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
