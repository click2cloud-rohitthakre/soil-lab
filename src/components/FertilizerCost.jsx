"use client";

import { getCrop } from "@/lib/crops";
import { costPlan, FERT_PRICES } from "@/lib/fertCost";

const money = (n) => "₹" + (Number(n) || 0).toLocaleString("en-IN");

// Shows the fertilizer shopping list + approximate cost for the field.
export default function FertilizerCost({ result, cropName, area, prices = FERT_PRICES, compact = false }) {
  const crop = getCrop(cropName);
  const { acres, rows, total } = costPlan(result, crop, area, prices);
  if (!rows.length) return null;

  return (
    <div className={compact ? "" : "rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden"}>
      {!compact && (
        <div className="px-5 py-3 text-white" style={{ background: "linear-gradient(120deg,#b45309,#f59e0b)" }}>
          <h2 className="font-bold flex items-center gap-2">💰 Fertilizer cost estimate</h2>
          <p className="text-white/85 text-xs mt-0.5">Approx. cost for {acres} acre{acres > 1 ? "s" : ""} — based on this soil &amp; crop</p>
        </div>
      )}
      <div className={compact ? "" : "p-4"}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="py-1.5 pr-3">Fertilizer</th>
                <th className="py-1.5 pr-3 text-right">Qty</th>
                <th className="py-1.5 pr-3 text-right">Rate</th>
                <th className="py-1.5 pr-3 text-right">Cost</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-1.5 pr-3">
                    <span className="font-medium text-gray-800">{r.product}</span>
                    <span className="text-gray-400 text-xs"> · {r.note}</span>
                  </td>
                  <td className="py-1.5 pr-3 text-right whitespace-nowrap">{r.kg} kg</td>
                  <td className="py-1.5 pr-3 text-right text-gray-500 whitespace-nowrap">₹{r.rate}/kg</td>
                  <td className="py-1.5 pr-3 text-right font-semibold whitespace-nowrap">{money(r.cost)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="py-2 pr-3 font-bold text-gray-800" colSpan={3}>Total ({acres} acre{acres > 1 ? "s" : ""})</td>
                <td className="py-2 pr-3 text-right font-extrabold text-amber-700">{money(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="text-[11px] text-gray-400 mt-2">
          Approximate retail prices — actual cost varies by brand, subsidy and dealer. Quantities are per the
          recommended dose for {acres} acre{acres > 1 ? "s" : ""}.
        </p>
      </div>
    </div>
  );
}
