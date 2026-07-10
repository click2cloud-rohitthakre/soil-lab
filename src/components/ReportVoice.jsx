"use client";

import { useMemo, useState } from "react";
import SpeakButton from "@/components/SpeakButton";
import { buildSpokenReport } from "@/lib/voice";

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
];

// A compact "listen to this report" control for report pages.
// Farmers (esp. low-literacy) can hear the soil summary in their language.
export default function ReportVoice({ sample }) {
  const [lang, setLang] = useState("hi");
  const result = sample?.result;
  const text = useMemo(
    () => (result ? buildSpokenReport(sample, result, lang) : ""),
    [sample, result, lang]
  );
  if (!result) return null;

  return (
    <div className="no-print mb-4 rounded-xl border border-leaf-200 bg-leaf-50/60 p-3 flex items-center gap-3 flex-wrap">
      <span className="text-sm font-semibold text-leaf-800">🎧 Listen to report:</span>
      <div className="flex gap-1 bg-white rounded-lg p-0.5 border border-leaf-100">
        {LANGS.map((l) => (
          <button
            key={l.code}
            onClick={() => setLang(l.code)}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              lang === l.code ? "bg-leaf-600 text-white" : "text-gray-600"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <SpeakButton text={text} lang={lang} label="Play" />
      <span className="text-xs text-gray-500">Listen to the report without reading.</span>
    </div>
  );
}
