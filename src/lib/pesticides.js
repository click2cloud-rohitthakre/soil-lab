// Offline knowledge base of common Indian agro-chemicals, keyed by active
// ingredient with common brand names. Used to give product info from a label
// photo (OCR match) or a manual search — works without any AI key.
// Doses are common label guidance; the printed label is always the final authority.

export const PESTICIDES = [
  {
    ai: "Imidacloprid",
    contains: "Imidacloprid 17.8% SL (also 30.5% SC, 70% WG)",
    brands: ["mida", "confidor", "tatamida", "admire", "imidagold", "media", "imida"],
    type: "Insecticide — systemic (neonicotinoid)",
    mode: "Absorbed by the plant; kills sucking pests that feed on sap.",
    pests: [{ n: "Aphids", e: "🐜" }, { n: "Jassids / leafhoppers", e: "🦗" }, { n: "Whitefly", e: "🦟" }, { n: "Thrips", e: "🐛" }],
    crops: ["Cotton", "Rice", "Chilli", "Okra", "Vegetables", "Sugarcane"],
    dose_acre: "60–100 ml/acre (17.8% SL)",
    dose_pump: "≈ 5–8 ml per 15 L pump (0.3–0.5 ml/L)",
    phi: "Cotton ~40 days; vegetables 3–5 days (follow label)",
    safety: "Toxic to bees — do not spray at flowering. Wear gloves & mask.",
    tech: "IRAC Group 4A. Rotate with other groups to prevent resistance.",
  },
  {
    ai: "Acetamiprid",
    contains: "Acetamiprid 20% SP",
    brands: ["pride", "manik", "rekord", "ceres", "acetamiprid"],
    type: "Insecticide — systemic (neonicotinoid)",
    mode: "Systemic + contact; fast knockdown of sucking pests.",
    pests: [{ n: "Aphids", e: "🐜" }, { n: "Whitefly", e: "🦟" }, { n: "Jassids", e: "🦗" }, { n: "Thrips", e: "🐛" }],
    crops: ["Cotton", "Chilli", "Citrus", "Vegetables"],
    dose_acre: "40–50 g/acre",
    dose_pump: "≈ 4–6 g per 15 L pump",
    phi: "Cotton ~20 days; chilli ~5 days (follow label)",
    safety: "Harmful to bees. Wear gloves/mask; wash after use.",
    tech: "IRAC Group 4A. Rotate with non-neonicotinoids.",
  },
  {
    ai: "Thiamethoxam",
    contains: "Thiamethoxam 25% WG",
    brands: ["actara", "areva", "renova", "thiamethoxam", "anant"],
    type: "Insecticide — systemic (neonicotinoid)",
    mode: "Systemic; controls sucking pests, also seed treatment.",
    pests: [{ n: "Aphids", e: "🐜" }, { n: "Whitefly", e: "🦟" }, { n: "Jassids", e: "🦗" }, { n: "Thrips", e: "🐛" }, { n: "BPH (rice)", e: "🦗" }],
    crops: ["Rice", "Cotton", "Vegetables", "Mango"],
    dose_acre: "40 g/acre",
    dose_pump: "≈ 4 g per 15 L pump",
    phi: "Rice ~20 days; follow label",
    safety: "Toxic to bees — avoid flowering. Gloves & mask.",
    tech: "IRAC Group 4A.",
  },
  {
    ai: "Chlorpyriphos",
    contains: "Chlorpyriphos 20% EC",
    brands: ["dursban", "tricel", "coroban", "chlorpyriphos", "radar", "force"],
    type: "Insecticide — contact & stomach (organophosphate)",
    mode: "Broad-spectrum contact/stomach action; also soil pests.",
    pests: [{ n: "Termites", e: "🐜" }, { n: "Stem borer", e: "🐛" }, { n: "Cutworm", e: "🐛" }, { n: "Aphids", e: "🐜" }],
    crops: ["Cotton", "Paddy", "Sugarcane", "Groundnut", "Pulses"],
    dose_acre: "400–800 ml/acre",
    dose_pump: "≈ 30–40 ml per 15 L pump",
    phi: "~15–20 days (follow label)",
    safety: "Moderately toxic. Do NOT use on vegetables near harvest. Full PPE.",
    tech: "IRAC Group 1B (cholinesterase inhibitor). Antidote: atropine (medical).",
  },
  {
    ai: "Lambda-cyhalothrin",
    contains: "Lambda-cyhalothrin 5% EC",
    brands: ["karate", "reeva", "matador", "lambda", "judo", "cyhalothrin"],
    type: "Insecticide — contact (synthetic pyrethroid)",
    mode: "Fast contact knockdown of chewing & sucking pests.",
    pests: [{ n: "Bollworm", e: "🐛" }, { n: "Aphids", e: "🐜" }, { n: "Thrips", e: "🐛" }, { n: "Caterpillars", e: "🐛" }],
    crops: ["Cotton", "Chilli", "Pulses", "Vegetables"],
    dose_acre: "150–200 ml/acre",
    dose_pump: "≈ 12–15 ml per 15 L pump",
    phi: "~5–7 days (follow label)",
    safety: "Very toxic to fish & bees. Do not contaminate water.",
    tech: "IRAC Group 3A.",
  },
  {
    ai: "Cypermethrin",
    contains: "Cypermethrin 10% / 25% EC",
    brands: ["ustaad", "cyperkill", "basathrin", "cypermethrin", "colt"],
    type: "Insecticide — contact (synthetic pyrethroid)",
    mode: "Contact & stomach action on chewing pests.",
    pests: [{ n: "Bollworm", e: "🐛" }, { n: "Caterpillars", e: "🐛" }, { n: "Aphids", e: "🐜" }],
    crops: ["Cotton", "Vegetables", "Pulses"],
    dose_acre: "200 ml/acre (10% EC)",
    dose_pump: "≈ 15 ml per 15 L pump",
    phi: "~7 days (follow label)",
    safety: "Toxic to fish/bees. PPE required.",
    tech: "IRAC Group 3A.",
  },
  {
    ai: "Emamectin benzoate",
    contains: "Emamectin benzoate 5% SG",
    brands: ["proclaim", "missile", "emamectin", "starclaim", "eman"],
    type: "Insecticide — for caterpillars (avermectin)",
    mode: "Stomach action; excellent on larvae/caterpillars.",
    pests: [{ n: "Fruit/shoot borer", e: "🐛" }, { n: "Bollworm", e: "🐛" }, { n: "Spodoptera", e: "🐛" }, { n: "DBM", e: "🦋" }],
    crops: ["Cotton", "Chilli", "Cabbage", "Brinjal", "Pulses"],
    dose_acre: "80–100 g/acre",
    dose_pump: "≈ 7–8 g per 15 L pump",
    phi: "~3–5 days (follow label)",
    safety: "Low mammalian toxicity but toxic to bees/fish. Gloves.",
    tech: "IRAC Group 6.",
  },
  {
    ai: "Fipronil",
    contains: "Fipronil 5% SC (also 0.3% GR)",
    brands: ["regent", "rifer", "fax", "fipronil", "jump"],
    type: "Insecticide — systemic/contact (phenylpyrazole)",
    mode: "Controls borers, termites and sucking pests; granule for soil.",
    pests: [{ n: "Stem borer", e: "🐛" }, { n: "BPH", e: "🦗" }, { n: "Termites", e: "🐜" }, { n: "Thrips", e: "🐛" }],
    crops: ["Rice", "Sugarcane", "Cotton"],
    dose_acre: "300–400 ml/acre (5% SC)",
    dose_pump: "≈ 25–30 ml per 15 L pump",
    phi: "Rice ~30 days (follow label)",
    safety: "Toxic to bees & aquatic life. Full PPE.",
    tech: "IRAC Group 2B.",
  },
  {
    ai: "Spinosad",
    contains: "Spinosad 45% SC",
    brands: ["tracer", "spintor", "success", "spinosad"],
    type: "Insecticide — bio-origin (spinosyn)",
    mode: "Contact & ingestion; strong on thrips & caterpillars, softer on beneficials.",
    pests: [{ n: "Thrips", e: "🐛" }, { n: "Fruit borer", e: "🐛" }, { n: "DBM", e: "🦋" }, { n: "Leaf miner", e: "🐛" }],
    crops: ["Chilli", "Cotton", "Cabbage", "Onion", "Tomato"],
    dose_acre: "60–75 ml/acre",
    dose_pump: "≈ 5–6 ml per 15 L pump",
    phi: "~3 days (follow label)",
    safety: "Toxic to bees when wet — spray evening. Relatively safe otherwise.",
    tech: "IRAC Group 5.",
  },
  {
    ai: "Buprofezin",
    contains: "Buprofezin 25% SC",
    brands: ["applaud", "buprofezin", "check"],
    type: "Insecticide — growth regulator",
    mode: "Stops moulting of nymphs; good for hoppers & whitefly (slow, lasting).",
    pests: [{ n: "BPH / hoppers", e: "🦗" }, { n: "Whitefly", e: "🦟" }, { n: "Mealybug", e: "🐛" }],
    crops: ["Rice", "Cotton", "Vegetables"],
    dose_acre: "300–400 ml/acre",
    dose_pump: "≈ 25–30 ml per 15 L pump",
    phi: "follow label",
    safety: "Low toxicity; still use gloves. Avoid fish ponds.",
    tech: "IRAC Group 16.",
  },
  {
    ai: "Mancozeb",
    contains: "Mancozeb 75% WP / WG",
    brands: ["dithane", "indofil m-45", "mancozeb", "m-45", "uthane", "hindfil"],
    type: "Fungicide — contact (protectant)",
    mode: "Protective; coats leaves to stop fungal spores. Preventive spray.",
    pests: [{ n: "Late/early blight", e: "🍄" }, { n: "Downy mildew", e: "🍄" }, { n: "Leaf spot", e: "🍄" }],
    crops: ["Potato", "Tomato", "Grapes", "Chilli", "Onion"],
    dose_acre: "600–800 g/acre",
    dose_pump: "≈ 30–40 g per 15 L pump (2–2.5 g/L)",
    phi: "~7 days (follow label)",
    safety: "Low toxicity; wear mask (dusty). Spray before disease sets in.",
    tech: "FRAC M03 (multi-site). Good resistance-management partner.",
  },
  {
    ai: "Carbendazim",
    contains: "Carbendazim 50% WP",
    brands: ["bavistin", "carbendazim", "derosal", "jkstein"],
    type: "Fungicide — systemic",
    mode: "Systemic; cures & prevents many fungal diseases; also seed treatment.",
    pests: [{ n: "Wilt", e: "🍄" }, { n: "Powdery mildew", e: "🍄" }, { n: "Blast (rice)", e: "🍄" }, { n: "Anthracnose", e: "🍄" }],
    crops: ["Rice", "Wheat", "Groundnut", "Vegetables", "Fruits"],
    dose_acre: "150–200 g/acre",
    dose_pump: "≈ 15 g per 15 L pump (1 g/L)",
    phi: "follow label",
    safety: "Wear gloves/mask. Seed treatment: 2 g/kg seed.",
    tech: "FRAC 1 (MBC). Rotate to avoid resistance.",
  },
  {
    ai: "Copper oxychloride",
    contains: "Copper oxychloride 50% WP",
    brands: ["blitox", "blue copper", "fytolan", "copper oxychloride", "cuprina"],
    type: "Fungicide/bactericide — contact",
    mode: "Protective copper; controls fungal & bacterial diseases.",
    pests: [{ n: "Blight", e: "🍄" }, { n: "Leaf spot", e: "🍄" }, { n: "Bacterial diseases", e: "🦠" }, { n: "Downy mildew", e: "🍄" }],
    crops: ["Grapes", "Citrus", "Potato", "Tomato", "Chilli"],
    dose_acre: "600–800 g/acre",
    dose_pump: "≈ 40 g per 15 L pump (3 g/L)",
    phi: "follow label",
    safety: "Do not mix with acidic products. Wear mask.",
    tech: "FRAC M01 (multi-site).",
  },
  {
    ai: "Sulphur",
    contains: "Sulphur 80% WP / WG",
    brands: ["sulfex", "cosavet", "microsul", "sulphur", "thiovit"],
    type: "Fungicide/acaricide — contact",
    mode: "Controls powdery mildew & mites; also a nutrient.",
    pests: [{ n: "Powdery mildew", e: "🍄" }, { n: "Mites", e: "🕷️" }],
    crops: ["Grapes", "Chilli", "Peas", "Cucurbits", "Mango"],
    dose_acre: "800 g–1 kg/acre",
    dose_pump: "≈ 40–50 g per 15 L pump",
    phi: "follow label",
    safety: "Do not spray in high heat (>32°C) or near oil sprays — scorches leaves.",
    tech: "FRAC M02.",
  },
  {
    ai: "Glyphosate",
    contains: "Glyphosate 41% SL",
    brands: ["roundup", "glycel", "weedoff", "glyphosate", "excel mera"],
    type: "Herbicide — non-selective, systemic",
    mode: "Kills most green weeds to the root. Non-selective — keep off the crop.",
    pests: [{ n: "Grasses & broadleaf weeds", e: "🌿" }, { n: "Perennial weeds", e: "🌿" }],
    crops: ["Non-crop / plantation alleys / pre-sowing (NOT on the crop)"],
    dose_acre: "1–1.5 L/acre in 150 L water",
    dose_pump: "≈ 100–150 ml per 15 L pump (directed)",
    phi: "Sow only after weeds die (~7–10 days)",
    safety: "Use a hood/shield; drift kills the crop. Gloves & mask.",
    tech: "HRAC Group 9 (EPSPS inhibitor).",
  },
  {
    ai: "2,4-D",
    contains: "2,4-D Amine salt 58% SL / Ethyl ester 38% EC",
    brands: ["2,4-d", "weedmar", "knockweed", "fernoxone", "24d"],
    type: "Herbicide — selective (broadleaf)",
    mode: "Systemic; kills broadleaf weeds, spares cereals like wheat/rice.",
    pests: [{ n: "Broadleaf weeds", e: "🌿" }, { n: "Bathua / motha", e: "🌿" }],
    crops: ["Wheat", "Rice", "Sugarcane", "Maize"],
    dose_acre: "400–500 ml/acre (amine)",
    dose_pump: "≈ 30–40 ml per 15 L pump",
    phi: "follow label",
    safety: "Highly drift-sensitive — keep away from cotton/veg/grapes. Separate sprayer.",
    tech: "HRAC Group 4 (auxin).",
  },
];

// Build a searchable index once.
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

// Match a product from free OCR text (looks for brand or active-ingredient hits).
export function matchProduct(text) {
  const t = " " + String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
  let best = null, bestScore = 0;
  for (const p of PESTICIDES) {
    let score = 0;
    if (t.includes(" " + p.ai.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ")) score += 5;
    else if (t.replace(/ /g, "").includes(norm(p.ai))) score += 4;
    for (const b of p.brands) {
      if (b.length >= 4 && t.includes(" " + b + " ")) score += 3;
      else if (b.length >= 4 && t.replace(/ /g, "").includes(norm(b))) score += 2;
    }
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return bestScore >= 2 ? best : null;
}

// Live search for the manual box.
export function searchProducts(query) {
  const q = norm(query);
  if (!q) return [];
  return PESTICIDES.filter((p) => {
    if (norm(p.ai).includes(q) || norm(p.type).includes(q)) return true;
    if (p.brands.some((b) => norm(b).includes(q) || q.includes(norm(b)))) return true;
    if (p.crops.some((c) => norm(c).includes(q))) return true;
    if (p.pests.some((pe) => norm(pe.n).includes(q))) return true;
    return false;
  }).slice(0, 8);
}

const FIELD = {
  en: { type: "Type", contains: "Contains", mode: "How it works", pests: "Controls", crops: "Used on crops", dose_acre: "Dose (per acre)", dose_pump: "Dose (per 15 L pump)", phi: "Waiting period (PHI)", safety: "Safety", tech: "Technical" },
  hi: { type: "प्रकार", contains: "इसमें है", mode: "कैसे काम करता है", pests: "किन पर असर", crops: "किन फसलों पर", dose_acre: "खुराक (प्रति एकड़)", dose_pump: "खुराक (प्रति 15 L पंप)", phi: "प्रतीक्षा अवधि (PHI)", safety: "सुरक्षा", tech: "तकनीकी" },
  mr: { type: "प्रकार", contains: "यात आहे", mode: "कसे काम करते", pests: "कशावर परिणाम", crops: "कोणत्या पिकांवर", dose_acre: "मात्रा (प्रति एकर)", dose_pump: "मात्रा (प्रति 15 L पंप)", phi: "प्रतीक्षा काळ (PHI)", safety: "सुरक्षा", tech: "तांत्रिक" },
};

// Plain-text version (for the 🔊 read-aloud button).
export function productToText(p, lang = "en") {
  const L = FIELD[lang] || FIELD.en;
  return [
    `🧴 ${p.ai} — ${p.contains}`,
    `${L.type}: ${p.type}`,
    `${L.mode}: ${p.mode}`,
    `${L.pests}: ${p.pests.map((x) => x.n).join(", ")}`,
    `${L.crops}: ${p.crops.join(", ")}`,
    `${L.dose_acre}: ${p.dose_acre}`,
    `${L.dose_pump}: ${p.dose_pump}`,
    `${L.phi}: ${p.phi}`,
    `${L.safety}: ${p.safety}`,
    `${L.tech}: ${p.tech}`,
  ].join("\n");
}

export { FIELD as PEST_FIELDS };
