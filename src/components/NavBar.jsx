"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang, LANGS } from "@/lib/i18n";

const groups = [
  { titleKey: "g_overview", items: [
    { href: "/", key: "dashboard", icon: "🏠" },
    { href: "/insights", key: "insights", icon: "📊" },
  ] },
  { titleKey: "g_records", items: [
    { href: "/clients", key: "clients", icon: "👨‍🌾" },
    { href: "/samples", key: "samples", icon: "🧪" },
    { href: "/billing", key: "billing", icon: "🧾" },
  ] },
  { titleKey: "g_ai", items: [
    { href: "/leaf", key: "cropDisease", icon: "🍃" },
    { href: "/soil-scan", key: "soilScan", icon: "🟤" },
    { href: "/pesticide", key: "pesticide", icon: "🧴" },
    { href: "/crops", key: "crops", icon: "🌾" },
  ] },
  { titleKey: "g_field", items: [
    { href: "/map", key: "map", icon: "🗺️" },
    { href: "/weather", key: "weather", icon: "🌦️" },
    { href: "/water", key: "water", icon: "💧" },
    { href: "/guide", key: "guide", icon: "📖" },
  ] },
  { titleKey: "", items: [
    { href: "/settings", key: "settings", icon: "⚙️" },
  ] },
];

export default function NavBar() {
  const pathname = usePathname();
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const h = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* Trigger */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="flex items-center gap-2 text-white/90 hover:bg-white/10 rounded-lg px-3 py-1.5 transition-colors"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline text-sm font-medium">{t("menu")}</span>
      </button>

      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        className={`no-print fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      />

      {/* Drawer */}
      <aside
        className={`no-print fixed right-0 top-0 h-full w-72 max-w-[85vw] z-50 bg-white shadow-2xl flex flex-col transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-gray-100 shrink-0">
          <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-6 w-auto" />
          <button onClick={() => setOpen(false)} aria-label="Close" className="text-gray-400 hover:text-gray-700 text-xl leading-none w-8 h-8 rounded-lg hover:bg-gray-100">✕</button>
        </div>

        {/* Language switcher */}
        <div className="px-3 pt-3">
          <div className="px-2 mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">{t("language")}</div>
          <div className="grid grid-cols-3 gap-1.5">
            {LANGS.map((l) => (
              <button key={l.code} onClick={() => setLang(l.code)}
                className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${lang === l.code ? "border-leaf-600 bg-leaf-50 text-leaf-700" : "border-gray-200 text-gray-500 hover:border-leaf-300"}`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {groups.map((g, gi) => (
            <div key={gi}>
              {g.titleKey && <div className="px-2 mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">{t(g.titleKey)}</div>}
              <div className="space-y-0.5">
                {g.items.map((n) => {
                  const active = isActive(n.href);
                  return (
                    <Link
                      key={n.href}
                      href={n.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                        active ? "bg-leaf-600 text-white font-semibold shadow-sm" : "text-gray-700 hover:bg-leaf-50"
                      }`}
                    >
                      <span className="text-base w-5 text-center">{n.icon}</span>
                      {t(n.key)}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-4 py-3 border-t border-gray-100 text-[11px] text-gray-400">
          AgriPilot.ai · Soil Testing Lab
        </div>
      </aside>
    </>
  );
}
