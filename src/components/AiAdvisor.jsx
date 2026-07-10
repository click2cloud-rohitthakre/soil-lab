"use client";

import { useState } from "react";
import SpeakButton from "@/components/SpeakButton";

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
];

// AI panel for a sample: crop recommendation + free-form Q&A (Hindi/Marathi/English).
export default function AiAdvisor({ sampleId }) {
  const [lang, setLang] = useState("en");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState("");
  const [offline, setOffline] = useState(false);

  async function ask(mode, q) {
    setLoading(mode);
    setAnswer("");
    setOffline(false);
    try {
      const r = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, sampleId, lang, question: q }),
      });
      const d = await r.json();
      if (!r.ok) setAnswer("⚠ " + (d.error || "Something went wrong."));
      else { setAnswer(d.answer); setOffline(!!d.fallback); }
    } catch {
      setAnswer("⚠ Network error.");
    }
    setLoading("");
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-3 text-white flex items-center justify-between flex-wrap gap-2"
        style={{ background: "linear-gradient(120deg,#0f2d1c,#1e4fa3)" }}>
        <h2 className="font-bold flex items-center gap-2">🤖 AI Soil Advisor</h2>
        <div className="flex gap-1 bg-white/15 rounded-lg p-0.5">
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => setLang(l.code)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold ${lang === l.code ? "bg-white text-leaf-700" : "text-white/90"}`}>
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => ask("crops", "")}
            disabled={!!loading}
            className="bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-50"
          >
            🌾 {loading === "crops" ? "Thinking…" : "Suggest best crops"}
          </button>
          <button
            onClick={() => ask("advisor", "Explain my soil report in simple words and tell me what to do.")}
            disabled={!!loading}
            className="border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50"
          >
            📋 {loading === "advisor" ? "Thinking…" : "Explain my report"}
          </button>
        </div>

        <div className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && question.trim() && ask("advisor", question)}
            placeholder="Ask anything about this soil / crop…"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-500"
          />
          <button
            onClick={() => question.trim() && ask("advisor", question)}
            disabled={!!loading || !question.trim()}
            className="bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-50"
          >
            Ask
          </button>
        </div>

        {answer && (
          <div className="rounded-lg bg-gray-50 border border-gray-100 p-4 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
            <div className="flex justify-end mb-2">
              <SpeakButton text={answer} lang={lang} label="Listen" />
            </div>
            {answer}
            {offline && (
              <p className="text-xs text-amber-600 mt-2">
                ℹ Offline mode (rule-based). Add an AI key in Settings → AI for full answers in your language.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
