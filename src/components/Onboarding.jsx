"use client";

import { useEffect, useState } from "react";
import { LANGS, setLang, getLang } from "@/lib/i18n";

const T = {
  en: { setup: "Welcome — let's set up", chooseLang: "Choose your language", perms: "Allow permissions (optional but recommended)",
    locationT: "Location", locationD: "For local weather & mapping your fields",
    cameraT: "Camera", cameraD: "To scan soil, crops & product labels",
    micT: "Microphone", micD: "To talk to the AI assistant by voice",
    allow: "Allow", granted: "Granted ✓", skipped: "Skipped", start: "Get started", skip: "Skip for now" },
  hi: { setup: "स्वागत है — चलिए सेट करें", chooseLang: "अपनी भाषा चुनें", perms: "अनुमतियाँ दें (वैकल्पिक, पर बेहतर)",
    locationT: "लोकेशन", locationD: "स्थानीय मौसम व खेत मैपिंग के लिए",
    cameraT: "कैमरा", cameraD: "मिट्टी, फसल व लेबल स्कैन करने के लिए",
    micT: "माइक्रोफोन", micD: "AI सहायक से आवाज़ में बात करने के लिए",
    allow: "अनुमति दें", granted: "मिल गई ✓", skipped: "छोड़ा", start: "शुरू करें", skip: "अभी छोड़ें" },
  mr: { setup: "स्वागत आहे — चला सेट करू", chooseLang: "तुमची भाषा निवडा", perms: "परवानग्या द्या (ऐच्छिक, पण उत्तम)",
    locationT: "स्थान", locationD: "स्थानिक हवामान व शेत मॅपिंगसाठी",
    cameraT: "कॅमेरा", cameraD: "माती, पीक व लेबल स्कॅनसाठी",
    micT: "मायक्रोफोन", micD: "AI सहाय्यकाशी आवाजात बोलण्यासाठी",
    allow: "परवानगी द्या", granted: "मिळाली ✓", skipped: "वगळले", start: "सुरू करा", skip: "आता वगळा" },
};

export default function Onboarding() {
  const [show, setShow] = useState(false);
  const [lang, setLangState] = useState("en");
  const [perm, setPerm] = useState({ location: "idle", camera: "idle", mic: "idle" });

  useEffect(() => {
    let done = false;
    try { done = localStorage.getItem("agri_setup_done") === "1"; } catch {}
    if (!done) { setShow(true); setLangState(getLang()); }
  }, []);

  if (!show) return null;
  const t = T[lang] || T.en;

  const pick = (c) => { setLangState(c); setLang(c); };

  function reqLocation() {
    setPerm((p) => ({ ...p, location: "wait" }));
    if (!navigator.geolocation) { setPerm((p) => ({ ...p, location: "denied" })); return; }
    navigator.geolocation.getCurrentPosition(
      () => setPerm((p) => ({ ...p, location: "granted" })),
      () => setPerm((p) => ({ ...p, location: "denied" })),
      { timeout: 8000 }
    );
  }
  async function reqMedia(kind) {
    setPerm((p) => ({ ...p, [kind]: "wait" }));
    try {
      const constraints = kind === "camera" ? { video: true } : { audio: true };
      const s = await navigator.mediaDevices.getUserMedia(constraints);
      s.getTracks().forEach((tr) => tr.stop());
      setPerm((p) => ({ ...p, [kind]: "granted" }));
    } catch { setPerm((p) => ({ ...p, [kind]: "denied" })); }
  }
  function finish() {
    try { localStorage.setItem("agri_setup_done", "1"); } catch {}
    setShow(false);
  }

  const Row = ({ id, icon, title, desc, onAllow }) => {
    const st = perm[id];
    return (
      <div className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
        <span className="text-2xl w-8 text-center">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-800 text-sm">{title}</div>
          <div className="text-xs text-gray-500">{desc}</div>
        </div>
        {st === "granted" ? (
          <span className="text-xs font-semibold text-green-700 bg-green-50 px-2.5 py-1 rounded-full">{t.granted}</span>
        ) : st === "denied" ? (
          <button onClick={onAllow} className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">{t.skipped} · {t.allow}</button>
        ) : (
          <button onClick={onAllow} disabled={st === "wait"} className="text-xs font-semibold text-white bg-leaf-600 hover:bg-leaf-700 px-3 py-1.5 rounded-lg disabled:opacity-50">
            {st === "wait" ? "…" : t.allow}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
      style={{ background: "linear-gradient(120deg,#0b1e14,#22392b,#0e7490)" }}>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="px-6 pt-6 pb-4 text-center">
          <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-9 mx-auto" />
          <h1 className="text-lg font-bold text-gray-800 mt-3">{t.setup}</h1>
        </div>

        {/* Language */}
        <div className="px-6">
          <div className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-2">{t.chooseLang}</div>
          <div className="grid grid-cols-3 gap-2">
            {LANGS.map((l) => (
              <button key={l.code} onClick={() => pick(l.code)}
                className={`py-2.5 rounded-xl text-sm font-semibold border-2 transition-colors ${lang === l.code ? "border-leaf-600 bg-leaf-50 text-leaf-700" : "border-gray-200 text-gray-600 hover:border-leaf-300"}`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Permissions */}
        <div className="px-6 mt-5">
          <div className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-1">{t.perms}</div>
          <Row id="location" icon="📍" title={t.locationT} desc={t.locationD} onAllow={reqLocation} />
          <Row id="camera" icon="📷" title={t.cameraT} desc={t.cameraD} onAllow={() => reqMedia("camera")} />
          <Row id="mic" icon="🎤" title={t.micT} desc={t.micD} onAllow={() => reqMedia("mic")} />
        </div>

        <div className="p-6 pt-5 flex items-center gap-3">
          <button onClick={finish} className="flex-1 bg-leaf-600 hover:bg-leaf-700 text-white font-bold py-3 rounded-xl shadow">
            {t.start} →
          </button>
          <button onClick={finish} className="text-sm text-gray-500 hover:text-gray-700">{t.skip}</button>
        </div>
      </div>
    </div>
  );
}
