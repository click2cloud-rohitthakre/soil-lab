"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SPEECH_LANG, speakText, stopSpeaking } from "@/lib/voice";
import RichText from "@/components/RichText";

const LANGS = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हि" },
  { code: "mr", label: "मर" },
];

const GREETING = {
  en: "Namaste! 🌱 I'm AgriBot. Ask me about soil testing, reports, disease/soil scan, crops — or reach our team below.",
  hi: "नमस्ते! 🌱 मैं AgriBot हूँ. मिट्टी जाँच, रिपोर्ट, disease/soil scan, फसल के बारे में पूछें — या नीचे टीम से संपर्क करें.",
  mr: "नमस्कार! 🌱 मी AgriBot. माती चाचणी, रिपोर्ट, disease/soil scan, पीक विचारा — किंवा खाली टीमशी संपर्क करा.",
};

// Quick navigation chips → jump straight to a feature.
const QUICK = [
  { label: "🧪 Soil test", href: "/samples" },
  { label: "🟤 Soil Scan", href: "/soil-scan" },
  { label: "🍃 Disease Scan", href: "/leaf" },
  { label: "🌾 Crops", href: "/crops" },
  { label: "🗺️ Map", href: "/map" },
];

const PHONE = "917263975000";
const EMAIL = "contact@agripilot.ai";

export default function AgriBot() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const recRef = useRef(null);
  const scrollRef = useRef(null);
  const wasVoice = useRef(false);

  // Seed greeting on first open / language change.
  useEffect(() => {
    if (open) setMsgs((m) => (m.length ? m : [{ role: "bot", text: GREETING[lang] }]));
  }, [open, lang]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [msgs, loading, open]);

  // Don't show the assistant on the login screen.
  if (pathname === "/login") return null;

  async function send(text) {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setLoading(true);
    try {
      const r = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "bot", message: q, lang }),
      });
      const d = await r.json();
      const answer = r.ok ? d.answer : "⚠ " + (d.error || "Something went wrong.");
      setMsgs((m) => [...m, { role: "bot", text: answer, escalate: !!d.escalate }]);
      if (voiceOn && wasVoice.current) speakText(answer, lang);
    } catch {
      setMsgs((m) => [...m, { role: "bot", text: "⚠ Network error. Please contact us below." }]);
    }
    wasVoice.current = false;
    setLoading(false);
  }

  function toggleMic() {
    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) { alert("Voice input is not supported in this browser. Please type your question."); return; }
    if (listening) { recRef.current?.stop(); return; }
    const rec = new SR();
    rec.lang = SPEECH_LANG[lang] || "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const t = e.results[0][0].transcript;
      setInput(t);
      wasVoice.current = true;
      send(t);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    stopSpeaking();
    rec.start();
  }

  function go(href) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      {/* Launcher button (bottom-left, clear of the scan FABs on the right) */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          title="AgriBot — help & contact"
          className="no-print fixed bottom-6 left-6 z-50 flex items-center gap-2 bg-leaf-700 hover:bg-leaf-800 text-white rounded-full shadow-xl pl-3 pr-4 py-3 font-semibold transition-transform hover:scale-105"
        >
          <span className="text-xl leading-none">🤖</span>
          <span className="hidden sm:inline">AgriBot</span>
        </button>
      )}

      {open && (
        <div className="no-print fixed inset-x-3 bottom-3 sm:inset-x-auto sm:left-6 sm:bottom-6 z-50 sm:w-[370px] max-w-[calc(100vw-24px)]">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden" style={{ height: "min(72vh, 560px)" }}>
            {/* Header */}
            <div className="px-4 py-3 text-white flex items-center justify-between" style={{ background: "linear-gradient(120deg,#0f2d1c,#2f7d40)" }}>
              <div className="flex items-center gap-2">
                <span className="text-lg">🤖</span>
                <div>
                  <div className="font-bold leading-tight">AgriBot</div>
                  <div className="text-[10px] text-leaf-100/80 leading-tight">AgriPilot.ai assistant</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex bg-white/15 rounded-lg p-0.5">
                  {LANGS.map((l) => (
                    <button key={l.code} onClick={() => setLang(l.code)}
                      className={`px-2 py-0.5 rounded-md text-xs font-semibold ${lang === l.code ? "bg-white text-leaf-700" : "text-white/90"}`}>
                      {l.label}
                    </button>
                  ))}
                </div>
                <button onClick={() => setVoiceOn((v) => !v)} title="Voice reply on/off"
                  className={`text-sm px-1.5 rounded ${voiceOn ? "opacity-100" : "opacity-40"}`}>🔊</button>
                <button onClick={() => { stopSpeaking(); setOpen(false); }} className="text-white/90 hover:text-white text-lg leading-none">✕</button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-gray-50">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                    m.role === "user" ? "bg-leaf-600 text-white rounded-br-sm" : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm"
                  }`}>
                    {m.role === "bot" ? <RichText text={m.text} /> : <span className="whitespace-pre-wrap">{m.text}</span>}
                    {m.role === "bot" && (
                      <button onClick={() => speakText(m.text, lang)} title="Listen"
                        className="ml-2 text-gray-400 hover:text-leaf-700 align-middle">🔊</button>
                    )}
                  </div>
                </div>
              ))}
              {loading && <div className="text-gray-400 text-sm px-1">AgriBot typing…</div>}

              {/* Quick links (shown once) */}
              {msgs.length <= 1 && !loading && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK.map((q) => (
                    <button key={q.href} onClick={() => go(q.href)}
                      className="text-xs bg-white border border-leaf-200 text-leaf-700 rounded-full px-2.5 py-1 hover:bg-leaf-50">
                      {q.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Contact bar (always available) */}
            <div className="flex items-stretch gap-1 px-2 py-1.5 bg-amber-50 border-t border-amber-100 text-[11px] font-semibold">
              <a href={`tel:+${PHONE}`} className="flex-1 text-center text-amber-800 hover:bg-amber-100 rounded py-1">📞 Call</a>
              <a href={`https://wa.me/${PHONE}`} target="_blank" rel="noreferrer" className="flex-1 text-center text-green-700 hover:bg-green-100 rounded py-1">💬 WhatsApp</a>
              <a href={`mailto:${EMAIL}`} className="flex-1 text-center text-blue-700 hover:bg-blue-100 rounded py-1">✉ Email</a>
            </div>

            {/* Input */}
            <div className="flex items-center gap-1.5 p-2 border-t border-gray-200 bg-white">
              <button onClick={toggleMic} title="Speak"
                className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${listening ? "bg-red-600 text-white animate-pulse" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                🎤
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder={listening ? "Listening…" : "Type or speak your question…"}
                className="flex-1 rounded-full border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-500"
              />
              <button onClick={() => send()} disabled={!input.trim() || loading}
                className="shrink-0 bg-leaf-600 hover:bg-leaf-700 text-white rounded-full w-9 h-9 flex items-center justify-center disabled:opacity-40">
                ➤
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
