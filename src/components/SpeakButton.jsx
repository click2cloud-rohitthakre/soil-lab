"use client";

import { useEffect, useRef, useState } from "react";
import { SPEECH_LANG } from "@/lib/voice";

// A small "read aloud" button using the browser's built-in Speech Synthesis.
// Free, offline, no API key. Speaks `text` in the given app language (en/hi/mr).
export default function SpeakButton({ text, lang = "en", className = "", label }) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);
  const uRef = useRef(null);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    // Some browsers load voices asynchronously; nudge them to populate.
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      try { window.speechSynthesis?.cancel(); } catch {}
    };
  }, []);

  function pickVoice(code) {
    const voices = window.speechSynthesis.getVoices() || [];
    const base = code.split("-")[0];
    return (
      voices.find((v) => v.lang?.toLowerCase() === code.toLowerCase()) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith(base)) ||
      null
    );
  }

  function stop() {
    try { window.speechSynthesis.cancel(); } catch {}
    setSpeaking(false);
  }

  function speak() {
    if (!text || !supported) return;
    if (speaking) { stop(); return; }
    const synth = window.speechSynthesis;
    synth.cancel();
    const code = SPEECH_LANG[lang] || "en-IN";
    const u = new SpeechSynthesisUtterance(text);
    u.lang = code;
    const v = pickVoice(code);
    if (v) u.voice = v;
    u.rate = 0.95;
    u.pitch = 1;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    uRef.current = u;
    setSpeaking(true);
    synth.speak(u);
  }

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={speak}
      title="Read aloud / सुनें"
      className={`no-print inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold px-3 py-1.5 transition-colors ${
        speaking ? "bg-red-600 hover:bg-red-700 text-white" : "bg-leaf-600 hover:bg-leaf-700 text-white"
      } ${className}`}
    >
      {speaking ? (
        <>
          <span className="text-base leading-none">⏹</span> {label || "Stop"}
        </>
      ) : (
        <>
          <span className="text-base leading-none">🔊</span> {label || "Listen"}
        </>
      )}
    </button>
  );
}
