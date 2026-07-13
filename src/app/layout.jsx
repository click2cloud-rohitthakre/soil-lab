import "./globals.css";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import LogoutButton from "@/components/LogoutButton";
import LiveClock from "@/components/LiveClock";
import AgriBot from "@/components/AgriBot";
import IntroSplash from "@/components/IntroSplash";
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
    <html lang="en">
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
          <header className="no-print bg-leaf-700 text-white shadow">
            <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4 overflow-x-auto">
              <Link href="/" className="flex items-center gap-3 shrink-0">
                <span className="bg-white rounded-lg px-3 py-1.5 inline-flex items-center shadow-sm">
                  <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-6 w-auto" />
                </span>
                <span className="hidden md:inline text-sm font-medium text-leaf-100/90 border-l border-leaf-500 pl-3">
                  Soil Testing Lab
                </span>
              </Link>
              <NavBar />
              <div className="ml-auto shrink-0 flex items-center gap-4">
                <LiveClock />
                <LogoutButton />
              </div>
            </div>
          </header>
          <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">{children}</main>
          <Footer />
        </div>
        <AgriBot />
        <IntroSplash />
      </body>
    </html>
  );
}
