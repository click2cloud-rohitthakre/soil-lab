"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/insights", label: "Insights" },
  { href: "/clients", label: "Clients" },
  { href: "/samples", label: "Samples" },
  { href: "/map", label: "Map" },
  { href: "/weather", label: "Weather" },
  { href: "/leaf", label: "Crop Disease Scan" },
  { href: "/soil-scan", label: "Soil Scan" },
  { href: "/pesticide", label: "Pesticide Scan" },
  { href: "/crops", label: "Crops" },
  { href: "/billing", label: "Billing" },
  { href: "/guide", label: "Soil Guide" },
  { href: "/settings", label: "Settings" },
];

export default function NavBar() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 text-sm shrink-0">
      {navItems.map((n) => {
        const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            className={`px-3 py-1.5 rounded transition-colors whitespace-nowrap ${
              active ? "text-accent-400 font-semibold" : "text-white hover:bg-leaf-600"
            }`}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
