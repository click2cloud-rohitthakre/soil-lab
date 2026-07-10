// AI Season Companion — turns a soil report + intended crop into a simple,
// stage-by-stage crop calendar (land prep → basal → top-dressing → flowering →
// harvest). Rule-based so it works offline/free; uses the crop's RDF and the
// soil's deficiencies via buildDosePlan.

import { buildDosePlan, rateParameter } from "@/lib/soil";

function toneOf(result, key) {
  const r = rateParameter(key, result[key]);
  return r ? r.tone : null;
}

// Returns { crop, season, note, stages:[{icon,title,timing,actions:[...]}] } or null.
export function buildSeasonPlan(result, crop) {
  if (!result || !crop) return null;
  const plan = buildDosePlan(result, crop) || { npk: [], others: [] };
  const npk = Object.fromEntries(
    plan.npk.map((d) => [d.name.startsWith("Nitrogen") ? "N" : d.name.startsWith("Phosphorus") ? "P" : "K", d])
  );
  const soilAmend = plan.others.filter((o) => !/foliar/i.test(o));
  const foliar = plan.others.filter((o) => /foliar/i.test(o));

  const isPerennial = /perennial|annual/i.test(crop.season || "");

  const stages = [];

  // 1) Land preparation + basal dose (at sowing / day 0)
  const s1 = [];
  s1.push("Prepare the field with 2–4 tonne/acre of well-rotted FYM or compost.");
  for (const a of soilAmend) s1.push(a);
  if (npk.P) s1.push(`Apply all phosphorus as a basal dose (at sowing): ${npk.P.product}.`);
  if (npk.K) s1.push(`Apply all potash as a basal dose: ${npk.K.product}.`);
  if (npk.N) s1.push(`Apply ~1/3 of the nitrogen at basal (the rest in top-dressings).`);
  if (toneOf(result, "zinc") === "bad") s1.push("Zinc at basal: 10 kg/acre zinc sulphate.");
  stages.push({ icon: "🪏", title: "Land prep & basal dose", timing: "Sowing / Day 0", actions: s1 });

  // 2) First top-dressing + early care (~20–25 days)
  const s2 = [];
  if (npk.N) s2.push("Apply the second part of nitrogen (urea) as a top-dressing.");
  s2.push("Do the first weeding and keep the field free of weeds.");
  s2.push("Keep the soil moist — light irrigation when needed.");
  stages.push({ icon: "🌱", title: "Early growth & 1st top-dressing", timing: "~20–25 days", actions: s2 });

  // 3) Active vegetative growth (~40–45 days)
  const s3 = [];
  if (npk.N) s3.push("Apply the final part of nitrogen (if using 3 splits).");
  if (foliar.length) for (const f of foliar) s3.push(f);
  else s3.push("Watch leaf colour/growth; if a deficiency shows, use a foliar spray.");
  s3.push("Monitor for pests/diseases and control them when needed.");
  stages.push({ icon: "🌿", title: "Vegetative growth", timing: "~40–45 days", actions: s3 });

  // 4) Flowering / fruiting (~60–70 days) — critical stage
  const s4 = [];
  s4.push("Avoid excess nitrogen at flowering/fruiting — focus on potash and boron.");
  s4.push("This is a critical stage: never let the crop go short of water.");
  if (toneOf(result, "boron") === "bad") s4.push("Boron is low — foliar spray 0.1% borax at flowering.");
  stages.push({ icon: "🌸", title: "Flowering / fruiting", timing: "~60–70 days", actions: s4 });

  // 5) Maturity & harvest
  const s5 = [];
  s5.push("Stop irrigation 7–10 days before harvest.");
  s5.push("Harvest at proper maturity — neither too early nor too late.");
  s5.push("Test the soil again before the next crop.");
  stages.push({ icon: "🌾", title: "Maturity & harvest", timing: "Season end", actions: s5 });

  return {
    crop: crop.name,
    season: crop.season,
    note: isPerennial
      ? "Perennial/annual crop — day markers are approximate; adjust to your local calendar."
      : `${crop.season} crop — day markers are approximate; adjust to your local agro-climate.`,
    stages,
  };
}

// Flatten the plan into a WhatsApp-friendly plain-text message.
export function seasonPlanText(planObj, sample = {}) {
  if (!planObj) return "";
  const lines = [];
  lines.push(`🗓️ Season Plan — ${planObj.crop} (${planObj.season})`);
  if (sample.client_name) lines.push(`Farmer: ${sample.client_name}`);
  lines.push("");
  planObj.stages.forEach((st, i) => {
    lines.push(`${i + 1}. ${st.icon} ${st.title} (${st.timing})`);
    st.actions.forEach((a) => lines.push(`   • ${a}`));
    lines.push("");
  });
  lines.push("— AgriPilot.ai · AI-based Soil Testing Lab");
  return lines.join("\n");
}
