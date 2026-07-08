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
  s1.push("2–4 tonne/acre well-rotted FYM or compost mila kar khet taiyaar karein.");
  for (const a of soilAmend) s1.push(a);
  if (npk.P) s1.push(`Poora phosphorus basal (bijai ke samay): ${npk.P.product}.`);
  if (npk.K) s1.push(`Poora potash basal: ${npk.K.product}.`);
  if (npk.N) s1.push(`Nitrogen ka ~1/3 hissa basal me (baaki top-dressing me).`);
  if (toneOf(result, "zinc") === "bad") s1.push("Zinc basal me: 10 kg/acre zinc sulphate.");
  stages.push({ icon: "🪏", title: "Land prep & basal dose", timing: "Sowing / Day 0", actions: s1 });

  // 2) First top-dressing + early care (~20–25 days)
  const s2 = [];
  if (npk.N) s2.push("Nitrogen ka doosra hissa (urea) top-dressing ke roop me daalein.");
  s2.push("Pehli nirai-gudai (weeding) karein aur khet nadinon se saaf rakhein.");
  s2.push("Mitti me nami banaye rakhein — zaroorat par halki sinchai.");
  stages.push({ icon: "🌱", title: "Early growth & 1st top-dressing", timing: "~20–25 days", actions: s2 });

  // 3) Active vegetative growth (~40–45 days)
  const s3 = [];
  if (npk.N) s3.push("Nitrogen ka aakhri hissa daalein (agar 3 splits me de rahe hain).");
  if (foliar.length) for (const f of foliar) s3.push(f);
  else s3.push("Patton ka rang/vikas dekhein; kami dikhe to foliar spray karein.");
  s3.push("Keet/rog ke liye nigraani rakhein aur zaroorat par control karein.");
  stages.push({ icon: "🌿", title: "Vegetative growth", timing: "~40–45 days", actions: s3 });

  // 4) Flowering / fruiting (~60–70 days) — critical stage
  const s4 = [];
  s4.push("Phool/phal ke samay zyada nitrogen na dein — potash aur boron ka dhyan rakhein.");
  s4.push("Ye critical stage hai: paani ki kami bilkul na hone dein.");
  if (toneOf(result, "boron") === "bad") s4.push("Boron kam hai — 0.1% borax ka foliar spray phool aane par.");
  stages.push({ icon: "🌸", title: "Flowering / fruiting", timing: "~60–70 days", actions: s4 });

  // 5) Maturity & harvest
  const s5 = [];
  s5.push("Katai se 7–10 din pehle sinchai band karein.");
  s5.push("Sahi paripakvta (maturity) par katai karein — na jaldi, na der.");
  s5.push("Agli fasal se pehle dobara mitti jaanch karwayein.");
  stages.push({ icon: "🌾", title: "Maturity & harvest", timing: "Season end", actions: s5 });

  return {
    crop: crop.name,
    season: crop.season,
    note: isPerennial
      ? "Perennial/annual crop — day markers approximate hain; apne local calendar ke hisaab se adjust karein."
      : `${crop.season} crop — day markers approximate hain; local agro-climate ke hisaab se adjust karein.`,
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
