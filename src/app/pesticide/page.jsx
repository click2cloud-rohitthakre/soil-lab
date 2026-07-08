"use client";

import { useState } from "react";
import SpeakButton from "@/components/SpeakButton";

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
];

// Downscale image → JPEG data URL (small upload). Label text stays readable at 1280px.
function downscale(file, max = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > max || height > max) {
          const s = max / Math.max(width, height);
          width = Math.round(width * s);
          height = Math.round(height * s);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function PesticideScanPage() {
  const [lang, setLang] = useState("en");
  const [image, setImage] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnswer("");
    try { setImage(await downscale(file)); } catch { setImage(""); }
  }

  async function analyze() {
    if (!image) return;
    setLoading(true);
    setAnswer("");
    setOffline(false);
    try {
      const r = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "pesticide", image, lang }),
      });
      const d = await r.json();
      if (!r.ok) setAnswer("⚠ " + (d.error || "Something went wrong."));
      else { setAnswer(d.answer); setOffline(!!d.fallback); }
    } catch {
      setAnswer("⚠ Network error.");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="rounded-2xl p-6 text-white shadow-lg" style={{ background: "linear-gradient(120deg,#134e4a,#0e7490)" }}>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">🧴 Pesticide Scan</h1>
        <p className="text-white/85 text-sm mt-1">
          Bottle/label ki photo bhejo — product, dose, application, waiting period aur safety AI turant bataye. 🌿
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => setLang(l.code)}
              className={`px-3 py-1 rounded-md text-sm font-semibold ${lang === l.code ? "bg-white shadow text-teal-700" : "text-gray-500"}`}>
              {l.label}
            </button>
          ))}
        </div>

        <label className="block border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-teal-500 hover:bg-teal-50/40 transition-colors">
          {image ? (
            <img src={image} alt="product label" className="max-h-72 mx-auto rounded-lg" />
          ) : (
            <div className="text-gray-500">
              <div className="text-4xl mb-2">📷</div>
              <div className="font-medium">Tap to take / upload the bottle label photo</div>
              <div className="text-xs mt-1">Front label with the name & instructions, in good light</div>
            </div>
          )}
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
        </label>

        <button onClick={analyze} disabled={!image || loading}
          className="w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50">
          {loading ? "Reading label…" : "🔍 Read product"}
        </button>

        {answer && (
          <div className="rounded-lg bg-gray-50 border border-gray-100 p-4 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
            <div className="flex justify-end mb-2">
              <SpeakButton text={answer} lang={lang} label="Suno" />
            </div>
            {answer}
            {offline && (
              <p className="text-xs text-amber-600 mt-2">
                ℹ Offline safe-use guide. Add an AI key in Settings → AI to read the actual label from the photo.
              </p>
            )}
          </div>
        )}

        <div className="rounded-lg bg-red-50 border border-red-100 p-3 text-xs text-red-700">
          ⚠ <b>Safety first:</b> The printed label is the final authority — always follow its dose & instructions.
          Wear gloves/mask, don't spray against the wind, keep away from children, and respect the pre-harvest
          waiting period. AI guidance only. Doubt ho to <b>AgriPilot.ai Agronomy team</b> — contact@agripilot.ai · +91 7263975000.
        </div>
      </div>
    </div>
  );
}
