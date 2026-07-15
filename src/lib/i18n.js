"use client";

import { useEffect, useState } from "react";

export const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
];

// Translations for the primary UI (navigation + dashboard chrome).
export const DICT = {
  en: {
    menu: "Menu", language: "Language",
    g_overview: "Overview", g_records: "Records", g_ai: "AI Tools", g_field: "Field & Sensors",
    dashboard: "Dashboard", insights: "Insights", clients: "Clients", samples: "Samples", billing: "Billing",
    cropDisease: "Crop Disease Scan", soilScan: "Soil Scan", pesticide: "Pesticide Scan", crops: "Crops & Fertilizer",
    map: "Map", weather: "Weather", water: "Water Test", guide: "Soil Guide", settings: "Settings",
    welcome: "WELCOME TO AGRIPILOT.AI",
    heroTitle: "AI-Based Soil Testing Lab",
    heroSub: "Test soil, scan crops & products, and get a soil health report with fertilizer advice.",
    supportedBy: "with the support of",
    cta48: "Get your soil test in 48 hrs",
    live: "Live", autoRefresh: "auto-refreshing every 30s",
    kpiClients: "Clients", kpiSamples: "Total Samples", kpiPending: "Pending", kpiCompleted: "Completed",
    quickActions: "Quick actions", tapTile: "Tap a tile to start",
    moreTools: "More tools", smartFeatures: "Smart features", smartSub: "What makes AgriPilot.ai different",
    recent: "Recent samples", viewAll: "View all",
  },
  hi: {
    menu: "मेनू", language: "भाषा",
    g_overview: "अवलोकन", g_records: "रिकॉर्ड", g_ai: "AI टूल्स", g_field: "फील्ड व सेंसर",
    dashboard: "डैशबोर्ड", insights: "इनसाइट्स", clients: "क्लाइंट", samples: "सैंपल", billing: "बिलिंग",
    cropDisease: "फसल रोग स्कैन", soilScan: "मिट्टी स्कैन", pesticide: "कीटनाशक स्कैन", crops: "फसल व खाद",
    map: "नक्शा", weather: "मौसम", water: "जल जाँच", guide: "मिट्टी गाइड", settings: "सेटिंग्स",
    welcome: "AGRIPILOT.AI में आपका स्वागत है",
    heroTitle: "AI-आधारित मिट्टी जाँच लैब",
    heroSub: "मिट्टी जाँचें, फसल व उत्पाद स्कैन करें, और खाद सलाह के साथ मिट्टी स्वास्थ्य रिपोर्ट पाएँ।",
    supportedBy: "के सहयोग से",
    cta48: "48 घंटे में मिट्टी जाँच पाएँ",
    live: "लाइव", autoRefresh: "हर 30 सेकंड में अपडेट",
    kpiClients: "क्लाइंट", kpiSamples: "कुल सैंपल", kpiPending: "बाकी", kpiCompleted: "पूर्ण",
    quickActions: "त्वरित कार्य", tapTile: "शुरू करने के लिए टाइल दबाएँ",
    moreTools: "अन्य टूल्स", smartFeatures: "स्मार्ट फीचर्स", smartSub: "AgriPilot.ai को क्या अलग बनाता है",
    recent: "हाल के सैंपल", viewAll: "सभी देखें",
  },
  mr: {
    menu: "मेनू", language: "भाषा",
    g_overview: "आढावा", g_records: "नोंदी", g_ai: "AI साधने", g_field: "फील्ड व सेन्सर",
    dashboard: "डॅशबोर्ड", insights: "इनसाइट्स", clients: "ग्राहक", samples: "सॅम्पल", billing: "बिलिंग",
    cropDisease: "पीक रोग स्कॅन", soilScan: "माती स्कॅन", pesticide: "कीटकनाशक स्कॅन", crops: "पिके व खत",
    map: "नकाशा", weather: "हवामान", water: "पाणी चाचणी", guide: "माती मार्गदर्शक", settings: "सेटिंग्ज",
    welcome: "AGRIPILOT.AI मध्ये आपले स्वागत आहे",
    heroTitle: "AI-आधारित माती चाचणी प्रयोगशाळा",
    heroSub: "माती तपासा, पिके व उत्पादने स्कॅन करा, आणि खत सल्ल्यासह माती आरोग्य अहवाल मिळवा.",
    supportedBy: "यांच्या सहकार्याने",
    cta48: "48 तासांत माती चाचणी मिळवा",
    live: "लाइव्ह", autoRefresh: "दर 30 सेकंदांनी अपडेट",
    kpiClients: "ग्राहक", kpiSamples: "एकूण सॅम्पल", kpiPending: "प्रलंबित", kpiCompleted: "पूर्ण",
    quickActions: "जलद क्रिया", tapTile: "सुरू करण्यासाठी टाइल दाबा",
    moreTools: "अधिक साधने", smartFeatures: "स्मार्ट वैशिष्ट्ये", smartSub: "AgriPilot.ai वेगळे का आहे",
    recent: "अलीकडील सॅम्पल", viewAll: "सर्व पहा",
  },
};

const EVT = "agri-langchange";

export function getLang() {
  if (typeof window === "undefined") return "en";
  return localStorage.getItem("agri_lang") || "en";
}

export function setLang(code) {
  try {
    localStorage.setItem("agri_lang", code);
    window.dispatchEvent(new CustomEvent(EVT, { detail: code }));
  } catch {}
}

// Hook: current language + t() translator; re-renders when language changes.
export function useLang() {
  const [lang, setL] = useState("en");
  useEffect(() => {
    setL(getLang());
    const onChange = () => setL(getLang());
    window.addEventListener(EVT, onChange);
    window.addEventListener("storage", onChange);
    return () => { window.removeEventListener(EVT, onChange); window.removeEventListener("storage", onChange); };
  }, []);
  const t = (k) => (DICT[lang] && DICT[lang][k]) || DICT.en[k] || k;
  return { lang, setLang, t };
}
