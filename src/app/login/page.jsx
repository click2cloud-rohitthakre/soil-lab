"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Partners, { Click2CloudLogo, MicrosoftLogo } from "@/components/Partners";

const FEATURES = [
  { icon: "🌱", text: "Soil Health Score for every sample" },
  { icon: "🎯", text: "Crop-specific fertilizer advice" },
  { icon: "📄", text: "Instant printable & shareable reports" },
  { icon: "📊", text: "Live analytics dashboard" },
];

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isSignup = mode === "signup";

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const url = isSignup ? "/api/signup" : "/api/login";
    const body = isSignup ? { name, username, password } : { username, password };
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setLoading(false);
    if (r.ok) {
      router.push(params.get("next") || "/");
      router.refresh();
    } else {
      setError((await r.json()).error || "Something went wrong");
    }
  }

  function switchMode(m) {
    setMode(m);
    setError("");
    setPassword("");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-auto"
      style={{ background: "radial-gradient(circle at 50% 32%, #3b6248 0%, #2c4a38 45%, #1b3022 100%)" }}
    >
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "url('/app-icon.svg')", backgroundRepeat: "repeat", backgroundSize: "128px 128px", opacity: 0.045 }}
      />

      <div className="relative w-full max-w-md md:max-w-4xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-black/10">
        {/* Left brand panel (desktop) */}
        <div
          className="hidden md:flex flex-col justify-between p-8 text-white relative overflow-hidden"
          style={{ background: "linear-gradient(160deg,#22392b 0%,#2c4a38 45%,#3b6248 100%)" }}
        >
          <div
            aria-hidden
            className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full"
            style={{ background: "radial-gradient(circle,#ffffff22,transparent 70%)" }}
          />
          <div className="relative">
            <span className="bg-white rounded-lg px-3 py-1.5 inline-flex items-center shadow-sm">
              <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-6 w-auto" />
            </span>
            <h2 className="text-2xl font-extrabold mt-6 leading-tight">AI-Based Soil Testing Lab</h2>
            <p className="text-white/75 text-sm mt-2">
              Accelerating the transition to modern, more resilient agriculture.
            </p>
            <ul className="mt-6 space-y-2.5">
              {FEATURES.map((f) => (
                <li key={f.text} className="flex items-center gap-2.5 text-sm text-white/90">
                  <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">{f.icon}</span>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>
          <Partners className="relative mt-8" />
        </div>

        {/* Right form panel */}
        <div className="bg-white p-7 md:p-9 flex flex-col justify-center">
          <div className="flex flex-col items-center md:items-start mb-6">
            <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-8 mb-3 md:hidden" />
            <h1 className="text-xl font-bold text-gray-800">{isSignup ? "Create your account" : "Welcome back"}</h1>
            <p className="text-gray-500 text-sm">{isSignup ? "Set up your lab login" : "Sign in to your Soil Testing Lab"}</p>
          </div>

          <div className="grid grid-cols-2 gap-1 bg-gray-100 rounded-lg p-1 mb-5 text-sm font-medium">
            <button type="button" onClick={() => switchMode("signin")} className={`py-1.5 rounded-md transition-colors ${!isSignup ? "bg-white shadow text-leaf-700" : "text-gray-500"}`}>Sign in</button>
            <button type="button" onClick={() => switchMode("signup")} className={`py-1.5 rounded-md transition-colors ${isSignup ? "bg-white shadow text-leaf-700" : "text-gray-500"}`}>Sign up</button>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {isSignup && (
              <Labeled label="Full name" icon="👤">
                <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="e.g. Dr. S. Kulkarni" />
              </Labeled>
            )}
            <Labeled label="Username" icon="👤">
              <input value={username} onChange={(e) => setUsername(e.target.value)} autoFocus className={inputCls} placeholder={isSignup ? "choose a username" : "admin"} />
            </Labeled>
            <Labeled label="Password" icon="🔒">
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="••••••••" />
            </Labeled>
            {error && <p className="text-red-600 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            <button type="submit" disabled={loading} className="w-full bg-leaf-600 hover:bg-leaf-700 text-white py-2.5 rounded-lg font-semibold text-sm transition-colors disabled:opacity-60 shadow-sm">
              {loading ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="text-center md:text-left text-gray-400 text-xs mt-4">
            {isSignup ? (
              <>Already have an account? <button onClick={() => switchMode("signin")} className="text-leaf-700 font-medium">Sign in</button></>
            ) : (
              <>New here? <button onClick={() => switchMode("signup")} className="text-leaf-700 font-medium">Create an account</button></>
            )}
          </p>

          {/* Mobile-only supported-by with logos (left panel is hidden on phones) */}
          <div className="md:hidden mt-6 pt-5 border-t border-gray-100">
            <p className="text-center text-[10px] tracking-[0.2em] text-gray-400 font-semibold mb-2">SUPPORTED BY</p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Click2CloudLogo />
              <span className="w-px h-5 bg-gray-200" />
              <MicrosoftLogo />
            </div>
            <p className="text-center text-gray-400 text-[11px] mt-2">In collaboration with Microsoft Research</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-500";

function Labeled({ label, icon, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm opacity-60">{icon}</span>
        {children}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginInner />
    </Suspense>
  );
}
