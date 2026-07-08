"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { getCrop } from "@/lib/crops";

const PER_ACRE = 2.47;
const r0 = (x) => Math.round(x);

export default function CropGuidePage({ params }) {
  const { slug } = use(params);
  const name = decodeURIComponent(slug);
  const crop = getCrop(name);
  const [paid, setPaid] = useState(null); // null=checking

  useEffect(() => {
    setPaid(localStorage.getItem(`agri_guide_paid_${name.toLowerCase()}`) === "1");
  }, [name]);

  if (!crop) return <div className="p-6 text-red-600">Crop not found. <Link href="/crops" className="underline">Back to Crops</Link></div>;
  if (paid === null) return <div className="p-6 text-gray-500">Loading…</div>;

  if (!paid) {
    return (
      <div className="max-w-md mx-auto mt-10 text-center">
        <div className="bg-white rounded-2xl shadow p-8 border border-gray-100">
          <div className="text-4xl mb-2">🔒</div>
          <h1 className="text-xl font-bold text-gray-800">Guide locked</h1>
          <p className="text-gray-500 text-sm mt-1">
            The <b>{crop.name}</b> Full Fertilizer SOP Guide is a paid guide (₹900). Purchase it from the Crops page.
          </p>
          <Link href="/crops" className="inline-block mt-5 bg-leaf-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold">
            ← Go to Crops
          </Link>
        </div>
      </div>
    );
  }

  // Per-acre nutrient doses from the crop RDF
  const N = crop.n / PER_ACRE, P = crop.p / PER_ACRE, K = crop.k / PER_ACRE;
  const urea = r0(N / 0.46), dap = r0(P / 0.46), ssp = r0(P / 0.16), mop = r0(K / 0.6);
  const nBasal = r0(N / 3), nTop = r0((N * 2) / 3);

  return (
    <div className="rpt-page rounded-2xl p-4 md:p-6">
      <div className="no-print flex gap-3 mb-4">
        <Link href="/crops" className="px-4 py-2 rounded-lg border border-gray-300 text-sm">← Back</Link>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-leaf-600 text-white text-sm font-medium">
          🖨 Download / Save as PDF
        </button>
      </div>

      <div className="print-area bg-white mx-auto max-w-3xl p-8 shadow border border-gray-200 text-[13px] text-gray-800">
        <div className="text-center border-b-2 border-leaf-700 pb-3 mb-4">
          <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-10 mx-auto mb-2" />
          <p className="text-xs text-gray-500">AI-based Soil Testing Lab · supported by Click2Cloud &amp; Microsoft Research</p>
        </div>

        <div className="rounded-lg py-2.5 px-4 mb-4 text-center text-white text-xl font-extrabold"
          style={{ background: "linear-gradient(90deg,#2f7d40,#3f7de0,#f7941d)", WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}>
          {crop.name.toUpperCase()} — FULL FERTILIZER SOP GUIDE
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-1 mb-4">
          <KV k="Crop" v={crop.name} />
          <KV k="Category" v={crop.category} />
          <KV k="Season" v={crop.season} />
          <KV k="Recommended Dose (RDF)" v={`${crop.n} : ${crop.p} : ${crop.k} kg/ha (N:P₂O₅:K₂O)`} />
        </div>

        <Section title="1. Recommended Fertilizer Dose (per acre)">
          <table className="w-full border-collapse mb-2">
            <thead className="bg-leaf-50"><tr className="text-left">
              <th className="border border-gray-300 px-2 py-1">Nutrient</th>
              <th className="border border-gray-300 px-2 py-1">Dose (kg/acre)</th>
              <th className="border border-gray-300 px-2 py-1">Fertilizer source</th>
            </tr></thead>
            <tbody>
              <tr><td className="border border-gray-300 px-2 py-1">Nitrogen (N)</td><td className="border border-gray-300 px-2 py-1">{r0(N)} kg</td><td className="border border-gray-300 px-2 py-1">≈ {urea} kg Urea</td></tr>
              <tr><td className="border border-gray-300 px-2 py-1">Phosphorus (P₂O₅)</td><td className="border border-gray-300 px-2 py-1">{r0(P)} kg</td><td className="border border-gray-300 px-2 py-1">≈ {dap} kg DAP or {ssp} kg SSP</td></tr>
              <tr><td className="border border-gray-300 px-2 py-1">Potassium (K₂O)</td><td className="border border-gray-300 px-2 py-1">{r0(K)} kg</td><td className="border border-gray-300 px-2 py-1">≈ {mop} kg MOP</td></tr>
            </tbody>
          </table>
          <p className="text-xs text-gray-500">These are general doses; adjust to your soil test report (low soil = more, high soil = less).</p>
        </Section>

        <Section title="2. Application Schedule">
          <ul className="list-disc pl-5 space-y-1">
            <li><b>Basal (at sowing/planting):</b> full Phosphorus ({r0(P)} kg P₂O₅) + full Potassium ({r0(K)} kg K₂O) + {nBasal} kg N.</li>
            <li><b>Top-dressing:</b> remaining ~{nTop} kg N in 2 equal splits (e.g. 25–30 &amp; 45–60 days after sowing).</li>
            <li>Apply fertilizer near the root zone; avoid broadcasting on wet foliage.</li>
          </ul>
        </Section>

        <Section title="3. Standard Operating Procedure (step-by-step)">
          <ol className="list-decimal pl-5 space-y-1.5">
            <li><b>Soil test first:</b> collect a representative sample and test pH, EC, OC and N-P-K before deciding doses.</li>
            <li><b>Land preparation:</b> plough well; mix <b>2–4 tonne/acre FYM/compost</b> into the soil 2–3 weeks before sowing.</li>
            <li><b>Basal dose (at sowing/planting):</b> apply full P₂O₅ ({r0(P)} kg) via {dap} kg DAP (or {ssp} kg SSP), full K₂O ({r0(K)} kg) via {mop} kg MOP, and {nBasal} kg N — mix into the root zone.</li>
            <li><b>1st top-dressing (≈ 25–30 days):</b> apply {r0(nTop / 2)} kg N (≈ {r0(nTop / 2 / 0.46)} kg urea) near the plant line, then irrigate.</li>
            <li><b>2nd top-dressing (≈ 45–60 days):</b> apply remaining {r0(nTop / 2)} kg N (≈ {r0(nTop / 2 / 0.46)} kg urea).</li>
            <li><b>Micronutrient correction:</b> if the soil report flags Zn/Fe/B deficiency, apply/spray as noted below.</li>
            <li><b>Record & monitor:</b> note dates and quantities; watch for deficiency symptoms and correct with a foliar spray.</li>
          </ol>
        </Section>

        <Section title="4. Organic Matter & Micronutrients">
          <ul className="list-disc pl-5 space-y-1">
            <li>Apply <b>2–4 tonne/acre well-rotted FYM / compost</b> before sowing.</li>
            <li>If soil test shows deficiency: Zinc → 10 kg/acre zinc sulphate; Sulphur → gypsum; Boron → 2 kg/acre borax.</li>
            <li>Use bio-fertilizers (Azotobacter / PSB) to improve nutrient use efficiency.</li>
          </ul>
        </Section>

        <Section title="5. Best Practices">
          <ul className="list-disc pl-5 space-y-1">
            <li>Always base final doses on a fresh soil test for the field.</li>
            <li>Ensure proper irrigation/drainage; split N to reduce losses.</li>
            <li>Maintain recommended plant spacing for {crop.name} for best response to fertilizer.</li>
          </ul>
        </Section>

        <div className="mt-8 pt-3 border-t-2 border-leaf-700 flex flex-col items-center">
          <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-6 mb-1" />
          <p className="text-[11px] text-gray-500 text-center">Premium Crop Guide · AgriPilot.ai · General guidance — consult your local agriculture officer.</p>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-4">
      <h3 className="font-bold text-leaf-700 border-b border-gray-200 pb-1 mb-2">{title}</h3>
      {children}
    </div>
  );
}
function KV({ k, v }) {
  return (
    <div className="flex gap-2"><span className="text-gray-500 min-w-[150px]">{k}:</span><span className="font-medium">{v}</span></div>
  );
}
