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
    newtest_t: "New Soil Lab Test", newtest_s: "Register a sample & enter results",
    soilscan_s: "Photo → soil colour & type", pesticide_s: "Bottle label → full product info",
    disease_s: "Leaf photo → disease & cure", crops_t: "Crops & Fertilizer", crops_s: "Reference & dose guide",
    map_t: "Farm Map", map_s: "Samples + India soil groups", weather_t: "Weather Station", weather_s: "Live weather + your station",
    water_t: "Water Testing", water_s: "Live pH, EC, ORP, DO…", billing_t: "Billing", billing_s: "Invoices & revenue",
    insights_t: "Insights", insights_s: "Analytics & soil intelligence",
    mt_clients_s: "Farmers & organisations", mt_guide_s: "How to read a report", mt_settings_s: "Lab, AI keys & billing",
    sf1_t: "AI photo scans", sf1_d: "Soil, crop-disease & pesticide labels — instant answers from a photo.",
    sf2_t: "Voice, Hindi & Marathi", sf2_d: "Reports & AI answers you can read or listen to in your language.",
    sf3_t: "India soil map", sf3_d: "See regional soil groups & map every sample by location.",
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
    newtest_t: "नई मिट्टी जाँच", newtest_s: "सैंपल रजिस्टर करें व नतीजे भरें",
    soilscan_s: "फोटो → मिट्टी का रंग व प्रकार", pesticide_s: "बोतल लेबल → पूरी उत्पाद जानकारी",
    disease_s: "पत्ती फोटो → रोग व इलाज", crops_t: "फसल व खाद", crops_s: "संदर्भ व खुराक गाइड",
    map_t: "फार्म नक्शा", map_s: "सैंपल + भारत की मिट्टी", weather_t: "मौसम स्टेशन", weather_s: "लाइव मौसम + आपका स्टेशन",
    water_t: "जल जाँच", water_s: "लाइव pH, EC, ORP, DO…", billing_t: "बिलिंग", billing_s: "इनवॉइस व आय",
    insights_t: "इनसाइट्स", insights_s: "एनालिटिक्स व मिट्टी इंटेलिजेंस",
    mt_clients_s: "किसान व संस्थाएँ", mt_guide_s: "रिपोर्ट कैसे पढ़ें", mt_settings_s: "लैब, AI कीज़ व बिलिंग",
    sf1_t: "AI फोटो स्कैन", sf1_d: "मिट्टी, फसल-रोग व कीटनाशक लेबल — फोटो से तुरंत जवाब।",
    sf2_t: "आवाज़, हिंदी व मराठी", sf2_d: "रिपोर्ट व AI जवाब अपनी भाषा में पढ़ें या सुनें।",
    sf3_t: "भारत मिट्टी नक्शा", sf3_d: "क्षेत्रीय मिट्टी समूह देखें व हर सैंपल को जगह अनुसार मैप करें।",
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
    newtest_t: "नवीन माती चाचणी", newtest_s: "सॅम्पल नोंदवा व निकाल भरा",
    soilscan_s: "फोटो → मातीचा रंग व प्रकार", pesticide_s: "बाटली लेबल → संपूर्ण उत्पादन माहिती",
    disease_s: "पान फोटो → रोग व उपचार", crops_t: "पिके व खत", crops_s: "संदर्भ व मात्रा मार्गदर्शक",
    map_t: "फार्म नकाशा", map_s: "सॅम्पल + भारतातील माती", weather_t: "हवामान स्टेशन", weather_s: "लाइव्ह हवामान + तुमचे स्टेशन",
    water_t: "पाणी चाचणी", water_s: "लाइव्ह pH, EC, ORP, DO…", billing_t: "बिलिंग", billing_s: "इनव्हॉइस व महसूल",
    insights_t: "इनसाइट्स", insights_s: "अ‍ॅनालिटिक्स व माती इंटेलिजन्स",
    mt_clients_s: "शेतकरी व संस्था", mt_guide_s: "अहवाल कसा वाचावा", mt_settings_s: "लॅब, AI की व बिलिंग",
    sf1_t: "AI फोटो स्कॅन", sf1_d: "माती, पीक-रोग व कीटकनाशक लेबल — फोटोवरून त्वरित उत्तरे.",
    sf2_t: "आवाज, हिंदी व मराठी", sf2_d: "अहवाल व AI उत्तरे तुमच्या भाषेत वाचा किंवा ऐका.",
    sf3_t: "भारत माती नकाशा", sf3_d: "प्रादेशिक माती गट पहा व प्रत्येक सॅम्पल स्थानानुसार मॅप करा.",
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
