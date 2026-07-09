import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { dbGet } from "@/lib/db";
import { getParameters, rateParameter, computeSoilScore, buildRecommendations } from "@/lib/soil";
import { botReply } from "@/lib/botKnowledge";

const MODEL = "claude-opus-4-8";
const LANG = { en: "English", hi: "Hindi (Devanagari script)", mr: "Marathi (Devanagari script)" };
const CONTACT = "📞 Need expert help? Contact the AgriPilot.ai Agronomy team\ncontact@agripilot.ai · +91 7263975000";

async function aiKey() {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY;
  const row = await dbGet("SELECT value FROM settings WHERE key = 'ai_api_key'");
  return row?.value || "";
}

async function plantIdKey() {
  if (process.env.PLANTID_API_KEY) return process.env.PLANTID_API_KEY;
  const row = await dbGet("SELECT value FROM settings WHERE key = 'plantid_api_key'");
  return row?.value || "";
}

// Call Plant.id (Kindwise) health assessment and format a farmer-friendly answer.
async function plantIdLeaf(key, dataUrl, lang) {
  const base64 = String(dataUrl).replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "");
  const url = `https://plant.id/api/v3/health_assessment?details=local_name,description,treatment,cause&language=${encodeURIComponent(lang)}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Api-Key": key },
    body: JSON.stringify({ images: [base64], similar_images: true }),
  });
  if (!resp.ok) throw new Error(`Plant.id ${resp.status}`);
  const data = await resp.json();
  const result = data.result || {};

  if (result.is_plant && result.is_plant.binary === false) {
    return "This photo doesn't look like a plant/leaf. Please upload a clear close-up of the affected leaf.";
  }

  const sug = (result.disease && result.disease.suggestions) || [];
  if (!sug.length) {
    return "No clear disease detected — the plant may be healthy, or the photo isn't clear enough. Try a close-up of the affected area in good light.";
  }

  const pct = (p) => `${Math.round((p || 0) * 100)}%`;
  const top = sug[0];
  const d = top.details || {};
  const lines = [`🍃 Leaf analysis (Plant.id)`, ``, `Most likely: ${top.name} — ${pct(top.probability)} confidence`];
  if (d.cause) lines.push(`Cause: ${d.cause}`);
  else if (d.description) lines.push(`About: ${String(d.description).split(". ")[0]}.`);

  const t = d.treatment || {};
  const tsec = [];
  if (t.chemical && t.chemical.length) tsec.push(`• Chemical: ${t.chemical.slice(0, 3).join("; ")}`);
  if (t.biological && t.biological.length) tsec.push(`• Biological/organic: ${t.biological.slice(0, 3).join("; ")}`);
  if (t.prevention && t.prevention.length) tsec.push(`• Prevention: ${t.prevention.slice(0, 3).join("; ")}`);
  if (tsec.length) lines.push(``, `Treatment:`, ...tsec);

  const others = sug.slice(1, 3).filter((s) => (s.probability || 0) > 0.1);
  if (others.length) lines.push(``, `Other possibilities: ${others.map((s) => `${s.name} (${pct(s.probability)})`).join(", ")}`);

  return lines.join("\n");
}

async function loadSample(id) {
  const sample = await dbGet(
    `SELECT s.*, c.name AS client_name, c.village AS client_village, c.district AS client_district, c.state AS client_state
     FROM samples s JOIN clients c ON c.id = s.client_id WHERE s.id = ?`,
    [Number(id)]
  );
  if (!sample) return null;
  const result = await dbGet("SELECT * FROM results WHERE sample_id = ?", [Number(id)]);
  return { sample, result };
}

function soilSummary(sample, res) {
  const lines = getParameters()
    .map((p) => {
      const v = res[p.key];
      if (v === null || v === undefined || v === "") return null;
      const r = rateParameter(p.key, v);
      return `${p.label}: ${v}${p.unit ? " " + p.unit : ""}${r ? ` (${r.rating})` : ""}`;
    })
    .filter(Boolean);
  const score = computeSoilScore(res);
  return [
    `Farmer: ${sample.client_name || "-"}, Village: ${sample.client_village || "-"}, District: ${sample.client_district || "-"}`,
    `Intended crop: ${sample.crop_intended || "-"} | Soil type: ${sample.soil_type || "-"} | Irrigation: ${sample.irrigation || "-"}`,
    `Overall Soil Health Score: ${score ? `${score.score}/100 (${score.label})` : "-"}`,
    `Test results:`,
    ...lines.map((l) => `- ${l}`),
  ].join("\n");
}

async function translate(key, text, langName) {
  const client = new Anthropic({ apiKey: key });
  const r = await client.messages.create({
    model: MODEL,
    max_tokens: 1200,
    system: `Translate the user's crop-disease/soil advice into ${langName}. Preserve meaning, numbers, and chemical/disease names. Output ONLY the translation — no preamble.`,
    messages: [{ role: "user", content: text }],
  });
  return r.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
}

async function callClaude(key, system, content) {
  const client = new Anthropic({ apiKey: key });
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2600,
    system,
    messages: [{ role: "user", content }],
  });
  return response.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
}

// ---- Google Gemini (free tier) — vision + text ----
// Each model has its own free-tier quota, so if one is rate-limited (429)
// we fall through to the next.
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.5-flash-lite", "gemini-1.5-flash-8b"];

async function geminiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  const row = await dbGet("SELECT value FROM settings WHERE key = 'gemini_api_key'");
  return row?.value || "";
}

// parts: array of { text } and/or { image: { mime_type, data } }
async function callGemini(key, system, parts) {
  const gParts = parts.map((p) =>
    p.image ? { inline_data: { mime_type: p.image.mime_type, data: p.image.data } } : { text: p.text }
  );
  const body = {
    contents: [{ role: "user", parts: gParts }],
    generationConfig: { maxOutputTokens: 2600, temperature: 0.4 },
  };
  if (system) body.system_instruction = { parts: [{ text: system }] };

  let lastErr;
  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (resp.ok) {
        const data = await resp.json();
        const txt = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
        if (txt) return txt;
        lastErr = new Error(`empty response from ${model}`);
        continue;
      }
      const t = await resp.text().catch(() => "");
      // Invalid/blocked key → no point trying other models.
      if (resp.status === 400 || resp.status === 403) throw new Error(`Gemini ${resp.status} ${t.slice(0, 140)}`);
      // 429 quota / 404 model / 5xx → try the next model.
      lastErr = new Error(`Gemini ${resp.status} (${model})`);
    } catch (e) {
      lastErr = e;
      if (String(e.message).match(/Gemini (400|403)/)) break;
    }
  }
  throw lastErr || new Error("Gemini request failed");
}

export async function POST(request) {
  let b;
  try { b = await request.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const langName = LANG[b.lang] || "English";
  const key = await aiKey();
  const gkey = await geminiKey();

  try {
    // ---- Translate an existing answer into the chosen language ----
    if (b.mode === "translate") {
      const text = String(b.text || "").trim();
      if (!text) return NextResponse.json({ error: "Nothing to translate" }, { status: 400 });
      if (!b.lang || b.lang === "en" || !LANG[b.lang]) return NextResponse.json({ answer: text });
      const system = `Translate the following into ${langName}. Keep ALL section headings, bullet points, numbers, doses, units and product/chemical names, and keep the markdown formatting (###, **bold**, bullet lists) intact. Do not add or remove content. Output ONLY the translation.`;
      try {
        if (key) return NextResponse.json({ answer: await callClaude(key, system, [{ type: "text", text }]), source: "claude" });
        if (gkey) return NextResponse.json({ answer: await callGemini(gkey, system, [{ text }]), source: "gemini" });
      } catch { /* AI busy — return original text so nothing breaks */ }
      return NextResponse.json({ answer: text, fallback: true });
    }

    // ---- AgriBot: customer support / navigation assistant ----
    if (b.mode === "bot") {
      const msg = String(b.message || "").trim();
      if (!msg) return NextResponse.json({ error: "Empty message" }, { status: 400 });
      const system = `You are "AgriBot", the friendly customer assistant for AgriPilot.ai — an AI-based soil testing lab web app (supported by Click2Cloud & Microsoft Research). Help customers understand and use the app. Features you can explain or point them to: soil testing & colourful soil-health reports with fertilizer plans; Soil Scan (soil photo → colour/type); Crop Disease Scan (leaf photo → disease); Pesticide Scan (bottle label → product info); AI Soil Advisor (Hindi/Marathi voice); crop & fertilizer recommendations; India soil-groups map; billing/invoices; WhatsApp/QR report sharing; AI Season Companion crop calendar. You may also answer general Indian agriculture questions (soil, crops, fertilizers, pests). Reply ONLY in ${langName}, short and friendly (2–4 sentences). Never invent prices or facts. If you cannot answer, or the user asks for a person / pricing / to place an order, tell them to contact the AgriPilot.ai team — phone +91 7263975000, email contact@agripilot.ai.`;
      if (key) {
        try {
          const answer = await callClaude(key, system, [{ type: "text", text: msg }]);
          return NextResponse.json({ answer, source: "claude" });
        } catch { /* fall through */ }
      }
      if (gkey) {
        try {
          const answer = await callGemini(gkey, system, [{ text: msg }]);
          return NextResponse.json({ answer, source: "gemini" });
        } catch { /* AI busy/quota — use the built-in knowledge base */ }
      }
      const r = botReply(msg, b.lang || "en");
      return NextResponse.json({ answer: r.answer, escalate: r.escalate, fallback: true });
    }

    // ---- Leaf scan (vision) ----
    if (b.mode === "leaf") {
      if (!b.image) return NextResponse.json({ error: "No image provided" }, { status: 400 });
      const m = String(b.image).match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!m) return NextResponse.json({ error: "Invalid image format" }, { status: 400 });
      const media_type = m[1];
      const data = m[2];

      let answer = "";
      let source = "";
      let fallback = false;

      // 1) Prefer Plant.id (Kindwise) — purpose-built disease identification.
      const plantKey = await plantIdKey();
      if (plantKey) {
        try {
          answer = await plantIdLeaf(plantKey, b.image, b.lang || "en");
          source = "plantid";
        } catch (e) {
          // fall through to Claude / offline
        }
      }

      // 2) Else Claude / Gemini vision (general).
      if (!answer && (key || gkey)) {
        const system = `You are an expert plant pathologist and agronomist for Indian farmers. Look at the crop/leaf photo and identify likely nutrient deficiencies or diseases. Reply ONLY in ${langName}, in short clear points a farmer understands. Structure: (1) What you see, (2) Most likely problem(s), (3) Practical treatment/solution, (4) prevention tips. Be honest about uncertainty; do not guarantee a diagnosis from a single photo. Do NOT add any external contact line — a contact will be appended separately.`;
        const text = `Crop (if known): ${b.crop || "unknown"}. Please analyse this leaf/plant photo and tell me the problem and solution.`;
        try {
          if (key) {
            answer = await callClaude(key, system, [
              { type: "image", source: { type: "base64", media_type, data } },
              { type: "text", text },
            ]);
            source = "claude";
          } else {
            answer = await callGemini(gkey, system, [{ text }, { image: { mime_type: media_type, data } }]);
            source = "gemini";
          }
        } catch { /* AI busy — fall back to the offline guide below */ }
      }

      // 3) Else offline guide.
      if (!answer) {
        answer = leafFallback(langName);
        fallback = true;
      }

      // Plant.id replies in English — translate to the chosen language if a Claude key exists.
      if (source === "plantid" && key && (b.lang === "hi" || b.lang === "mr")) {
        try { answer = await translate(key, answer, langName); } catch { /* keep English */ }
      }

      return NextResponse.json({ answer: `${answer}\n\n${CONTACT}`, source, fallback });
    }

    // ---- Soil photo scan (vision) ----
    if (b.mode === "soil") {
      if (!b.image) return NextResponse.json({ error: "No image provided" }, { status: 400 });
      const m = String(b.image).match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!m) return NextResponse.json({ error: "Invalid image format" }, { status: 400 });
      const media_type = m[1];
      const data = m[2];

      let answer = "";
      let source = "";
      let fallback = false;

      // Claude / Gemini vision (if configured) — detailed visual soil assessment.
      if (key || gkey) {
        const system = `You are an expert soil scientist advising Indian farmers. Look at the SOIL photo and give a practical visual assessment. Reply ONLY in ${langName}, in short clear points a farmer understands. Cover: (1) Soil colour, (2) Apparent texture (sandy / loamy / clayey — your best visual estimate), (3) Likely soil type (e.g. black/regur, red, alluvial, laterite, sandy), (4) Stones/gravel or crusting visible, (5) Organic matter look (dark = more), (6) 2–3 practical suggestions. Be honest that a photo gives only a visual estimate, and recommend a lab soil test for exact pH and N-P-K. Do NOT add any external contact line — it is appended separately.`;
        const text = `Please assess this soil from the photo.${b.soilColor ? ` (Camera detected average colour RGB ${b.soilColor.r},${b.soilColor.g},${b.soilColor.b}.)` : ""}`;
        try {
          if (key) {
            answer = await callClaude(key, system, [
              { type: "image", source: { type: "base64", media_type, data } },
              { type: "text", text },
            ]);
            source = "claude";
          } else {
            answer = await callGemini(gkey, system, [{ text }, { image: { mime_type: media_type, data } }]);
            source = "gemini";
          }
        } catch { /* AI busy — fall back to colour estimate below */ }
      }

      // Offline: classify from the dominant colour the client detected.
      if (!answer) {
        answer = soilFromColour(b.soilColor, b.lang || "en");
        fallback = true;
        source = "offline-colour";
      }

      return NextResponse.json({ answer: `${answer}\n\n${CONTACT}`, source, fallback });
    }

    // ---- Pesticide / agri-input label scan (vision) ----
    if (b.mode === "pesticide") {
      if (!b.image) return NextResponse.json({ error: "No image provided" }, { status: 400 });
      const m = String(b.image).match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!m) return NextResponse.json({ error: "Invalid image format" }, { status: 400 });
      const media_type = m[1];
      const data = m[2];

      let answer = "";
      let source = "";
      let fallback = false;

      if (key || gkey) {
        const system = `You are an agricultural input (pesticide/fertilizer) expert helping Indian farmers. The photo shows a product label/bottle. Read the label carefully. Reply ONLY in ${langName}, using clear headings a farmer understands. Provide, when visible/known: Product name & Type (insecticide / fungicide / herbicide / PGR / fertilizer); Active Ingredient & %; Mode of Action (and IRAC/FRAC/HRAC group if known); Effective against (pests/diseases/weeds); Recommended crops; Benefits; Dose & Application (per acre AND per litre of water, spray water volume, spray timing) — ONLY if clearly on the label or a well-established standard, otherwise say "follow the dose printed on the label"; Pre-harvest interval / waiting period; Precautions (gloves & mask, don't eat/drink/smoke, don't spray against wind, keep away from children & animals); Storage. VERY IMPORTANT: the printed LABEL is the final legal authority — always tell the farmer to follow it; never invent doses or facts; if the label is unclear, say so and suggest consulting the AgriPilot.ai team. Do NOT add any external contact line — it is appended separately.`;
        const text = "Please read this agri-product label and explain it in full for a farmer.";
        try {
          if (key) {
            answer = await callClaude(key, system, [
              { type: "image", source: { type: "base64", media_type, data } },
              { type: "text", text },
            ]);
            source = "claude";
          } else {
            answer = await callGemini(gkey, system, [{ text }, { image: { mime_type: media_type, data } }]);
            source = "gemini";
          }
        } catch { /* AI busy — fall back to OCR + offline DB on the client */ }
      }

      if (!answer) {
        answer = pesticideFallback(b.lang || "en");
        fallback = true;
        source = "offline";
      }

      return NextResponse.json({ answer: `${answer}\n\n${CONTACT}`, source, fallback });
    }

    // ---- Soil-based modes need a sample ----
    const loaded = await loadSample(b.sampleId);
    if (!loaded) return NextResponse.json({ error: "Sample not found" }, { status: 404 });
    if (!loaded.result) return NextResponse.json({ error: "No test results recorded for this sample yet." }, { status: 400 });
    const { sample, result } = loaded;
    const summary = soilSummary(sample, result);

    if (!key && !gkey) {
      return NextResponse.json({ answer: soilFallback(b.mode, result), fallback: true });
    }

    let system, userText;
    if (b.mode === "crops") {
      system = `You are an expert Indian agronomist. Based on the soil test report, recommend the best crops to grow next. Reply ONLY in ${langName}. List 4-6 suitable crops, each with a one-line reason tied to the soil values (pH, N, P, K, etc.), then one short practical tip. Keep it concise for a farmer.`;
      userText = `Soil test report:\n${summary}\n\nWhich crops are best to grow in this soil, and why?`;
    } else {
      system = `You are AgriPilot.ai's soil advisor for Indian farmers. Explain the soil report simply and give practical, safe fertiliser and management advice. Reply ONLY in ${langName}, in short clear sentences. Base your answer only on the given data; if something isn't in the data, say so. Never invent numbers.`;
      userText = `Soil test report:\n${summary}\n\nFarmer's question: ${b.question || "Explain my soil report and tell me what to do."}`;
    }
    try {
      const answer = key
        ? await callClaude(key, system, [{ type: "text", text: userText }])
        : await callGemini(gkey, system, [{ text: userText }]);
      return NextResponse.json({ answer, source: key ? "claude" : "gemini" });
    } catch {
      // AI busy/quota — return the offline rule-based advice.
      return NextResponse.json({ answer: soilFallback(b.mode, result), fallback: true });
    }
  } catch (e) {
    return NextResponse.json({ error: `AI request failed: ${e?.message || "unknown error"}` }, { status: 502 });
  }
}

// ---------- Rule-based fallbacks (used when no AI key is set) ----------
function soilFallback(mode, res) {
  if (mode === "crops") {
    const ph = res.ph == null ? null : Number(res.ph);
    let crops;
    if (ph !== null && ph < 6.5) crops = ["Rice (Paddy)", "Groundnut", "Soybean", "Ginger", "Potato"];
    else if (ph !== null && ph > 8) crops = ["Cotton", "Wheat", "Mustard", "Barley", "Sugarcane"];
    else crops = ["Wheat", "Maize", "Sugarcane", "Tomato", "Onion", "Soybean"];
    return `Suggested crops for this soil (offline):\n• ${crops.join("\n• ")}\n\nOpen a crop's Fertilizer Guide for exact doses. Add an AI key in Settings for detailed, crop-specific advice in Hindi/Marathi.`;
  }
  const recs = buildRecommendations(res);
  return `Soil advice (offline):\n• ${recs.join("\n• ")}\n\n(Add an AI key in Settings to get detailed answers to your questions in Hindi/Marathi.)`;
}

// ---- Offline soil assessment from the photo's dominant colour ----
// Uses HSL (hue/saturation/lightness) — far more reliable than raw RGB for
// separating brown (dark, low-saturation orange) from true red soil.
function classifySoilColour(rgb) {
  if (!rgb) return "unknown";
  const r = (Number(rgb.r) || 0) / 255, g = (Number(rgb.g) || 0) / 255, b = (Number(rgb.b) || 0) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;

  if (l < 0.22) return "black";                       // very dark → black soil
  if (l > 0.80 && s < 0.18) return "pale";            // washed-out / light
  // True red soil: hue right at red AND vivid AND not so dark it's just brown.
  if (h <= 16 && s >= 0.45 && l >= 0.28) return "red";
  // Yellowish + fairly light → alluvial / ochre loam.
  if (h >= 30 && l >= 0.45) return "ochre";
  // Everything else in the orange-brown band → brown loam (the common case).
  return "brown";
}

const SOIL = {
  black: {
    en: { colour: "dark / black", type: "Black soil (Regur / Vertisol)", char: "Clayey, holds moisture well and cracks when dry. Good for cotton, sugarcane, soybean, wheat.", recs: ["Ensure good drainage in the rains to avoid waterlogging.", "Add FYM/compost to keep the structure crumbly.", "Do a lab soil test for exact pH and N-P-K before fertilising."] },
    hi: { colour: "गहरा / काला", type: "काली मिट्टी (रेगुर / वर्टीसोल)", char: "चिकनी, नमी अच्छी रोकती है और सूखने पर दरारें पड़ती हैं। कपास, गन्ना, सोयाबीन, गेहूँ के लिए अच्छी।", recs: ["बारिश में जल-निकासी अच्छी रखें, पानी न रुके।", "भुरभुरापन बनाए रखने के लिए गोबर खाद/कम्पोस्ट डालें।", "खाद देने से पहले लैब में pH व N-P-K जाँच करवाएँ।"] },
    mr: { colour: "गडद / काळी", type: "काळी माती (रेगूर / व्हर्टिसोल)", char: "चिकणमाती, ओलावा चांगला धरते व वाळल्यावर भेगा पडतात. कापूस, ऊस, सोयाबीन, गहू यासाठी उत्तम.", recs: ["पावसात पाण्याचा निचरा चांगला ठेवा.", "भुसभुशीतपणा टिकवण्यासाठी शेणखत/कंपोस्ट टाका.", "खत देण्यापूर्वी प्रयोगशाळेत pH व N-P-K तपासा."] },
  },
  red: {
    en: { colour: "red / reddish", type: "Red soil", char: "Usually sandy-loam, iron-rich; often low in nitrogen, phosphorus and organic matter. Suits groundnut, millets, pulses.", recs: ["Add plenty of FYM/compost to build fertility.", "Apply nitrogen and phosphorus as recommended.", "If acidic, apply lime; confirm with a lab test."] },
    hi: { colour: "लाल / लालिमा लिए", type: "लाल मिट्टी (Red soil)", char: "अक्सर बलुई-दोमट, लौह-युक्त; नाइट्रोजन, फॉस्फोरस व जैविक पदार्थ कम रहते हैं। मूँगफली, बाजरा, दालों के लिए उपयुक्त।", recs: ["उर्वरता बढ़ाने हेतु भरपूर गोबर खाद/कम्पोस्ट डालें।", "अनुशंसा अनुसार नाइट्रोजन व फॉस्फोरस दें।", "अम्लीय हो तो चूना डालें; लैब जाँच से पुष्टि करें।"] },
    mr: { colour: "लाल / लालसर", type: "तांबडी माती (Red soil)", char: "बहुधा वालुकामय-पोयट्याची, लोहयुक्त; नत्र, स्फुरद व सेंद्रिय पदार्थ कमी असतात. भुईमूग, बाजरी, कडधान्यांसाठी योग्य.", recs: ["सुपीकतेसाठी भरपूर शेणखत/कंपोस्ट टाका.", "शिफारशीनुसार नत्र व स्फुरद द्या.", "आम्लयुक्त असल्यास चुना टाका; प्रयोगशाळेत तपासा."] },
  },
  ochre: {
    en: { colour: "yellow-brown / ochre", type: "Alluvial / loamy soil", char: "Generally fertile and well-drained — one of the best for farming. Suits most crops.", recs: ["Maintain organic matter with compost/green manure.", "Follow a balanced N-P-K schedule for your crop.", "A lab test confirms exact nutrient needs."] },
    hi: { colour: "पीली-भूरी / गेरुआ", type: "जलोढ़ / दोमट मिट्टी", char: "आमतौर पर उपजाऊ और अच्छी जल-निकासी वाली — खेती के लिए सबसे अच्छी में से। अधिकांश फसलों के लिए उपयुक्त।", recs: ["कम्पोस्ट/हरी खाद से जैविक पदार्थ बनाए रखें।", "फसल हेतु संतुलित N-P-K कार्यक्रम अपनाएँ।", "सटीक ज़रूरत के लिए लैब जाँच करवाएँ।"] },
    mr: { colour: "पिवळसर-तपकिरी / गेरू", type: "गाळाची / पोयट्याची माती", char: "सामान्यतः सुपीक व चांगला निचरा — शेतीसाठी उत्तम. बहुतांश पिकांसाठी योग्य.", recs: ["कंपोस्ट/हिरवळीच्या खताने सेंद्रिय पदार्थ टिकवा.", "पिकासाठी संतुलित N-P-K वेळापत्रक पाळा.", "नेमकी गरज प्रयोगशाळेत तपासा."] },
  },
  brown: {
    en: { colour: "brown", type: "Loam / mixed soil", char: "Balanced texture that most crops like. Fertility depends on organic matter and management.", recs: ["Add compost/FYM each season to keep it healthy.", "Use balanced fertilisation based on the crop.", "Do a lab soil test for exact pH and N-P-K."] },
    hi: { colour: "भूरी", type: "दोमट / मिश्रित मिट्टी", char: "संतुलित बनावट जो अधिकांश फसलों को पसंद है। उर्वरता जैविक पदार्थ व प्रबंधन पर निर्भर।", recs: ["हर मौसम कम्पोस्ट/गोबर खाद डालें।", "फसल अनुसार संतुलित उर्वरक दें।", "सटीक pH व N-P-K हेतु लैब जाँच करवाएँ।"] },
    mr: { colour: "तपकिरी", type: "पोयट्याची / मिश्र माती", char: "संतुलित पोत, बहुतांश पिकांना आवडते. सुपीकता सेंद्रिय पदार्थ व व्यवस्थापनावर अवलंबून.", recs: ["दर हंगामात कंपोस्ट/शेणखत टाका.", "पिकानुसार संतुलित खत द्या.", "नेमके pH व N-P-K प्रयोगशाळेत तपासा."] },
  },
  pale: {
    en: { colour: "pale / light grey", type: "Sandy or light soil (possibly low organic matter / saline)", char: "Low water- and nutrient-holding capacity. May be sandy or salt-affected.", recs: ["Add a lot of organic matter (FYM/compost) and mulch.", "Irrigate little and often; avoid heavy single doses.", "Check salinity (EC) and pH with a lab test."] },
    hi: { colour: "हल्की / धूसर", type: "बलुई या हल्की मिट्टी (जैविक पदार्थ कम / लवणीय हो सकती)", char: "पानी व पोषक तत्व रोकने की क्षमता कम। बलुई या लवण-प्रभावित हो सकती है।", recs: ["खूब गोबर खाद/कम्पोस्ट व पलवार (mulch) डालें।", "थोड़ा-थोड़ा बार-बार सिंचाई करें।", "लवणता (EC) व pH लैब में जँचवाएँ।"] },
    mr: { colour: "फिकट / करडी", type: "वालुकामय किंवा हलकी माती (सेंद्रिय पदार्थ कमी / क्षारयुक्त शक्य)", char: "पाणी व अन्नद्रव्ये धरण्याची क्षमता कमी. वालुकामय किंवा क्षारयुक्त असू शकते.", recs: ["भरपूर शेणखत/कंपोस्ट व आच्छादन (mulch) टाका.", "थोडे-थोडे वारंवार पाणी द्या.", "क्षारता (EC) व pH प्रयोगशाळेत तपासा."] },
  },
};

const SOIL_STR = {
  en: { head: "🟤 Soil photo analysis (offline colour estimate)", cl: "Colour", ty: "Likely type", ch: "Characteristics", sg: "Suggestions", ribbon: "Texture self-test: wet a little soil and rub between fingers — gritty = sandy, smooth/floury = silty, sticky & ribbon-forming = clayey.", note: "This is only a colour-based estimate from the photo. For exact texture, pH and N-P-K, get a lab soil test (this lab does it!).", nocol: "Couldn't read the soil colour clearly. Please upload a close-up of bare soil in good daylight." },
  hi: { head: "🟤 मिट्टी फोटो विश्लेषण (ऑफलाइन रंग-अनुमान)", cl: "रंग", ty: "संभावित प्रकार", ch: "विशेषताएँ", sg: "सुझाव", ribbon: "खुद टेक्सचर जाँचें: थोड़ी मिट्टी गीली कर उँगलियों में रगड़ें — किरकिरी = बलुई, चिकनी/आटे जैसी = सिल्ट, चिपचिपी व लच्छे बनती = चिकनी।", note: "यह केवल फोटो के रंग पर आधारित अनुमान है। सटीक टेक्सचर, pH व N-P-K के लिए लैब सॉइल टेस्ट करवाएँ (यह लैब यही करती है!)।", nocol: "मिट्टी का रंग साफ नहीं पढ़ पाया। कृपया दिन के उजाले में खाली मिट्टी की क्लोज़-अप फोटो डालें।" },
  mr: { head: "🟤 माती फोटो विश्लेषण (ऑफलाइन रंग-अंदाज)", cl: "रंग", ty: "संभाव्य प्रकार", ch: "वैशिष्ट्ये", sg: "सूचना", ribbon: "स्वतः पोत तपासा: थोडी माती ओली करून बोटांत चोळा — खरखरीत = वालुकामय, गुळगुळीत/पिठासारखी = गाळ, चिकट व लांब पट्टी होणारी = चिकणमाती.", note: "हा फक्त फोटोच्या रंगावर आधारित अंदाज आहे. नेमका पोत, pH व N-P-K साठी प्रयोगशाळा माती चाचणी करा (ही प्रयोगशाळा तेच करते!).", nocol: "मातीचा रंग स्पष्ट वाचता आला नाही. कृपया दिवसाच्या उजेडात मोकळ्या मातीचा क्लोज-अप फोटो द्या." },
};

function soilFromColour(rgb, lang) {
  const L = SOIL_STR[lang] || SOIL_STR.en;
  const cat = classifySoilColour(rgb);
  if (cat === "unknown") return `${L.head}\n\n${L.nocol}`;
  const info = (SOIL[cat] && (SOIL[cat][lang] || SOIL[cat].en)) || SOIL.brown.en;
  const lines = [
    L.head,
    "",
    `${L.cl}: ${info.colour}`,
    `${L.ty}: ${info.type}`,
    `${L.ch}: ${info.char}`,
    "",
    `${L.sg}:`,
    ...info.recs.map((r) => `• ${r}`),
    "",
    `💡 ${L.ribbon}`,
    "",
    `ℹ ${L.note}`,
  ];
  return lines.join("\n");
}

function leafFallback(langName) {
  return `Leaf photo analysis needs an AI key (add it in Settings → AI).\n\nGeneral guide:\n• Yellow older/lower leaves → Nitrogen deficiency\n• Yellow between veins (veins stay green) → Iron/Magnesium deficiency\n• Brown/scorched leaf edges → Potassium deficiency\n• Spots, powder, or wilting → possible fungal/bacterial disease\n\n(Answer language: ${langName} — enabled once an AI key is added.)`;
}

const PESTICIDE_FALLBACK = {
  en: `🧴 To read the actual bottle label, add an AI key in Settings → AI. Meanwhile, general safe-use rules for ANY pesticide:\n• Always follow the DOSE and instructions printed on the label — it is the final authority.\n• Wear gloves, mask and full sleeves; don't eat, drink or smoke while spraying.\n• Spray in the cool morning/evening, never against the wind.\n• Keep away from children, animals and drinking water.\n• Respect the waiting period (PHI) before harvest.\n• Never mix products unless the label allows it.`,
  hi: `🧴 असली बोतल का लेबल पढ़ने के लिए Settings → AI में AI key डालें. तब तक, किसी भी पेस्टिसाइड के लिए सुरक्षित उपयोग नियम:\n• हमेशा लेबल पर छपी DOSE व निर्देश मानें — वही अंतिम प्रमाण है.\n• दस्ताने, मास्क व पूरी बाँह पहनें; छिड़काव के समय कुछ खाएँ/पिएँ/धूम्रपान न करें.\n• सुबह/शाम ठंडे समय छिड़काव करें, हवा के विरुद्ध कभी नहीं.\n• बच्चों, जानवरों व पीने के पानी से दूर रखें.\n• कटाई से पहले प्रतीक्षा अवधि (PHI) का पालन करें.\n• लेबल की अनुमति के बिना उत्पाद न मिलाएँ.`,
  mr: `🧴 प्रत्यक्ष बाटलीचे लेबल वाचण्यासाठी Settings → AI मध्ये AI key टाका. तोपर्यंत, कोणत्याही कीटकनाशकासाठी सुरक्षित वापर नियम:\n• नेहमी लेबलवरील DOSE व सूचना पाळा — तेच अंतिम प्रमाण.\n• हातमोजे, मास्क व पूर्ण बाही घाला; फवारणीवेळी खाणे/पिणे/धूम्रपान नको.\n• सकाळी/संध्याकाळी थंड वेळी फवारा, वाऱ्याविरुद्ध कधीही नाही.\n• मुले, जनावरे व पिण्याच्या पाण्यापासून दूर ठेवा.\n• काढणीपूर्वी प्रतीक्षा काळ (PHI) पाळा.\n• लेबलच्या परवानगीशिवाय उत्पादने मिसळू नका.`,
};

function pesticideFallback(lang) {
  return PESTICIDE_FALLBACK[lang] || PESTICIDE_FALLBACK.en;
}
