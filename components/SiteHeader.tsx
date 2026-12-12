"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CalendarDays, Menu, X } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { locale, t } = useLocale();

  const NAV_LINKS = [
    { href: "/events", label: t.nav.events, icon: CalendarDays },
    { href: "/#outings", label: locale === "en" ? "Explore" : "二戸をめぐる" },
    { href: "/powers", label: t.nav.powers },
    { href: "/graph", label: t.nav.graph },
    { href: "/movement", label: t.nav.movement },
    { href: "/actors", label: t.nav.actors },
    { href: "/methodology", label: t.nav.methodology },
    { href: "/about", label: t.nav.about },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 border-b border-[#e2e8f0] backdrop-blur-md shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2 transition-opacity hover:opacity-80 sm:gap-3">
          <Image
            src="/rogo.png"
            alt="ニノヘミライ ロゴ"
            width={44}
            height={44}
            className="size-9 shrink-0 rounded-lg object-contain sm:size-11"
            priority
          />
          <div className="flex flex-col leading-none">
            <span className="truncate text-base font-bold tracking-tight text-[#0f172a]">{t.siteName}</span>
            <span className="text-xs text-[#475569] hidden sm:block">{t.siteTagline}</span>
          </div>
        </Link>

        <nav aria-label="メインメニュー" className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
              className={`nav-link px-2.5 py-1.5 rounded text-sm transition-colors font-medium ${
                pathname.startsWith(link.href)
                  ? "bg-[#eee9f9] text-[#49388d] font-semibold"
                  : "text-[#475569] hover:text-[#0f172a] hover:bg-[#f1f5f9]"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                {link.icon && <link.icon className="w-4 h-4" aria-hidden="true" />}
                {link.label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link href="/events" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#eee9f9] px-2.5 text-sm font-bold text-[#49388d] lg:hidden" onClick={() => setMenuOpen(false)}>
            <CalendarDays className="hidden size-4 min-[360px]:block" aria-hidden="true" /> {t.nav.events}
          </Link>
          <button
            className="touch-target rounded p-2 text-[#475569] transition-colors hover:bg-[#f1f5f9] lg:!hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="メニュー"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#e2e8f0] bg-white menu-slide-in lg:hidden">
          <nav aria-label="メインメニュー" className="max-w-5xl mx-auto px-4 py-3 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 min-h-[44px] flex items-center rounded text-base font-medium transition-colors ${
                  pathname.startsWith(link.href)
                    ? "bg-[#e0f2f7] text-[#0e6b7c]"
                    : "text-[#475569] hover:text-[#0f172a] hover:bg-[#f1f5f9]"
                }`}
                onClick={() => setMenuOpen(false)}
              >
                <span className="inline-flex items-center gap-2">
                  {link.icon && <link.icon className="w-4 h-4" aria-hidden="true" />}
                  {link.label}
                </span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
