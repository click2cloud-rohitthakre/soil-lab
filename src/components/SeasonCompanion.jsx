"use client";

import { getCrop } from "@/lib/crops";
import { buildSeasonPlan, seasonPlanText } from "@/lib/season";

// A stage-by-stage crop calendar built from the soil report + intended crop.
// Shown on the sample page; sharable on WhatsApp.
export default function SeasonCompanion({ result, sample }) {
  const crop = getCrop(sample?.crop_intended);
  const plan = crop && result ? buildSeasonPlan(result, crop) : null;
  if (!plan) {
    if (sample?.crop_intended && !crop) {
      return (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-500">
          🗓️ Season Companion: crop “{sample.crop_intended}” reference me nahi hai — kisi listed crop ko intended
          crop set karein to poora season plan mil jayega.
        </div>
      );
    }
    return null;
  }

  function shareWhatsApp() {
    const text = seasonPlanText(plan, sample);
    const phone = (sample?.client_phone || "").replace(/[^0-9]/g, "");
    const to = phone ? (phone.length === 10 ? "91" + phone : phone) : "";
    const url = `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div
        className="px-5 py-3 text-white flex items-center justify-between flex-wrap gap-2"
        style={{ background: "linear-gradient(120deg,#1f7a4d,#2f7d40 60%,#d98a2b)" }}
      >
        <h2 className="font-bold flex items-center gap-2">🗓️ AI Season Companion — {plan.crop}</h2>
        <button
          onClick={shareWhatsApp}
          className="bg-white/15 hover:bg-white/25 text-white text-xs font-semibold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5"
        >
          <span>📲</span> Share on WhatsApp
        </button>
      </div>

      <div className="p-5">
        <p className="text-xs text-gray-500 mb-4">{plan.note}</p>

        {/* Timeline */}
        <ol className="relative border-l-2 border-leaf-200 ml-3 space-y-5">
          {plan.stages.map((st, i) => (
            <li key={i} className="ml-5">
              <span className="absolute -left-[13px] flex items-center justify-center w-6 h-6 rounded-full bg-leaf-600 text-white text-xs shadow">
                {i + 1}
              </span>
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <h3 className="font-semibold text-gray-800">
                  <span className="mr-1">{st.icon}</span>{st.title}
                </h3>
                <span className="text-[11px] font-semibold text-leaf-700 bg-leaf-50 px-2 py-0.5 rounded-full">
                  {st.timing}
                </span>
              </div>
              <ul className="mt-1.5 space-y-1">
                {st.actions.map((a, j) => (
                  <li key={j} className="flex gap-2 text-sm text-gray-700">
                    <span className="text-leaf-500 mt-0.5">▸</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p className="text-[11px] text-gray-400 mt-4">
          General guidance based on this soil report and {plan.crop} RDF. Local agriculture officer / KVK ki salah
          se fine-tune karein.
        </p>
      </div>
    </div>
  );
}
