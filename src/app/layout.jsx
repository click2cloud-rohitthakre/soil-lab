import "./globals.css";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import NavBar from "@/components/NavBar";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display", display: "swap" });
import LogoutButton from "@/components/LogoutButton";
import LiveClock from "@/components/LiveClock";
import AgriBot from "@/components/AgriBot";
import IntroSplash from "@/components/IntroSplash";
import Onboarding from "@/components/Onboarding";
import Footer from "@/components/Footer";

export const metadata = {
  title: "AgriPilot.ai — Soil Testing Lab",
  description: "Soil testing laboratory management by AgriPilot.ai",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "AgriPilot.ai", statusBarStyle: "default" },
  icons: { apple: "/app-icon.svg" },
};

export const viewport = {
  themeColor: "#256432",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body>
        {/* Subtle branded backdrop: soft brand-green wash + faint tiled logo mark */}
        <div
          aria-hidden
          className="no-print fixed inset-0 -z-10 pointer-events-none"
          style={{ background: "radial-gradient(circle at 15% 0%, #e7efe8 0%, #f2f5f1 45%, #eef2ee 100%)" }}
        />
        <div
          aria-hidden
          className="no-print fixed inset-0 -z-10 pointer-events-none"
          style={{
            backgroundImage: "url('/app-icon.svg')",
            backgroundRepeat: "repeat",
            backgroundSize: "110px 110px",
            opacity: 0.04,
          }}
        />
        <div className="min-h-screen flex flex-col">
          <header className="no-print sticky top-0 z-30 text-white shadow-soft border-b border-white/10"
            style={{ background: "linear-gradient(90deg,#16241a 0%,#22392b 45%,#2c4a38 100%)" }}>
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
              <Link href="/" className="flex items-center gap-3 shrink-0">
                <span className="bg-white rounded-lg px-2.5 py-1.5 inline-flex items-center shadow-sm">
                  <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-6 w-auto" />
                </span>
                <span className="hidden sm:flex flex-col leading-tight border-l border-white/15 pl-3">
                  <span className="text-[13px] font-semibold text-white/95">Soil Testing Lab</span>
                  <span className="text-[10px] tracking-[0.18em] text-leaf-200/70 uppercase">Agronomy Suite</span>
                </span>
              </Link>
              <div className="ml-auto shrink-0 flex items-center gap-2 sm:gap-4">
                <LiveClock />
                <LogoutButton />
                <NavBar />
              </div>
            </div>
          </header>
          <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">{children}</main>
          <Footer />
        </div>
        <AgriBot />
        <IntroSplash />
        <Onboarding />
      </body>
    </html>
  );
}
