// Offline knowledge base of common Indian agro-chemicals, keyed by active
// ingredient with common brand names. Gives a rich, Google-Lens-style product
// card from a label photo (OCR match) or a manual search — no AI key needed.
// Doses reflect common label guidance; the printed label is the final authority.

const STORAGE = "Store in a cool, dry place away from direct sunlight; keep the container tightly closed and out of reach of children & animals.";

const PREC_INSECT = [
  "Do not exceed the recommended dose.",
  "Spray in the morning or evening hours.",
  "Avoid spraying at flowering when bees are foraging.",
  "Wear gloves, mask and full-sleeve protective clothing.",
  "Keep away from children, livestock, food and drinking water.",
];
const PREC_FUNGI = [
  "Spray protectively — before the disease spreads.",
  "Ensure thorough, uniform leaf coverage.",
  "Do not exceed the recommended dose.",
  "Wear gloves and mask during mixing & spraying.",
  "Keep away from children, food and water sources.",
];
const PREC_HERB = [
  "Use a separate, dedicated sprayer (residue harms crops).",
  "Fit a hood/shield to stop drift onto the crop or neighbours.",
  "Spray on actively growing weeds in calm, wind-free weather.",
  "Wear gloves, mask and protective clothing.",
  "Keep away from children, food and water sources.",
];

const BEN_INSECT = [
  "Fast knockdown and lasting protection.",
  "Systemic action protects new plant growth.",
  "Reduces virus spread by insect vectors.",
  "Improves crop health & quality; fits IPM.",
];
const BEN_FUNGI = [
  "Protects the crop from major fungal diseases.",
  "Preventive + (systemic types) curative action.",
  "Keeps foliage healthy for better yield.",
  "Good resistance-management partner in a spray programme.",
];
const BEN_HERB = [
  "Effective weed control, saving labour & cost.",
  "Keeps the field clean so the crop gets nutrients & light.",
  "Systemic action reaches the weed roots.",
];

const DEF = { insect: { ben: BEN_INSECT, prec: PREC_INSECT }, fungi: { ben: BEN_FUNGI, prec: PREC_FUNGI }, herb: { ben: BEN_HERB, prec: PREC_HERB } };

export const PESTICIDES = [
  {
    ai: "Imidacloprid", cat: "insect",
    contains: "Imidacloprid 17.8% SL",
    brands: ["mida", "confidor", "tatamida", "admire", "imidagold", "media", "imida", "imidacloprid", "imidacloprid 17.8"],
    type: "Systemic Insecticide",
    mode: "Neonicotinoid (IRAC Group 4A). Absorbed by the plant and controls sucking pests by acting on their nervous system.",
    pests: [{ n: "Aphids", e: "🐜" }, { n: "Jassids (leafhoppers)", e: "🦗" }, { n: "Whiteflies", e: "🦟" }, { n: "Thrips", e: "🐛" }, { n: "Brown planthopper (BPH)", e: "🦗" }, { n: "Termites (as recommended)", e: "🐜" }],
    crops: ["Cotton", "Paddy (Rice)", "Chilli", "Okra", "Tomato", "Brinjal", "Cabbage", "Citrus", "Sugarcane", "Tea"],
    dose_foliar: "0.3–0.5 ml per litre of water", dose_acre: "40–60 ml/acre", water: "150–200 L/acre", timing: "At the first appearance of sucking pests",
    phi: "Cotton ~40 days; vegetables 3–5 days (follow label)",
    tech: "IRAC Group 4A. Rotate with other groups to prevent resistance. Also used as seed treatment.",
  },
  {
    ai: "Acetamiprid", cat: "insect",
    contains: "Acetamiprid 20% SP",
    brands: ["pride", "manik", "rekord", "ceres", "acetamiprid"],
    type: "Systemic Insecticide",
    mode: "Neonicotinoid (IRAC Group 4A). Systemic + contact; fast control of sucking pests.",
    pests: [{ n: "Aphids", e: "🐜" }, { n: "Whiteflies", e: "🦟" }, { n: "Jassids", e: "🦗" }, { n: "Thrips", e: "🐛" }],
    crops: ["Cotton", "Chilli", "Citrus", "Okra", "Vegetables"],
    dose_foliar: "0.2–0.3 g per litre", dose_acre: "40–50 g/acre", water: "150–200 L/acre", timing: "On first appearance of sucking pests",
    phi: "Cotton ~20 days; chilli ~5 days (follow label)",
    tech: "IRAC Group 4A. Rotate with non-neonicotinoids.",
  },
  {
    ai: "Thiamethoxam", cat: "insect",
    contains: "Thiamethoxam 25% WG",
    brands: ["actara", "areva", "renova", "thiamethoxam", "anant"],
    type: "Systemic Insecticide",
    mode: "Neonicotinoid (IRAC Group 4A). Systemic; sprays or seed treatment for sucking pests.",
    pests: [{ n: "Aphids", e: "🐜" }, { n: "Whiteflies", e: "🦟" }, { n: "Jassids", e: "🦗" }, { n: "Thrips", e: "🐛" }, { n: "BPH (rice)", e: "🦗" }],
    crops: ["Rice", "Cotton", "Mango", "Vegetables"],
    dose_foliar: "0.2–0.25 g per litre", dose_acre: "40 g/acre", water: "150–200 L/acre", timing: "At early pest incidence",
    phi: "Rice ~20 days (follow label)",
    tech: "IRAC Group 4A.",
  },
  {
    ai: "Chlorpyriphos", cat: "insect",
    contains: "Chlorpyriphos 20% EC",
    brands: ["dursban", "tricel", "coroban", "chlorpyriphos", "radar", "force", "classic"],
    type: "Contact & Stomach Insecticide",
    mode: "Organophosphate (IRAC Group 1B). Broad-spectrum contact/stomach action; also soil pests.",
    pests: [{ n: "Termites", e: "🐜" }, { n: "Stem borer", e: "🐛" }, { n: "Cutworm", e: "🐛" }, { n: "Aphids", e: "🐜" }, { n: "Root grubs", e: "🐛" }],
    crops: ["Cotton", "Paddy", "Sugarcane", "Groundnut", "Pulses"],
    dose_foliar: "2 ml per litre", dose_acre: "400–800 ml/acre", water: "150–200 L/acre", timing: "At pest appearance / soil drench for termites",
    phi: "~15–20 days (follow label)",
    tech: "IRAC Group 1B (cholinesterase inhibitor). Not for vegetables near harvest.",
  },
  {
    ai: "Lambda-cyhalothrin", cat: "insect",
    contains: "Lambda-cyhalothrin 5% EC",
    brands: ["karate", "reeva", "matador", "lambda", "judo", "cyhalothrin"],
    type: "Contact Insecticide",
    mode: "Synthetic pyrethroid (IRAC Group 3A). Fast contact knockdown of chewing & sucking pests.",
    pests: [{ n: "Bollworm", e: "🐛" }, { n: "Aphids", e: "🐜" }, { n: "Thrips", e: "🐛" }, { n: "Caterpillars", e: "🐛" }],
    crops: ["Cotton", "Chilli", "Pulses", "Vegetables"],
    dose_foliar: "0.8–1 ml per litre", dose_acre: "150–200 ml/acre", water: "150–200 L/acre", timing: "At early larval/pest stage",
    phi: "~5–7 days (follow label)",
    tech: "IRAC Group 3A. Very toxic to fish & bees.",
  },
  {
    ai: "Cypermethrin", cat: "insect",
    contains: "Cypermethrin 10% / 25% EC",
    brands: ["ustaad", "cyperkill", "basathrin", "cypermethrin", "colt"],
    type: "Contact Insecticide",
    mode: "Synthetic pyrethroid (IRAC Group 3A). Contact & stomach action on chewing pests.",
    pests: [{ n: "Bollworm", e: "🐛" }, { n: "Caterpillars", e: "🐛" }, { n: "Aphids", e: "🐜" }],
    crops: ["Cotton", "Vegetables", "Pulses"],
    dose_foliar: "1 ml per litre (10% EC)", dose_acre: "200 ml/acre", water: "150–200 L/acre", timing: "At early pest stage",
    phi: "~7 days (follow label)",
    tech: "IRAC Group 3A. Toxic to fish/bees.",
  },
  {
    ai: "Emamectin benzoate", cat: "insect",
    contains: "Emamectin benzoate 5% SG",
    brands: ["proclaim", "missile", "emamectin", "starclaim", "eman"],
    type: "Insecticide (for caterpillars)",
    mode: "Avermectin (IRAC Group 6). Stomach action; excellent on larvae/caterpillars.",
    pests: [{ n: "Fruit/shoot borer", e: "🐛" }, { n: "Bollworm", e: "🐛" }, { n: "Spodoptera", e: "🐛" }, { n: "Diamondback moth", e: "🦋" }],
    crops: ["Cotton", "Chilli", "Cabbage", "Brinjal", "Pulses"],
    dose_foliar: "0.4–0.5 g per litre", dose_acre: "80–100 g/acre", water: "150–200 L/acre", timing: "At early larval stage",
    phi: "~3–5 days (follow label)",
    tech: "IRAC Group 6. Toxic to bees/fish.",
  },
  {
    ai: "Fipronil", cat: "insect",
    contains: "Fipronil 5% SC",
    brands: ["regent", "rifer", "fax", "fipronil", "jump"],
    type: "Systemic & Contact Insecticide",
    mode: "Phenylpyrazole (IRAC Group 2B). Controls borers, termites & sucking pests; granule for soil.",
    pests: [{ n: "Stem borer", e: "🐛" }, { n: "BPH", e: "🦗" }, { n: "Termites", e: "🐜" }, { n: "Thrips", e: "🐛" }],
    crops: ["Rice", "Sugarcane", "Cotton"],
    dose_foliar: "1.5–2 ml per litre", dose_acre: "300–400 ml/acre", water: "150–200 L/acre", timing: "At pest appearance",
    phi: "Rice ~30 days (follow label)",
    tech: "IRAC Group 2B. Toxic to bees & aquatic life.",
  },
  {
    ai: "Spinosad", cat: "insect",
    contains: "Spinosad 45% SC",
    brands: ["tracer", "spintor", "success", "spinosad"],
    type: "Bio-origin Insecticide",
    mode: "Spinosyn (IRAC Group 5). Contact & ingestion; strong on thrips & caterpillars, softer on beneficials.",
    pests: [{ n: "Thrips", e: "🐛" }, { n: "Fruit borer", e: "🐛" }, { n: "Diamondback moth", e: "🦋" }, { n: "Leaf miner", e: "🐛" }],
    crops: ["Chilli", "Cotton", "Cabbage", "Onion", "Tomato"],
    dose_foliar: "0.3–0.4 ml per litre", dose_acre: "60–75 ml/acre", water: "150–200 L/acre", timing: "At early pest stage, evening spray",
    phi: "~3 days (follow label)",
    tech: "IRAC Group 5. Toxic to bees when wet — spray in the evening.",
  },
  {
    ai: "Buprofezin", cat: "insect",
    contains: "Buprofezin 25% SC",
    brands: ["applaud", "buprofezin", "check"],
    type: "Insect Growth Regulator",
    mode: "IGR (IRAC Group 16). Stops nymph moulting; good for hoppers & whitefly (slow, long-lasting).",
    pests: [{ n: "BPH / hoppers", e: "🦗" }, { n: "Whiteflies", e: "🦟" }, { n: "Mealybug", e: "🐛" }],
    crops: ["Rice", "Cotton", "Vegetables"],
    dose_foliar: "1.5–2 ml per litre", dose_acre: "300–400 ml/acre", water: "150–200 L/acre", timing: "At early nymph stage",
    phi: "follow label",
    tech: "IRAC Group 16. Low toxicity.",
  },
  {
    ai: "Mancozeb", cat: "fungi",
    contains: "Mancozeb 75% WP / WG",
    brands: ["dithane", "indofil m-45", "mancozeb", "m-45", "uthane", "hindfil"],
    type: "Contact Fungicide (protectant)",
    mode: "Dithiocarbamate (FRAC M03, multi-site). Coats leaves to stop fungal spores — preventive.",
    pests: [{ n: "Late/early blight", e: "🍄" }, { n: "Downy mildew", e: "🍄" }, { n: "Leaf spot", e: "🍄" }, { n: "Anthracnose", e: "🍄" }],
    crops: ["Potato", "Tomato", "Grapes", "Chilli", "Onion"],
    dose_foliar: "2–2.5 g per litre", dose_acre: "600–800 g/acre", water: "150–200 L/acre", timing: "Before disease sets in / at first symptoms",
    phi: "~7 days (follow label)",
    tech: "FRAC M03 (multi-site). Great resistance-management partner.",
  },
  {
    ai: "Carbendazim", cat: "fungi",
    contains: "Carbendazim 50% WP",
    brands: ["bavistin", "carbendazim", "derosal", "jkstein"],
    type: "Systemic Fungicide",
    mode: "MBC (FRAC 1). Systemic; cures & prevents many fungal diseases; also seed treatment.",
    pests: [{ n: "Wilt", e: "🍄" }, { n: "Powdery mildew", e: "🍄" }, { n: "Blast (rice)", e: "🍄" }, { n: "Anthracnose", e: "🍄" }],
    crops: ["Rice", "Wheat", "Groundnut", "Vegetables", "Fruits"],
    dose_foliar: "1 g per litre", dose_acre: "150–200 g/acre", water: "150–200 L/acre", timing: "At first symptoms; seed treatment 2 g/kg",
    phi: "follow label",
    tech: "FRAC 1 (MBC). Rotate to avoid resistance.",
  },
  {
    ai: "Copper oxychloride", cat: "fungi",
    contains: "Copper oxychloride 50% WP",
    brands: ["blitox", "blue copper", "fytolan", "copper oxychloride", "cuprina", "blue"],
    type: "Contact Fungicide / Bactericide",
    mode: "Copper (FRAC M01, multi-site). Protective; controls fungal & bacterial diseases.",
    pests: [{ n: "Blight", e: "🍄" }, { n: "Leaf spot", e: "🍄" }, { n: "Bacterial diseases", e: "🦠" }, { n: "Downy mildew", e: "🍄" }],
    crops: ["Grapes", "Citrus", "Potato", "Tomato", "Chilli"],
    dose_foliar: "3 g per litre", dose_acre: "600–800 g/acre", water: "150–200 L/acre", timing: "Protective / at first symptoms",
    phi: "follow label",
    tech: "FRAC M01. Do not mix with acidic products.",
  },
  {
    ai: "Sulphur", cat: "fungi",
    contains: "Sulphur 80% WP / WG",
    brands: ["sulfex", "cosavet", "microsul", "sulphur", "thiovit"],
    type: "Contact Fungicide / Acaricide",
    mode: "Multi-site (FRAC M02). Controls powdery mildew & mites; also a nutrient.",
    pests: [{ n: "Powdery mildew", e: "🍄" }, { n: "Mites", e: "🕷️" }],
    crops: ["Grapes", "Chilli", "Peas", "Cucurbits", "Mango"],
    dose_foliar: "2–3 g per litre", dose_acre: "800 g–1 kg/acre", water: "150–200 L/acre", timing: "At first mildew/mite signs",
    phi: "follow label",
    tech: "FRAC M02. Do not spray in high heat (>32°C) or near oil sprays.",
  },
  {
    ai: "Glyphosate", cat: "herb",
    contains: "Glyphosate 41% SL",
    brands: ["roundup", "glycel", "weedoff", "glyphosate", "excel mera"],
    type: "Non-selective Systemic Herbicide",
    mode: "EPSPS inhibitor (HRAC Group 9). Kills most green weeds to the root — non-selective.",
    pests: [{ n: "Grasses", e: "🌿" }, { n: "Broadleaf weeds", e: "🌿" }, { n: "Perennial weeds", e: "🌿" }],
    crops: ["Non-crop area", "Plantation alleys", "Pre-sowing field prep (NOT on the standing crop)"],
    dose_foliar: "Directed spray onto weeds", dose_acre: "1–1.5 L/acre", water: "150 L/acre", timing: "On actively growing weeds; sow ~7–10 days later",
    phi: "Sow only after weeds die",
    tech: "HRAC Group 9. Drift kills the crop — use a shield.",
  },
  {
    ai: "2,4-D", cat: "herb",
    contains: "2,4-D Amine salt 58% SL",
    brands: ["2,4-d", "weedmar", "knockweed", "fernoxone", "24d", "24-d"],
    type: "Selective Herbicide (broadleaf)",
    mode: "Synthetic auxin (HRAC Group 4). Kills broadleaf weeds, spares cereals.",
    pests: [{ n: "Broadleaf weeds", e: "🌿" }, { n: "Bathua / motha", e: "🌿" }],
    crops: ["Wheat", "Rice", "Sugarcane", "Maize"],
    dose_foliar: "Uniform blanket spray", dose_acre: "400–500 ml/acre", water: "150–200 L/acre", timing: "20–35 days after sowing on young weeds",
    phi: "follow label",
    tech: "HRAC Group 4. Highly drift-sensitive — keep away from cotton/veg/grapes; use a separate sprayer.",
  },
];

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

// Match a product from free OCR text (brand or active-ingredient hits).
export function matchProduct(text) {
  const raw = String(text || "").toLowerCase();
  const spaced = " " + raw.replace(/[^a-z0-9]+/g, " ") + " ";
  const packed = raw.replace(/[^a-z0-9]/g, "");
  let best = null, bestScore = 0;
  for (const p of PESTICIDES) {
    let score = 0;
    const aiPacked = norm(p.ai);
    if (packed.includes(aiPacked)) score += 5;
    for (const b of p.brands) {
      const bp = norm(b);
      if (bp.length >= 3 && (spaced.includes(" " + b + " ") || packed.includes(bp))) score += bp.length >= 5 ? 4 : 3;
    }
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return bestScore >= 3 ? best : null;
}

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

// Resolve benefits / precautions / storage (category default unless overridden).
export function productDetails(p) {
  const d = DEF[p.cat] || DEF.insect;
  return {
    benefits: p.benefits || d.ben,
    precautions: p.precautions || d.prec,
    storage: p.storage || STORAGE,
  };
}

const FIELD = {
  en: { type: "Product Type", contains: "Active Ingredient", mode: "Mode of Action", pests: "Effective against", crops: "Recommended crops", benefits: "Benefits", dose: "Dose & Application", foliar: "Foliar spray", acre: "Per acre", water: "Spray water", timing: "Spray timing", phi: "Waiting period (PHI)", prec: "Precautions", storage: "Storage", tech: "Technical" },
  hi: { type: "प्रकार", contains: "सक्रिय तत्व", mode: "कार्य-विधि", pests: "किन पर असरदार", crops: "अनुशंसित फसलें", benefits: "फायदे", dose: "खुराक व प्रयोग", foliar: "फोलियर स्प्रे", acre: "प्रति एकड़", water: "छिड़काव पानी", timing: "छिड़काव समय", phi: "प्रतीक्षा अवधि (PHI)", prec: "सावधानियाँ", storage: "भंडारण", tech: "तकनीकी" },
  mr: { type: "प्रकार", contains: "सक्रिय घटक", mode: "कार्यपद्धती", pests: "कशावर परिणामकारक", crops: "शिफारशीत पिके", benefits: "फायदे", dose: "मात्रा व वापर", foliar: "फवारणी", acre: "प्रति एकर", water: "फवारणी पाणी", timing: "फवारणी वेळ", phi: "प्रतीक्षा काळ (PHI)", prec: "खबरदारी", storage: "साठवण", tech: "तांत्रिक" },
};

export function productToText(p, lang = "en") {
  const L = FIELD[lang] || FIELD.en;
  const d = productDetails(p);
  return [
    `🧴 ${p.ai} — ${p.contains}`,
    `${L.type}: ${p.type}`,
    `${L.mode}: ${p.mode}`,
    `${L.pests}: ${p.pests.map((x) => x.n).join(", ")}`,
    `${L.crops}: ${p.crops.join(", ")}`,
    `${L.benefits}: ${d.benefits.join("; ")}`,
    `${L.dose} — ${L.foliar}: ${p.dose_foliar}; ${L.acre}: ${p.dose_acre}; ${L.water}: ${p.water}; ${L.timing}: ${p.timing}`,
    `${L.phi}: ${p.phi}`,
    `${L.prec}: ${d.precautions.join("; ")}`,
    `${L.storage}: ${d.storage}`,
    `${L.tech}: ${p.tech}`,
  ].join("\n");
}

export { FIELD as PEST_FIELDS };
