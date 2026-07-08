import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { dbGet } from "@/lib/db";
import { getParameters, rateParameter, computeSoilScore, buildRecommendations } from "@/lib/soil";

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
    max_tokens: 1200,
    system,
    messages: [{ role: "user", content }],
  });
  return response.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
}

export async function POST(request) {
  let b;
  try { b = await request.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const langName = LANG[b.lang] || "English";
  const key = await aiKey();

  try {
    // ---- AgriBot: customer support / navigation assistant ----
    if (b.mode === "bot") {
      const msg = String(b.message || "").trim();
      if (!msg) return NextResponse.json({ error: "Empty message" }, { status: 400 });
      if (key) {
        const system = `You are "AgriBot", the friendly customer assistant for AgriPilot.ai — an AI-based soil testing lab web app (supported by Click2Cloud & Microsoft Research). Help customers understand and use the app. Features you can explain or point them to: soil testing & colourful soil-health reports with fertilizer plans; Soil Scan (soil photo → colour/type); Crop Disease Scan (leaf photo → disease); AI Soil Advisor (Hindi/Marathi voice); crop & fertilizer recommendations; India soil-groups map; billing/invoices; WhatsApp/QR report sharing; AI Season Companion crop calendar. Reply ONLY in ${langName}, short and friendly (2–4 sentences). Never invent prices or facts. If you cannot answer, or the user asks for a person / pricing / to place an order, tell them to contact the AgriPilot.ai team — phone +91 7263975000, email contact@agripilot.ai.`;
        const answer = await callClaude(key, system, [{ type: "text", text: msg }]);
        return NextResponse.json({ answer, source: "claude" });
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

      // 2) Else Claude vision (general).
      if (!answer && key) {
        const system = `You are an expert plant pathologist and agronomist for Indian farmers. Look at the crop/leaf photo and identify likely nutrient deficiencies or diseases. Reply ONLY in ${langName}, in short clear points a farmer understands. Structure: (1) What you see, (2) Most likely problem(s), (3) Practical treatment/solution, (4) prevention tips. Be honest about uncertainty; do not guarantee a diagnosis from a single photo. Do NOT add any external contact line — a contact will be appended separately.`;
        const text = `Crop (if known): ${b.crop || "unknown"}. Please analyse this leaf/plant photo and tell me the problem and solution.`;
        answer = await callClaude(key, system, [
          { type: "image", source: { type: "base64", media_type, data } },
          { type: "text", text },
        ]);
        source = "claude";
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

      // Claude vision (if configured) — detailed visual soil assessment.
      if (key) {
        const system = `You are an expert soil scientist advising Indian farmers. Look at the SOIL photo and give a practical visual assessment. Reply ONLY in ${langName}, in short clear points a farmer understands. Cover: (1) Soil colour, (2) Apparent texture (sandy / loamy / clayey — your best visual estimate), (3) Likely soil type (e.g. black/regur, red, alluvial, laterite, sandy), (4) Stones/gravel or crusting visible, (5) Organic matter look (dark = more), (6) 2–3 practical suggestions. Be honest that a photo gives only a visual estimate, and recommend a lab soil test for exact pH and N-P-K. Do NOT add any external contact line — it is appended separately.`;
        const text = `Please assess this soil from the photo.${b.soilColor ? ` (Camera detected average colour RGB ${b.soilColor.r},${b.soilColor.g},${b.soilColor.b}.)` : ""}`;
        answer = await callClaude(key, system, [
          { type: "image", source: { type: "base64", media_type, data } },
          { type: "text", text },
        ]);
        source = "claude";
      }

      // Offline: classify from the dominant colour the client detected.
      if (!answer) {
        answer = soilFromColour(b.soilColor, b.lang || "en");
        fallback = true;
        source = "offline-colour";
      }

      return NextResponse.json({ answer: `${answer}\n\n${CONTACT}`, source, fallback });
    }

    // ---- Soil-based modes need a sample ----
    const loaded = await loadSample(b.sampleId);
    if (!loaded) return NextResponse.json({ error: "Sample not found" }, { status: 404 });
    if (!loaded.result) return NextResponse.json({ error: "No test results recorded for this sample yet." }, { status: 400 });
    const { sample, result } = loaded;
    const summary = soilSummary(sample, result);

    if (!key) {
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
    const answer = await callClaude(key, system, [{ type: "text", text: userText }]);
    return NextResponse.json({ answer });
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

// ---- Offline AgriBot FAQ (used when no Claude key is set) ----
const BOT_INTENTS = [
  {
    kw: ["contact", "phone", "call", "number", "email", "human", "baat", "sampark", "बात", "संपर्क", "फोन"],
    en: "You can reach the AgriPilot.ai team directly — 📞 +91 7263975000, ✉ contact@agripilot.ai. Tap the contact bar below to call, email or WhatsApp us.",
    hi: "AgriPilot.ai टीम से सीधे बात करें — 📞 +91 7263975000, ✉ contact@agripilot.ai. नीचे contact बार से कॉल/ईमेल/WhatsApp करें.",
    mr: "AgriPilot.ai टीमशी थेट संपर्क करा — 📞 +91 7263975000, ✉ contact@agripilot.ai. खालील contact बार वापरा.",
  },
  {
    kw: ["price", "cost", "charge", "fee", "rate", "paisa", "kitna", "kimat", "कीमत", "शुल्क", "पैसे", "दर"],
    en: "Soil test charges depend on the package. For exact pricing please contact our team — 📞 +91 7263975000. You can also see/raise an invoice in the Billing section.",
    hi: "मिट्टी जाँच का शुल्क पैकेज पर निर्भर है. सही कीमत के लिए हमारी टीम से संपर्क करें — 📞 +91 7263975000. Billing सेक्शन में इनवॉइस भी देख सकते हैं.",
    mr: "माती चाचणीचे शुल्क पॅकेजवर अवलंबून. नेमक्या किमतीसाठी टीमशी संपर्क करा — 📞 +91 7263975000. Billing विभागात इनव्हॉइस पाहू शकता.",
  },
  {
    kw: ["soil test", "mitti", "sample", "register", "jaanch", "test karna", "मिट्टी", "जाँच", "नमूना"],
    en: "To test soil: register the client & sample (Samples → New), enter the lab results, and a colourful Soil Health Report with a fertilizer plan is generated. Open the Samples page to start.",
    hi: "मिट्टी जाँच के लिए: क्लाइंट व सैंपल रजिस्टर करें (Samples → New), लैब रिज़ल्ट भरें — रंगीन Soil Health Report + खाद योजना बन जाती है. शुरू करने के लिए Samples पेज खोलें.",
    mr: "माती तपासणीसाठी: क्लायंट व सॅम्पल नोंदवा (Samples → New), निकाल भरा — रंगीत Soil Health Report + खत योजना तयार होते. सुरू करण्यासाठी Samples पेज उघडा.",
  },
  {
    kw: ["report", "riport", "pdf", "health report", "रिपोर्ट"],
    en: "Once results are entered, open the sample and tap 'View report'. You can print/save as PDF, listen to it by voice, and share via QR or WhatsApp.",
    hi: "रिज़ल्ट भरने के बाद सैंपल खोलें और 'View report' दबाएँ. PDF सेव, आवाज़ में सुनना, और QR/WhatsApp से शेयर कर सकते हैं.",
    mr: "निकाल भरल्यावर सॅम्पल उघडा व 'View report' दाबा. PDF सेव्ह, आवाजात ऐकणे, QR/WhatsApp शेअर करता येते.",
  },
  {
    kw: ["disease", "leaf", "patti", "bimari", "keeda", "rog", "पत्ती", "बीमारी", "रोग"],
    en: "Use Crop Disease Scan — take a photo of the affected leaf and AI tells you the likely disease and treatment. Open the 'Crop Disease Scan' page (green camera button).",
    hi: "Crop Disease Scan इस्तेमाल करें — प्रभावित पत्ती की फोटो लें, AI बीमारी व इलाज बताएगा. 'Crop Disease Scan' पेज (हरा कैमरा बटन) खोलें.",
    mr: "Crop Disease Scan वापरा — प्रभावित पानाचा फोटो घ्या, AI रोग व उपचार सांगेल. 'Crop Disease Scan' पेज (हिरवा कॅमेरा) उघडा.",
  },
  {
    kw: ["soil scan", "soil colour", "soil color", "soil type", "mitti photo", "मिट्टी फोटो", "soil kaisi"],
    en: "Use Soil Scan — take a photo of bare soil and AI estimates its colour, texture and likely type. Open the 'Soil Scan' page (brown camera button).",
    hi: "Soil Scan इस्तेमाल करें — खुली मिट्टी की फोटो लें, AI रंग/टेक्सचर/प्रकार बताएगा. 'Soil Scan' पेज (भूरा कैमरा बटन) खोलें.",
    mr: "Soil Scan वापरा — मोकळ्या मातीचा फोटो घ्या, AI रंग/पोत/प्रकार सांगेल. 'Soil Scan' पेज (तपकिरी कॅमेरा) उघडा.",
  },
  {
    kw: ["crop", "fasal", "kaunsi fasal", "recommend", "fertilizer", "khaad", "dose", "फसल", "खाद", "उर्वरक", "पीक"],
    en: "Open a sample and use the AI Soil Advisor for best-crop suggestions, and the Season Companion for a month-by-month crop plan with fertilizer doses. The Crops page has a full reference too.",
    hi: "सैंपल खोलकर AI Soil Advisor से सही फसल सुझाव और Season Companion से महीना-दर-महीना खाद योजना पाएँ. Crops पेज पर पूरी जानकारी है.",
    mr: "सॅम्पल उघडून AI Soil Advisor कडून योग्य पीक सल्ला व Season Companion कडून महिना-दर-महिना खत योजना मिळवा. Crops पेजवर संपूर्ण माहिती आहे.",
  },
  {
    kw: ["map", "naksha", "soil map", "नक्शा", "मानचित्र"],
    en: "The Map page shows all your samples by location, plus an 'India Soil Groups' layer (Black/Red/Alluvial/Laterite) and scientific soil layers. Open the Map page.",
    hi: "Map पेज आपके सभी सैंपल जगह अनुसार दिखाता है, साथ में 'India Soil Groups' लेयर (काली/लाल/जलोढ़/लैटेराइट). Map पेज खोलें.",
    mr: "Map पेज तुमचे सर्व सॅम्पल स्थानानुसार दाखवतो, सोबत 'India Soil Groups' लेयर. Map पेज उघडा.",
  },
  {
    kw: ["voice", "awaaz", "hindi", "marathi", "language", "bhasha", "sun", "आवाज", "भाषा", "हिंदी", "मराठी"],
    en: "Yes! Reports and AI answers can be listened to by voice, and the AI Advisor works in English, Hindi and Marathi. Use the 🔊 buttons and the language toggle.",
    hi: "हाँ! रिपोर्ट व AI जवाब आवाज़ में सुन सकते हैं, और AI Advisor अंग्रेज़ी/हिंदी/मराठी में काम करता है. 🔊 बटन व भाषा टॉगल इस्तेमाल करें.",
    mr: "होय! रिपोर्ट व AI उत्तरे आवाजात ऐका, आणि AI Advisor इंग्रजी/हिंदी/मराठीत चालतो. 🔊 बटण व भाषा टॉगल वापरा.",
  },
  {
    kw: ["hi", "hello", "hey", "namaste", "namaskar", "नमस्ते", "नमस्कार", "हाय"],
    en: "Namaste! 🌱 I'm AgriBot from AgriPilot.ai. Ask me about soil testing, reports, disease/soil scan, crops, or how to contact us.",
    hi: "नमस्ते! 🌱 मैं AgriPilot.ai का AgriBot हूँ. मिट्टी जाँच, रिपोर्ट, disease/soil scan, फसल, या संपर्क के बारे में पूछें.",
    mr: "नमस्कार! 🌱 मी AgriPilot.ai चा AgriBot. माती चाचणी, रिपोर्ट, disease/soil scan, पीक किंवा संपर्काबद्दल विचारा.",
  },
];

const BOT_FALLBACK = {
  en: "Sorry, I couldn't fully answer that. Please contact the AgriPilot.ai team — 📞 +91 7263975000, ✉ contact@agripilot.ai — and they'll help you right away.",
  hi: "माफ़ कीजिए, मैं इसका पूरा जवाब नहीं दे पाया. कृपया AgriPilot.ai टीम से संपर्क करें — 📞 +91 7263975000, ✉ contact@agripilot.ai — वे तुरंत मदद करेंगे.",
  mr: "क्षमस्व, मला याचे पूर्ण उत्तर देता आले नाही. कृपया AgriPilot.ai टीमशी संपर्क करा — 📞 +91 7263975000, ✉ contact@agripilot.ai.",
};

function botReply(message, lang) {
  const m = message.toLowerCase();
  for (const intent of BOT_INTENTS) {
    if (intent.kw.some((k) => m.includes(k))) {
      return { answer: intent[lang] || intent.en, escalate: false };
    }
  }
  return { answer: BOT_FALLBACK[lang] || BOT_FALLBACK.en, escalate: true };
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
