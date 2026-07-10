// Fertilizer cost calculator — turns the soil-test NPK recommendation into
// actual fertilizer quantities (kg) and an approximate ₹ cost.
import { rateParameter } from "@/lib/soil";

const PER_ACRE = 2.47; // kg/ha ÷ 2.47 ≈ kg/acre

// Approximate India retail prices (₹ per kg). Editable in Settings.
export const FERT_PRICES = {
  urea: 6.5,
  dap: 27,
  ssp: 10,
  mop: 34,
  gypsum: 5,
  zinc: 60,     // zinc sulphate
  lime: 5,
  borax: 80,
};

// Returns [{ product, key, kgPerAcre, note }] for the recommended fertilizers.
export function computeFertilizers(result, crop) {
  if (!result) return [];
  const tone = (k) => { const r = rateParameter(k, result[k]); return r ? r.tone : null; };
  const factor = (t) => (t === "bad" ? 1.25 : t === "warn" ? 1.0 : 0.5);
  const num = (k) => (result[k] === "" || result[k] == null ? null : Number(result[k]));
  const items = [];

  const nT = tone("nitrogen"), pT = tone("phosphorus"), kT = tone("potassium");
  if (nT) {
    const N = crop && crop.n != null ? Math.round((crop.n / PER_ACRE) * factor(nT)) : (nT === "bad" ? 48 : nT === "warn" ? 32 : 16);
    const kg = Math.round(N / 0.46);
    if (kg > 0) items.push({ product: "Urea", key: "urea", kgPerAcre: kg, note: `${N} kg N` });
  }
  if (pT) {
    const P = crop && crop.p != null ? Math.round((crop.p / PER_ACRE) * factor(pT)) : (pT === "bad" ? 24 : pT === "warn" ? 16 : 8);
    const kg = Math.round(P / 0.46);
    if (kg > 0) items.push({ product: "DAP", key: "dap", kgPerAcre: kg, note: `${P} kg P₂O₅` });
  }
  if (kT) {
    const K = crop && crop.k != null ? Math.round((crop.k / PER_ACRE) * factor(kT)) : (kT === "bad" ? 16 : kT === "warn" ? 11 : 5);
    const kg = Math.round(K / 0.6);
    if (kg > 0) items.push({ product: "MOP (Potash)", key: "mop", kgPerAcre: kg, note: `${K} kg K₂O` });
  }

  const ph = num("ph");
  if (ph != null && ph < 6.5) items.push({ product: "Agricultural lime", key: "lime", kgPerAcre: 300, note: "acidic soil" });
  if (ph != null && ph > 8.5) items.push({ product: "Gypsum", key: "gypsum", kgPerAcre: 200, note: "alkaline soil" });
  const s = num("sulphur");
  if (s != null && s < 10) items.push({ product: "Gypsum (sulphur)", key: "gypsum", kgPerAcre: 100, note: "sulphur" });
  const zn = num("zinc");
  if (zn != null && zn < 0.6) items.push({ product: "Zinc sulphate", key: "zinc", kgPerAcre: 10, note: "zinc" });
  const b = num("boron");
  if (b != null && b < 0.5) items.push({ product: "Borax", key: "borax", kgPerAcre: 2, note: "boron" });

  return items;
}

// Attach prices + area to get costed rows and a grand total.
export function costPlan(result, crop, area = 1, prices = FERT_PRICES) {
  const acres = Number(area) > 0 ? Number(area) : 1;
  const rows = computeFertilizers(result, crop).map((it) => {
    const rate = Number(prices[it.key] ?? FERT_PRICES[it.key] ?? 0);
    const kg = Math.round(it.kgPerAcre * acres);
    const cost = Math.round(kg * rate);
    return { ...it, kg, rate, cost };
  });
  const total = rows.reduce((sm, r) => sm + r.cost, 0);
  return { acres, rows, total };
}
