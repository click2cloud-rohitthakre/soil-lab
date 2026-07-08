import Link from "next/link";
import { StepArt } from "@/components/guide-illustrations";

const STEPS = [
  {
    icon: "🗺️",
    title: "Plan & divide the field",
    text: "Split the farm into uniform plots based on soil colour, slope, crop and past fertiliser use. Take a separate composite sample from each different area — never mix soil from very different fields.",
  },
  {
    icon: "📍",
    title: "Pick the right spots (zig-zag)",
    text: "Walk across the plot in a zig-zag pattern and mark 8–15 spots per acre. Skip bunds, wet patches, spots under trees, near manure/compost heaps, and recently fertilised strips.",
  },
  {
    icon: "🧹",
    title: "Clean the surface",
    text: "At each spot, scrape away grass, crop residue, stones and litter from the top so you sample real soil, not surface debris.",
  },
  {
    icon: "⛏️",
    title: "Dig to the correct depth",
    text: "Make a V-shaped cut with a spade or auger to 15 cm (0–15 cm) for most field crops; 0–30 cm for orchards and deep-rooted crops. Take a 2–3 cm thick slice from one side of the V.",
  },
  {
    icon: "🪣",
    title: "Collect sub-samples in one bucket",
    text: "Put the soil from every spot into a single clean plastic bucket. All 8–15 spots together make one 'composite' sample that represents the whole plot.",
  },
  {
    icon: "🌀",
    title: "Mix & reduce (quartering)",
    text: "Break the lumps and mix thoroughly on a clean sheet. Divide the heap into 4 parts, keep 2 opposite parts and discard the rest. Repeat until about 500 g of soil remains.",
  },
  {
    icon: "☀️",
    title: "Air-dry in shade",
    text: "Spread the sample on clean paper and dry it in shade — never in direct sun, on metal, or in an oven, as heat changes the results.",
  },
  {
    icon: "🏷️",
    title: "Label & pack",
    text: "Put the soil in a clean cloth or plastic bag with a label inside and outside: farmer name, village, survey/khasra no., field, date, sampling depth, crop to be grown, and irrigated/rainfed.",
  },
  {
    icon: "📦",
    title: "Store & submit to the lab",
    text: "Keep the packed sample in a cool, dry place away from fertilisers and chemicals. Send it to the lab as soon as possible — ideally within a week — and register it in AgriPilot.ai.",
  },
];

const DOS = [
  "Sample before sowing or right after harvest",
  "Use clean tools, bucket and bags",
  "Take many sub-samples for a true average",
  "Re-test the same field every 2–3 years",
  "Air-dry in shade before packing",
];

const DONTS = [
  "Don't sample wet soil just after rain or irrigation",
  "Don't sample near bunds, trees, manure heaps or ash",
  "Don't sample recently fertilised strips",
  "Don't store soil in old fertiliser/chemical bags",
  "Don't dry the sample in direct sun or with heat",
];

export const metadata = { title: "Soil Sampling Guide — AgriPilot.ai" };

export default function GuidePage() {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <div
        className="rounded-2xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden"
        style={{ background: "linear-gradient(120deg,#256432 0%,#2f7d40 45%,#3f7de0 100%)" }}
      >
        <div className="absolute -right-6 -bottom-6 text-[120px] opacity-15 select-none">🌱</div>
        <p className="text-white/70 text-xs tracking-[0.25em] font-semibold">AGRIPILOT.AI · FIELD GUIDE</p>
        <h1 className="text-3xl md:text-4xl font-extrabold mt-2">How to Collect &amp; Store a Soil Sample</h1>
        <p className="text-white/85 mt-2 max-w-2xl">
          A good soil test starts in the field. Follow these 9 simple steps to collect a
          representative sample so your report and fertiliser advice are accurate.
        </p>
      </div>

      {/* Steps flow with illustrations + arrows */}
      <div className="space-y-1">
        {STEPS.map((s, i) => (
          <div key={i}>
            <div
              className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col sm:flex-row items-center gap-5 hover:shadow-md transition-shadow ${
                i % 2 === 1 ? "sm:flex-row-reverse" : ""
              }`}
            >
              {/* Illustration */}
              <div className="shrink-0 w-32 h-28 rounded-xl bg-gradient-to-br from-leaf-50 to-blue-50 p-2 flex items-center justify-center">
                <StepArt index={i} />
              </div>
              {/* Text */}
              <div className={`flex-1 text-center ${i % 2 === 1 ? "sm:text-right" : "sm:text-left"}`}>
                <div className={`flex items-center gap-2 justify-center ${i % 2 === 1 ? "sm:justify-end" : "sm:justify-start"}`}>
                  <span className="w-9 h-9 rounded-full bg-gradient-to-br from-leaf-600 to-leaf-700 text-white font-bold flex items-center justify-center shadow text-sm">
                    {i + 1}
                  </span>
                  <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                    <span>{s.icon}</span> {s.title}
                  </h3>
                </div>
                <p className="text-gray-600 text-sm mt-2 leading-relaxed max-w-xl inline-block">{s.text}</p>
              </div>
            </div>

            {/* Downward flow arrow */}
            {i < STEPS.length - 1 && (
              <div className="flex justify-center py-1">
                <div className="w-9 h-9 rounded-full bg-leaf-100 flex items-center justify-center text-leaf-700 shadow-sm">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M12 4 v14 M6 13 l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Do's and Don'ts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-green-200 p-5">
          <h3 className="font-bold text-green-700 mb-3 flex items-center gap-2">✅ Do</h3>
          <ul className="space-y-2">
            {DOS.map((d, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700">
                <span className="text-green-600 mt-0.5">✔</span> {d}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-5">
          <h3 className="font-bold text-red-700 mb-3 flex items-center gap-2">⛔ Don't</h3>
          <ul className="space-y-2">
            {DONTS.map((d, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700">
                <span className="text-red-500 mt-0.5">✕</span> {d}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* What to submit */}
      <div className="rounded-xl p-5 border border-blue-200" style={{ background: "linear-gradient(90deg,#eef4fb,#f4f9f0)" }}>
        <h3 className="font-bold text-gray-800 mb-2">📋 What to submit to the lab</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700">
          <div className="flex gap-2"><span>🧪</span> About <b>500 g</b> of air-dried, well-mixed soil</div>
          <div className="flex gap-2"><span>🏷️</span> A label: name, village, survey no., date</div>
          <div className="flex gap-2"><span>🌾</span> Crop to be grown &amp; irrigated / rainfed</div>
          <div className="flex gap-2"><span>📏</span> Sampling depth (e.g. 0–15 cm)</div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center py-2">
        <p className="text-gray-600 text-sm mb-3">Sample ready? Register it and record the test results in AgriPilot.ai.</p>
        <Link href="/samples?new=1" className="inline-block bg-leaf-600 hover:bg-leaf-700 text-white px-6 py-3 rounded-lg font-semibold shadow">
          + Register a Sample
        </Link>
      </div>
    </div>
  );
}
