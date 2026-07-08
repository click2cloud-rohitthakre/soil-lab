// Build a short, farmer-friendly SPOKEN summary of a soil report in en/hi/mr.
// Used by the voice (text-to-speech) buttons. Pure function — no DOM here.

import { computeSoilScore, rateParameter } from "@/lib/soil";

// Web Speech API language codes for each app language.
export const SPEECH_LANG = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };

// Speak arbitrary text in the given app language (browser TTS, free/offline).
export function speakText(text, lang = "en") {
  if (typeof window === "undefined" || !window.speechSynthesis || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_LANG[lang] || "en-IN";
    const voices = window.speechSynthesis.getVoices() || [];
    const base = u.lang.split("-")[0];
    const v = voices.find((x) => x.lang?.toLowerCase() === u.lang.toLowerCase())
      || voices.find((x) => x.lang?.toLowerCase().startsWith(base));
    if (v) u.voice = v;
    u.rate = 0.97;
    window.speechSynthesis.speak(u);
  } catch { /* ignore */ }
}

export function stopSpeaking() {
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
}

const SCORE_LABEL = {
  Excellent: { hi: "उत्तम", mr: "उत्कृष्ट" },
  Good: { hi: "अच्छा", mr: "चांगला" },
  Fair: { hi: "ठीक-ठाक", mr: "बरा" },
  Poor: { hi: "कमज़ोर", mr: "कमकुवत" },
};

// Nutrients we call out when they are low/deficient (bad tone), spoken names.
const NUTRIENTS = [
  { key: "nitrogen", en: "Nitrogen", hi: "नाइट्रोजन", mr: "नत्र" },
  { key: "phosphorus", en: "Phosphorus", hi: "फॉस्फोरस", mr: "स्फुरद" },
  { key: "potassium", en: "Potash", hi: "पोटाश", mr: "पालाश" },
  { key: "oc", en: "Organic carbon", hi: "जैविक कार्बन", mr: "सेंद्रिय कर्ब" },
  { key: "sulphur", en: "Sulphur", hi: "सल्फर", mr: "गंधक" },
  { key: "zinc", en: "Zinc", hi: "ज़िंक", mr: "जस्त" },
  { key: "iron", en: "Iron", hi: "आयरन", mr: "लोह" },
  { key: "boron", en: "Boron", hi: "बोरॉन", mr: "बोरॉन" },
];

export function buildSpokenReport(sample = {}, result = {}, lang = "en") {
  const score = computeSoilScore(result);
  const name = sample.client_name || "";
  const village = sample.client_village || "";

  // Which nutrients are low (bad tone)?
  const low = NUTRIENTS.filter((n) => {
    const r = rateParameter(n.key, result[n.key]);
    return r && r.tone === "bad";
  });

  const ph = result.ph == null || result.ph === "" ? null : Number(result.ph);

  if (lang === "hi") {
    const parts = [];
    parts.push("नमस्ते।");
    parts.push(`यह ${name || "किसान"} जी के खेत की मिट्टी की रिपोर्ट है।`);
    if (score) parts.push(`मिट्टी का स्वास्थ्य स्कोर सौ में से ${score.score} है, जो ${SCORE_LABEL[score.label]?.hi || ""} है।`);
    if (ph != null) parts.push(`मिट्टी का पी.एच. ${ph} है।`);
    if (low.length) parts.push(`इस मिट्टी में ${low.map((n) => n.hi).join(", ")} की कमी है, इन्हें डालने की सलाह है।`);
    else parts.push("मुख्य पोषक तत्व ठीक स्तर पर हैं।");
    parts.push("पूरी सलाह के लिए रिपोर्ट देखें या ऍग्रीपायलट डॉट ए.आई. की टीम से संपर्क करें।");
    return parts.join(" ");
  }

  if (lang === "mr") {
    const parts = [];
    parts.push("नमस्कार।");
    parts.push(`हा ${name || "शेतकरी"} यांच्या शेतातील मातीचा अहवाल आहे.`);
    if (score) parts.push(`मातीचा आरोग्य गुण शंभरपैकी ${score.score} आहे, जो ${SCORE_LABEL[score.label]?.mr || ""} आहे.`);
    if (ph != null) parts.push(`मातीचा सामू ${ph} आहे.`);
    if (low.length) parts.push(`या मातीत ${low.map((n) => n.mr).join(", ")} याची कमतरता आहे, ते देण्याची शिफारस आहे.`);
    else parts.push("मुख्य अन्नद्रव्ये योग्य पातळीवर आहेत.");
    parts.push("संपूर्ण सल्ल्यासाठी अहवाल पहा किंवा ऍग्रीपायलट डॉट ए.आय. च्या टीमशी संपर्क साधा.");
    return parts.join(" ");
  }

  // English
  const parts = [];
  parts.push("Hello.");
  parts.push(`This is the soil health report for ${name || "the farmer"}${village ? " from " + village : ""}.`);
  if (score) parts.push(`The overall soil health score is ${score.score} out of 100, rated ${score.label}.`);
  if (ph != null) parts.push(`The soil pH is ${ph}.`);
  if (low.length) parts.push(`This soil is low in ${low.map((n) => n.en).join(", ")}. Applying these is recommended.`);
  else parts.push("The main nutrients are at a good level.");
  parts.push("For full advice, please see the report or contact the AgriPilot dot A I agronomy team.");
  return parts.join(" ");
}
