"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const groups = [
  { title: "Overview", items: [
    { href: "/", label: "Dashboard", icon: "🏠" },
    { href: "/insights", label: "Insights", icon: "📊" },
  ] },
  { title: "Records", items: [
    { href: "/clients", label: "Clients", icon: "👨‍🌾" },
    { href: "/samples", label: "Samples", icon: "🧪" },
    { href: "/billing", label: "Billing", icon: "🧾" },
  ] },
  { title: "AI Tools", items: [
    { href: "/leaf", label: "Crop Disease Scan", icon: "🍃" },
    { href: "/soil-scan", label: "Soil Scan", icon: "🟤" },
    { href: "/pesticide", label: "Pesticide Scan", icon: "🧴" },
    { href: "/crops", label: "Crops & Fertilizer", icon: "🌾" },
  ] },
  { title: "Field & Sensors", items: [
    { href: "/map", label: "Map", icon: "🗺️" },
    { href: "/weather", label: "Weather", icon: "🌦️" },
    { href: "/water", label: "Water Test", icon: "💧" },
    { href: "/guide", label: "Soil Guide", icon: "📖" },
  ] },
  { title: "", items: [
    { href: "/settings", label: "Settings", icon: "⚙️" },
  ] },
];

export default function NavBar() {
  const pathname = usePathname();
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
        <span className="hidden sm:inline text-sm font-medium">Menu</span>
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

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {groups.map((g, gi) => (
            <div key={gi}>
              {g.title && <div className="px-2 mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">{g.title}</div>}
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
                      {n.label}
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
