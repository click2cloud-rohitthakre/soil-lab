// Soil test interpretation logic.
// Rating thresholds follow commonly used Soil Health Card / STCR critical limits.
// These are general-purpose defaults — a lab can tune them to local calibration.

// A "band" is [maxExclusive, rating]. The last band uses Infinity.
const PARAMETERS = [
  {
    key: "ph",
    label: "pH",
    unit: "",
    // pH is categorical rather than low/medium/high.
    ratePh: true,
  },
  {
    key: "ec",
    label: "Electrical Conductivity (EC)",
    unit: "dS/m",
    bands: [
      [1.0, { rating: "Normal", tone: "good" }],
      [2.0, { rating: "Critical (salt-sensitive crops)", tone: "warn" }],
      [4.0, { rating: "Injurious to most crops", tone: "bad" }],
      [Infinity, { rating: "Harmful to all crops", tone: "bad" }],
    ],
  },
  {
    key: "oc",
    label: "Organic Carbon",
    unit: "%",
    bands: [
      [0.5, { rating: "Low", tone: "bad" }],
      [0.75, { rating: "Medium", tone: "warn" }],
      [Infinity, { rating: "High", tone: "good" }],
    ],
  },
  {
    key: "nitrogen",
    label: "Available Nitrogen (N)",
    unit: "kg/ha",
    bands: [
      [280, { rating: "Low", tone: "bad" }],
      [560, { rating: "Medium", tone: "warn" }],
      [Infinity, { rating: "High", tone: "good" }],
    ],
  },
  {
    key: "phosphorus",
    label: "Available Phosphorus (P)",
    unit: "kg/ha",
    bands: [
      [11, { rating: "Low", tone: "bad" }],
      [22, { rating: "Medium", tone: "warn" }],
      [Infinity, { rating: "High", tone: "good" }],
    ],
  },
  {
    key: "potassium",
    label: "Available Potassium (K)",
    unit: "kg/ha",
    bands: [
      [110, { rating: "Low", tone: "bad" }],
      [280, { rating: "Medium", tone: "warn" }],
      [Infinity, { rating: "High", tone: "good" }],
    ],
  },
  {
    key: "sulphur",
    label: "Sulphur (S)",
    unit: "ppm",
    bands: [
      [10, { rating: "Deficient", tone: "bad" }],
      [20, { rating: "Medium", tone: "warn" }],
      [Infinity, { rating: "Sufficient", tone: "good" }],
    ],
  },
  {
    key: "zinc",
    label: "Zinc (Zn)",
    unit: "ppm",
    bands: [
      [0.6, { rating: "Deficient", tone: "bad" }],
      [Infinity, { rating: "Sufficient", tone: "good" }],
    ],
  },
  {
    key: "iron",
    label: "Iron (Fe)",
    unit: "ppm",
    bands: [
      [4.5, { rating: "Deficient", tone: "bad" }],
      [Infinity, { rating: "Sufficient", tone: "good" }],
    ],
  },
  {
    key: "manganese",
    label: "Manganese (Mn)",
    unit: "ppm",
    bands: [
      [2.0, { rating: "Deficient", tone: "bad" }],
      [Infinity, { rating: "Sufficient", tone: "good" }],
    ],
  },
  {
    key: "copper",
    label: "Copper (Cu)",
    unit: "ppm",
    bands: [
      [0.2, { rating: "Deficient", tone: "bad" }],
      [Infinity, { rating: "Sufficient", tone: "good" }],
    ],
  },
  {
    key: "boron",
    label: "Boron (B)",
    unit: "ppm",
    bands: [
      [0.5, { rating: "Deficient", tone: "bad" }],
      [Infinity, { rating: "Sufficient", tone: "good" }],
    ],
  },
];

function ratePh(value) {
  if (value < 5.5) return { rating: "Strongly acidic", tone: "bad" };
  if (value < 6.5) return { rating: "Moderately acidic", tone: "warn" };
  if (value <= 7.5) return { rating: "Neutral (ideal)", tone: "good" };
  if (value <= 8.5) return { rating: "Moderately alkaline", tone: "warn" };
  return { rating: "Strongly alkaline", tone: "bad" };
}

// Returns null when no value was entered, otherwise { rating, tone }.
export function rateParameter(key, value) {
  if (value === null || value === undefined || value === "" || Number.isNaN(Number(value))) {
    return null;
  }
  const v = Number(value);
  const param = PARAMETERS.find((p) => p.key === key);
  if (!param) return null;
  if (param.ratePh) return ratePh(v);
  for (const [max, res] of param.bands) {
    if (v < max) return res;
  }
  return null;
}

export function getParameters() {
  return PARAMETERS.map(({ key, label, unit }) => ({ key, label, unit }));
}

// Physically plausible ranges — values outside these are almost certainly
// data-entry errors (e.g. pH must be 0–14, organic carbon can't be 300%).
export const RANGES = {
  ph: { min: 0, max: 14 },
  ec: { min: 0, max: 20 },
  oc: { min: 0, max: 10 },
  nitrogen: { min: 0, max: 2000 },
  phosphorus: { min: 0, max: 500 },
  potassium: { min: 0, max: 3000 },
  sulphur: { min: 0, max: 300 },
  zinc: { min: 0, max: 100 },
  iron: { min: 0, max: 300 },
  manganese: { min: 0, max: 200 },
  copper: { min: 0, max: 100 },
  boron: { min: 0, max: 50 },
};

export function getRange(key) {
  return RANGES[key] || null;
}

// Returns an array of { key, label, value, min, max } for any out-of-range values.
export function validateResult(result) {
  const errors = [];
  for (const p of PARAMETERS) {
    const raw = result[p.key];
    if (raw === null || raw === undefined || raw === "") continue;
    const v = Number(raw);
    const r = RANGES[p.key];
    if (r && (Number.isNaN(v) || v < r.min || v > r.max)) {
      errors.push({ key: p.key, label: p.label, value: raw, min: r.min, max: r.max });
    }
  }
  return errors;
}

// Overall soil health score (0-100) from the tested parameters.
// Each parameter scores by its rating tone; the score is their average.
const TONE_POINTS = { good: 100, warn: 60, bad: 20 };

export function computeSoilScore(result) {
  if (!result) return null;
  let sum = 0;
  let n = 0;
  for (const p of PARAMETERS) {
    const rating = rateParameter(p.key, result[p.key]);
    if (rating && TONE_POINTS[rating.tone] !== undefined) {
      sum += TONE_POINTS[rating.tone];
      n += 1;
    }
  }
  if (n === 0) return null;
  const score = Math.round(sum / n);
  let label, tone;
  if (score >= 80) { label = "Excellent"; tone = "good"; }
  else if (score >= 60) { label = "Good"; tone = "good"; }
  else if (score >= 40) { label = "Fair"; tone = "warn"; }
  else { label = "Poor"; tone = "bad"; }
  return { score, label, tone, tested: n };
}

// Structured fertilizer dose plan (per acre). If a crop is given, doses are
// derived from that crop's Recommended Dose of Fertilizer (RDF) scaled by the
// soil-test level; otherwise generic Low/Medium/High guidance is used.
export function buildDosePlan(result, crop) {
  if (!result) return null;
  const num = (k) => (result[k] === "" || result[k] == null ? null : Number(result[k]));
  const toneOf = (k) => {
    const r = rateParameter(k, result[k]);
    return r ? r.tone : null;
  };
  const word = (tone) => (tone === "bad" ? "Low" : tone === "warn" ? "Medium" : "High");
  // Soil test level → how much of the crop's RDF to apply.
  const factor = (tone) => (tone === "bad" ? 1.25 : tone === "warn" ? 1.0 : 0.5);
  const PER_ACRE = 2.47; // kg/ha ÷ 2.47 ≈ kg/acre

  const npk = [];
  const nTone = toneOf("nitrogen");
  const pTone = toneOf("phosphorus");
  const kTone = toneOf("potassium");

  if (crop && crop.n != null) {
    // Crop-specific: RDF (kg/ha) → per acre → adjusted by soil level.
    if (nTone) {
      const N = Math.round((crop.n / PER_ACRE) * factor(nTone));
      npk.push({ name: "Nitrogen (N)", color: "#3f7de0", status: word(nTone), nutrient: `${N} kg N / acre`, product: `≈ ${Math.round(N / 0.46)} kg Urea / acre (in 2–3 splits)` });
    }
    if (pTone) {
      const P = Math.round((crop.p / PER_ACRE) * factor(pTone));
      npk.push({ name: "Phosphorus (P₂O₅)", color: "#d98a2b", status: word(pTone), nutrient: `${P} kg P₂O₅ / acre`, product: `≈ ${Math.round(P / 0.46)} kg DAP or ${Math.round(P / 0.16)} kg SSP / acre (basal)` });
    }
    if (kTone) {
      const K = Math.round((crop.k / PER_ACRE) * factor(kTone));
      npk.push({ name: "Potassium (K₂O)", color: "#8b5cf6", status: word(kTone), nutrient: `${K} kg K₂O / acre`, product: `≈ ${Math.round(K / 0.6)} kg MOP / acre (basal)` });
    }
  } else {
    // Generic fallback (no crop selected).
    if (nTone) {
      const N = nTone === "bad" ? 48 : nTone === "warn" ? 32 : 16;
      npk.push({ name: "Nitrogen (N)", color: "#3f7de0", status: word(nTone), nutrient: `${N} kg N / acre`, product: `≈ ${Math.round(N / 0.46)} kg Urea / acre (in 2–3 splits)` });
    }
    if (pTone) {
      const P = pTone === "bad" ? 24 : pTone === "warn" ? 16 : 8;
      npk.push({ name: "Phosphorus (P₂O₅)", color: "#d98a2b", status: word(pTone), nutrient: `${P} kg P₂O₅ / acre`, product: `≈ ${Math.round(P / 0.46)} kg DAP or ${Math.round(P / 0.16)} kg SSP / acre (basal)` });
    }
    if (kTone) {
      const K = kTone === "bad" ? 16 : kTone === "warn" ? 11 : 5;
      npk.push({ name: "Potassium (K₂O)", color: "#8b5cf6", status: word(kTone), nutrient: `${K} kg K₂O / acre`, product: `≈ ${Math.round(K / 0.6)} kg MOP / acre (basal)` });
    }
  }

  const others = [];
  const ph = num("ph");
  if (ph != null) {
    if (ph < 6.5) others.push("Acidic soil — apply 2–4 quintal/acre agricultural lime before sowing.");
    else if (ph > 8.5) others.push("Alkaline/sodic soil — apply ~2 quintal/acre gypsum and ensure drainage.");
  }
  const oc = num("oc");
  if (oc != null && oc < 0.5) others.push("Low organic carbon — apply 2–4 tonne/acre well-rotted FYM or compost.");
  const s = num("sulphur");
  if (s != null && s < 10) others.push("Sulphur deficient — apply ~100 kg/acre gypsum (≈ 8–10 kg S).");
  const zn = num("zinc");
  if (zn != null && zn < 0.6) others.push("Zinc deficient — apply 10 kg/acre zinc sulphate.");
  const fe = num("iron");
  if (fe != null && fe < 4.5) others.push("Iron deficient — foliar spray 0.5% ferrous sulphate (2–3 times).");
  const mn = num("manganese");
  if (mn != null && mn < 2) others.push("Manganese deficient — foliar spray 0.5% manganese sulphate.");
  const cu = num("copper");
  if (cu != null && cu < 0.2) others.push("Copper deficient — apply ~4 kg/acre copper sulphate.");
  const b = num("boron");
  if (b != null && b < 0.5) others.push("Boron deficient — apply 2 kg/acre borax (do not exceed).");

  return { npk, others };
}

// Build fertilizer / amendment recommendations from a result row.
export function buildRecommendations(result) {
  const recs = [];
  const num = (k) => (result[k] === null || result[k] === "" ? null : Number(result[k]));

  const ph = num("ph");
  if (ph !== null) {
    if (ph < 6.5) {
      recs.push("Soil is acidic — apply agricultural lime (2–4 q/acre) before sowing to raise pH.");
    } else if (ph > 8.5) {
      recs.push("Soil is alkaline/sodic — apply gypsum and use acid-forming fertilizers; ensure good drainage.");
    }
  }

  const ec = num("ec");
  if (ec !== null && ec > 2) {
    recs.push("High salinity — leach salts with good-quality irrigation water and improve drainage; prefer salt-tolerant crops.");
  }

  const oc = num("oc");
  if (oc !== null && oc < 0.5) {
    recs.push("Low organic carbon — add 5–10 t/acre of well-decomposed FYM or compost and adopt green manuring.");
  }

  const n = num("nitrogen");
  if (n !== null) {
    if (n < 280) recs.push("Nitrogen is low — apply the full recommended dose of N (e.g. urea) in split applications.");
    else if (n < 560) recs.push("Nitrogen is medium — apply the standard recommended N dose for your crop.");
  }

  const p = num("phosphorus");
  if (p !== null) {
    if (p < 11) recs.push("Phosphorus is low — apply full recommended P₂O₅ (DAP / SSP) as a basal dose.");
    else if (p < 22) recs.push("Phosphorus is medium — apply the standard recommended P dose.");
  }

  const k = num("potassium");
  if (k !== null) {
    if (k < 110) recs.push("Potassium is low — apply full recommended K₂O (Muriate of Potash) as basal dose.");
    else if (k < 280) recs.push("Potassium is medium — apply the standard recommended K dose.");
  }

  const micros = [
    ["sulphur", 10, "Sulphur is deficient — apply 8–10 kg S/acre via gypsum or ammonium sulphate."],
    ["zinc", 0.6, "Zinc is deficient — apply 10 kg zinc sulphate/acre."],
    ["iron", 4.5, "Iron is deficient — spray 0.5% ferrous sulphate solution on the foliage."],
    ["manganese", 2.0, "Manganese is deficient — spray 0.5% manganese sulphate solution."],
    ["copper", 0.2, "Copper is deficient — apply copper sulphate as per local recommendation."],
    ["boron", 0.5, "Boron is deficient — apply 2 kg borax/acre; avoid over-application."],
  ];
  for (const [key, crit, msg] of micros) {
    const val = num(key);
    if (val !== null && val < crit) recs.push(msg);
  }

  if (recs.length === 0) {
    recs.push("Soil fertility is in a healthy range. Maintain balanced fertilization and continue adding organic matter.");
  }
  return recs;
}
