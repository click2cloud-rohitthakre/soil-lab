export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="no-print border-t border-leaf-100 bg-white/70 mt-6">
      <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-6 w-auto" />
          <span className="text-xs text-gray-500">
            AI-Based Soil Testing Lab · supported by <b className="text-gray-600">Click2Cloud</b> &amp; <b className="text-gray-600">Microsoft Research</b>
          </span>
        </div>
        <div className="text-xs text-gray-500">
          📞 +91 7263975000 · ✉ contact@agripilot.ai · © {year} AgriPilot.ai
        </div>
      </div>
    </footer>
  );
}
