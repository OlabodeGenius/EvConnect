"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarCheck2, CarFront, Compass, LayoutGrid, LogIn, Moon, Search, Settings, User } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { useI18n } from "@/i18n/i18n-context";
import { LanguageSwitcher } from "@/components/language-switcher";

const tabs = [
  { href: "/", key: "nav.explore" as const, icon: Compass },
  { href: "/reserved", key: "nav.reserved" as const, icon: CalendarCheck2 },
  { href: "/vehicle", key: "nav.vehicle" as const, icon: CarFront },
  { href: "/profile", key: "nav.profile" as const, icon: User }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const { data: session } = useSession();

  return (
    <div className="mx-auto min-h-screen max-w-[1400px] pb-24 pt-4 md:px-6 md:pt-6 lg:grid lg:grid-cols-[220px_1fr] lg:gap-6 lg:pb-6">
      <aside className="glass-card hidden h-[calc(100vh-3rem)] rounded-3xl p-4 lg:sticky lg:top-6 lg:block">
        <div className="mb-8 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.8)]" />
          <h1 className="text-xl font-bold text-emerald-300">ChargeReserve</h1>
        </div>
        <div className="space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={`desktop-${tab.href}`}
                href={tab.href}
                className={[
                  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
                  active ? "bg-emerald-400/20 text-emerald-200" : "text-emerald-100/65 hover:bg-emerald-900/25 hover:text-emerald-100"
                ].join(" ")}
              >
                <Icon size={16} />
                {t(tab.key)}
              </Link>
            );
          })}
        </div>
        <div className="mt-6 border-t border-emerald-500/10 pt-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-emerald-400/50">{t("nav.tools")}</p>
          <div className="space-y-1">
            <Link
              href="/tools"
              className={[
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
                pathname.startsWith("/tools") ? "bg-emerald-400/15 text-emerald-200" : "text-emerald-100/55 hover:bg-emerald-900/25 hover:text-emerald-100"
              ].join(" ")}
            >
              <LayoutGrid size={16} />
              {t("nav.tools")}
            </Link>
            <Link
              href="/auth/login"
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-emerald-100/55 transition hover:bg-emerald-900/25 hover:text-emerald-100"
            >
              <LogIn size={16} />
              {session?.user?.email ? session.user.email.slice(0, 18) + (session.user.email.length > 18 ? "…" : "") : t("nav.login")}
            </Link>
          </div>
        </div>
      </aside>

      <div className="px-4 lg:px-0">
        <header className="glass-card mb-5 flex items-center justify-between rounded-2xl px-4 py-3">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.8)]" />
            <h1 className="text-xl font-bold text-emerald-300">ChargeReserve</h1>
          </div>
          <div className="hidden text-sm text-emerald-200/75 lg:block">{t("header.subtitle")}</div>
          <div className="flex items-center gap-2 text-emerald-100/85">
            <Link href="/tools" className="rounded-full border border-emerald-400/15 p-2 lg:hidden" title={t("nav.tools")}>
              <LayoutGrid size={16} />
            </Link>
            <LanguageSwitcher />
            <button type="button" className="rounded-full border border-emerald-400/15 p-2">
              <Search size={16} />
            </button>
            <button type="button" className="rounded-full border border-emerald-400/15 p-2">
              <Moon size={16} />
            </button>
            <Link href="/auth/login" className="rounded-full border border-emerald-400/15 p-2" title={t("nav.login")}>
              <LogIn size={16} />
            </Link>
            <button type="button" className="rounded-full border border-emerald-400/15 p-2">
              <Bell size={16} />
            </button>
            <button type="button" className="rounded-full border border-emerald-400/15 p-2">
              <Settings size={16} />
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>

      <nav className="glass-card fixed bottom-3 left-1/2 z-40 w-[min(96vw,620px)] -translate-x-1/2 rounded-2xl px-4 py-3 lg:hidden">
        <div className="grid grid-cols-4 text-center text-xs text-emerald-100/75">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link key={tab.href} href={tab.href} className={active ? "text-emerald-300" : "text-emerald-100/65"}>
                <span className="mb-1 flex justify-center">
                  <Icon size={14} />
                </span>
                {t(tab.key)}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
