"use client";

import { getParameters, rateParameter, buildDosePlan, computeSoilScore } from "@/lib/soil";
import { getCrop } from "@/lib/crops";
import { ScoreGauge } from "@/components/charts";
import FertilizerCost from "@/components/FertilizerCost";

const PARAMS = getParameters();
const toneColor = { good: "#166534", warn: "#92400e", bad: "#b91c1c" };
const toneBg = { good: "#e7f6ec", warn: "#fdf3e2", bad: "#fdeaea" };
const exact = { WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" };

function KV({ k, v }) {
  return (
    <div className="flex gap-2">
      <span className="text-gray-500 min-w-[120px]">{k}:</span>
      <span className="font-medium">{v || "—"}</span>
    </div>
  );
}

// The soil health report body — shared by the internal and public report pages.
export default function ReportDocument({ sample, lab = {} }) {
  const res = sample.result;
  if (!res) return null;
  const score = computeSoilScore(res);
  const crop = getCrop(sample.crop_intended);
  const plan = buildDosePlan(res, crop) || { npk: [], others: [] };
  const signatory = lab.report_signatory || "Rohit Thakre";

  return (
    <div className="print-area bg-white mx-auto max-w-3xl p-8 shadow border border-gray-200 text-[13px] text-gray-800">
      {/* Header: company logo + lab details */}
      <div className="text-center border-b-2 border-leaf-700 pb-3 mb-4">
        <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-11 mx-auto mb-2" />
        {lab.lab_name && lab.lab_name !== "AgriPilot.Ai" && (
          <p className="text-gray-700 font-medium">{lab.lab_name}</p>
        )}
        <p className="text-gray-600">{lab.lab_address}</p>
        <p className="text-gray-600">{lab.lab_contact}</p>
        <p className="text-xs text-gray-500">AI-based Soil Testing Lab · supported by Click2Cloud &amp; Microsoft Research</p>
      </div>

      {/* Colourful report title heading */}
      <div
        className="rounded-lg py-2.5 px-4 mb-4 text-center text-white text-2xl font-extrabold tracking-wide"
        style={{ background: "linear-gradient(90deg,#2f7d40 0%,#3f7de0 50%,#f7941d 100%)", ...exact }}
      >
        SOIL HEALTH REPORT
      </div>

      {/* Sample & client info */}
      <div className="rpt-band rounded-md px-3 py-1.5 mb-3 font-semibold text-sm" style={exact}>
        📋 Sample &amp; Field Details
      </div>
      <div className="grid grid-cols-2 gap-x-8 gap-y-1 mb-4">
        <KV k="Report No." v={sample.sample_code} />
        <KV k="Date" v={res.tested_on} />
        <KV k="Farmer / Client" v={sample.client_name} />
        <KV k="Contact" v={sample.client_phone} />
        <KV k="Village" v={sample.client_village} />
        <KV k="District / State" v={[sample.client_district, sample.client_state].filter(Boolean).join(", ")} />
        <KV k="Field / Survey no." v={[sample.field_name, sample.survey_no].filter(Boolean).join(" / ")} />
        <KV k="Area" v={sample.area_acres ? `${sample.area_acres} acres` : ""} />
        <KV k="Intended crop" v={sample.crop_intended} />
        <KV k="Sampling depth" v={sample.depth_cm ? `${sample.depth_cm} cm` : ""} />
        <KV k="Soil type" v={sample.soil_type} />
        <KV k="Irrigation" v={sample.irrigation} />
      </div>

      {/* Soil health score card */}
      {score && (
        <div
          className="flex items-center gap-5 rounded-lg p-4 mb-4 border border-gray-200"
          style={{ background: "linear-gradient(90deg,#f4f9f0,#eef4fb)", ...exact }}
        >
          <ScoreGauge score={score.score} label={score.label} tone={score.tone} size={104} />
          <div>
            <div className="font-bold text-gray-800 text-base">Overall Soil Health Score</div>
            <p className="text-gray-600 text-xs mt-1 max-w-md">
              Computed from {score.tested} tested parameters. A higher score means the soil is
              closer to ideal fertility for general crop growth.
            </p>
          </div>
        </div>
      )}

      {/* Results table */}
      <div className="rpt-band rounded-md px-3 py-1.5 mb-3 font-semibold text-sm" style={exact}>
        🧪 Soil Test Results
      </div>
      <table className="w-full border-collapse mb-4">
        <thead className="rpt-thead" style={exact}>
          <tr className="text-left">
            <th className="border border-gray-300 px-2 py-1">#</th>
            <th className="border border-gray-300 px-2 py-1">Parameter</th>
            <th className="border border-gray-300 px-2 py-1">Result</th>
            <th className="border border-gray-300 px-2 py-1">Unit</th>
            <th className="border border-gray-300 px-2 py-1">Rating</th>
          </tr>
        </thead>
        <tbody>
          {PARAMS.map((p, i) => {
            const val = res[p.key];
            const has = val !== null && val !== undefined && val !== "";
            const rating = has ? rateParameter(p.key, val) : null;
            return (
              <tr key={p.key} className="rpt-zebra">
                <td className="border border-gray-300 px-2 py-1">{i + 1}</td>
                <td className="border border-gray-300 px-2 py-1">{p.label}</td>
                <td className="border border-gray-300 px-2 py-1 font-medium">{has ? val : "—"}</td>
                <td className="border border-gray-300 px-2 py-1">{p.unit || "—"}</td>
                <td
                  className="border border-gray-300 px-2 py-1 font-semibold"
                  style={{ color: rating ? toneColor[rating.tone] : "#6b7280", background: rating ? toneBg[rating.tone] : "transparent", ...exact }}
                >
                  {rating ? rating.rating : "Not tested"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Recommendations & crop-wise fertilizer plan */}
      <div className="mb-4">
        <div className="rpt-band rounded-md px-3 py-1.5 mb-3 font-semibold text-sm" style={exact}>
          🌱 Recommendations &amp; Fertilizer Plan
        </div>

        {plan.npk.length > 0 && (
          <>
            <p className="font-semibold text-gray-700 mb-1">
              Fertilizer application {crop ? `for ${crop.name}` : "(general)"} — per acre:
            </p>
            <table className="w-full border-collapse mb-3">
              <thead className="rpt-thead" style={exact}>
                <tr className="text-left">
                  <th className="border border-gray-300 px-2 py-1">Nutrient</th>
                  <th className="border border-gray-300 px-2 py-1">Soil status</th>
                  <th className="border border-gray-300 px-2 py-1">Recommended dose</th>
                  <th className="border border-gray-300 px-2 py-1">Fertilizer to apply</th>
                </tr>
              </thead>
              <tbody>
                {plan.npk.map((d) => (
                  <tr key={d.name} className="rpt-zebra">
                    <td className="border border-gray-300 px-2 py-1 font-medium">{d.name}</td>
                    <td className="border border-gray-300 px-2 py-1">{d.status}</td>
                    <td className="border border-gray-300 px-2 py-1">{d.nutrient}</td>
                    <td className="border border-gray-300 px-2 py-1">{d.product}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {crop && (
              <p className="text-[11px] text-gray-500 mb-2">
                Based on {crop.name} RDF ({crop.n}:{crop.p}:{crop.k} kg/ha N:P₂O₅:K₂O), adjusted to this soil's test levels.
              </p>
            )}
          </>
        )}

        {plan.others.length > 0 && (
          <>
            <p className="font-semibold text-gray-700 mb-1">Soil amendments &amp; micronutrients:</p>
            <ul className="list-disc pl-5 space-y-1">
              {plan.others.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </>
        )}

        {plan.npk.length === 0 && plan.others.length === 0 && (
          <p>Soil fertility is in a healthy range. Maintain balanced fertilization and keep adding organic matter (FYM / compost) each season.</p>
        )}
      </div>

      {/* Fertilizer cost estimate */}
      <div className="mb-4">
        <div className="rpt-band rounded-md px-3 py-1.5 mb-3 font-semibold text-sm" style={exact}>
          💰 Estimated Fertilizer Cost
        </div>
        <FertilizerCost result={res} cropName={sample.crop_intended} area={sample.area_acres} compact />
      </div>

      {res.remarks && (
        <div className="mb-4">
          <span className="font-semibold">Remarks: </span>{res.remarks}
        </div>
      )}

      {/* Signature */}
      <div className="flex justify-between items-end mt-10">
        <p className="text-xs text-gray-500 max-w-sm">
          Note: Recommendations are general guidance based on soil test values. For crop-specific advice,
          contact the AgriPilot.ai Agronomy team — contact@agripilot.ai · +91 7263975000.
        </p>
        <div className="text-center">
          <div className="h-10"></div>
          <div className="border-t border-gray-400 pt-1 px-6 font-medium">{signatory}</div>
          <div className="text-xs text-gray-500">Authorised Signatory</div>
        </div>
      </div>

      {/* Footer: company logo */}
      <div className="mt-6 pt-3 border-t-2 border-leaf-700 flex flex-col items-center">
        <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-7 mb-1" />
        <p className="text-[11px] text-gray-500 text-center">
          AI-based Soil Testing Lab · supported by Click2Cloud &amp; Microsoft Research
        </p>
      </div>
    </div>
  );
}
