"use client";

import { useEffect, useState } from "react";

// Animated opening scene — Indian farming at sunrise → AgriPilot.ai reveal.
// Pure CSS/SVG (no external video). Shows once per browser session.
export default function IntroSplash() {
  const [phase, setPhase] = useState("check"); // check | show | done | gone

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("ap_intro_seen") === "1"; } catch {}
    if (seen) { setPhase("gone"); return; }
    try { sessionStorage.setItem("ap_intro_seen", "1"); } catch {}
    setPhase("show");
    const t1 = setTimeout(() => setPhase("done"), 5200);   // start fade
    const t2 = setTimeout(() => setPhase("gone"), 6000);    // unmount
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === "check" || phase === "gone") return null;

  const dismiss = () => setPhase("gone");

  // A field of swaying wheat stalks.
  const stalks = Array.from({ length: 22 });

  return (
    <div className={`ap-intro ${phase === "done" ? "ap-out" : ""}`} role="dialog" aria-label="AgriPilot.ai intro">
      <style>{`
        .ap-intro{position:fixed;inset:0;z-index:9999;overflow:hidden;
          background:linear-gradient(180deg,#0b1e3a 0%,#2a4a7a 30%,#e88a3c 62%,#f6c56b 78%,#dff0d0 100%);
          animation:apSky 5.2s ease forwards;transition:opacity .7s ease;}
        .ap-intro.ap-out{opacity:0;pointer-events:none;}
        @keyframes apSky{0%{filter:brightness(.6) saturate(.8)}45%{filter:brightness(1) saturate(1)}100%{filter:brightness(1.05)}}

        .ap-sun{position:absolute;left:50%;top:38%;width:120px;height:120px;margin-left:-60px;border-radius:50%;
          background:radial-gradient(circle,#fff7d6 0%,#ffd873 45%,#ff9e3d 100%);
          box-shadow:0 0 70px 30px rgba(255,190,90,.55);
          transform:translateY(160px) scale(.7);opacity:0;animation:apRise 3s cubic-bezier(.22,1,.36,1) .2s forwards;}
        @keyframes apRise{0%{transform:translateY(160px) scale(.7);opacity:0}100%{transform:translateY(0) scale(1);opacity:1}}

        .ap-layer{position:absolute;left:0;right:0;bottom:0;width:100%;opacity:0;animation:apFadeIn .9s ease forwards;}
        .ap-h1{bottom:0;animation-delay:.5s}
        .ap-h2{bottom:0;animation-delay:.8s}
        @keyframes apFadeIn{to{opacity:1}}

        .ap-field{position:absolute;left:0;right:0;bottom:0;height:26%;display:flex;align-items:flex-end;
          justify-content:space-around;padding:0 2%;z-index:3;}
        .ap-stalk{transform:scaleY(0);transform-origin:bottom;animation:apGrow .8s ease forwards, apSway 2.4s ease-in-out infinite;}
        @keyframes apGrow{to{transform:scaleY(1)}}
        @keyframes apSway{0%,100%{rotate:-4deg}50%{rotate:4deg}}

        .ap-tractor{position:absolute;bottom:20%;left:-18%;z-index:4;
          animation:apDrive 4.6s linear .8s forwards;}
        @keyframes apDrive{to{left:118%}}
        .ap-wheel{transform-origin:center;animation:apSpin 1s linear infinite;}
        @keyframes apSpin{to{transform:rotate(360deg)}}

        .ap-bird{position:absolute;color:#20304a;opacity:.8;animation:apFly linear forwards;}
        @keyframes apFly{0%{transform:translate(0,0)}100%{transform:translate(120px,-30px)}}
        .ap-bird svg{animation:apFlap .5s ease-in-out infinite;}
        @keyframes apFlap{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.55)}}

        .ap-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:6;}
        .ap-logo{background:#fff;border-radius:16px;padding:14px 22px;box-shadow:0 12px 40px rgba(0,0,0,.28);
          opacity:0;transform:translateY(14px) scale(.9);animation:apPop .8s cubic-bezier(.22,1,.36,1) 2.6s forwards;}
        .ap-logo img{height:44px;display:block}
        .ap-tag{margin-top:16px;color:#fff;font-weight:700;font-size:19px;letter-spacing:.02em;text-shadow:0 2px 8px rgba(0,0,0,.4);
          opacity:0;animation:apUp .7s ease 3.1s forwards;}
        .ap-sub{margin-top:6px;color:rgba(255,255,255,.9);font-size:12px;text-shadow:0 1px 4px rgba(0,0,0,.4);
          opacity:0;animation:apUp .7s ease 3.4s forwards;}
        @keyframes apPop{to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes apUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}

        .ap-bar{position:absolute;bottom:34px;left:50%;transform:translateX(-50%);width:180px;height:4px;border-radius:4px;
          background:rgba(255,255,255,.3);overflow:hidden;z-index:7;opacity:0;animation:apUp .5s ease 3s forwards;}
        .ap-bar i{display:block;height:100%;width:0;background:#fff;border-radius:4px;animation:apFill 2.2s ease 3s forwards;}
        @keyframes apFill{to{width:100%}}

        .ap-skip{position:absolute;top:18px;right:18px;z-index:8;color:#fff;font-size:12px;font-weight:600;
          background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:6px 14px;cursor:pointer;
          opacity:0;animation:apUp .5s ease 1s forwards;}
        .ap-skip:hover{background:rgba(0,0,0,.4)}
        @media print{.ap-intro{display:none}}
      `}</style>

      <div className="ap-sun" />

      {/* far hills */}
      <svg className="ap-layer ap-h1" viewBox="0 0 1440 320" preserveAspectRatio="none" style={{ height: "45%" }}>
        <path fill="#2f6b45" d="M0,220 C240,150 480,180 720,200 C960,220 1200,150 1440,190 L1440,320 L0,320 Z" />
      </svg>
      {/* near hills */}
      <svg className="ap-layer ap-h2" viewBox="0 0 1440 320" preserveAspectRatio="none" style={{ height: "34%" }}>
        <path fill="#1f5130" d="M0,250 C300,200 600,260 900,240 C1150,225 1300,270 1440,250 L1440,320 L0,320 Z" />
      </svg>

      {/* birds */}
      {[{ l: "18%", t: "26%", d: "3.4s", delay: ".6s" }, { l: "30%", t: "22%", d: "3.8s", delay: "1s" }, { l: "24%", t: "30%", d: "3.2s", delay: "1.3s" }].map((b, i) => (
        <span key={i} className="ap-bird" style={{ left: b.l, top: b.t, animationDuration: b.d, animationDelay: b.delay }}>
          <svg width="26" height="12" viewBox="0 0 26 12" fill="none"><path d="M1 10 C6 2 8 2 13 7 C18 2 20 2 25 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </span>
      ))}

      {/* tractor */}
      <div className="ap-tractor">
        <svg width="120" height="80" viewBox="0 0 120 80">
          <rect x="8" y="34" width="60" height="24" rx="4" fill="#e0362b" />
          <rect x="62" y="18" width="30" height="26" rx="3" fill="#c62828" />
          <rect x="66" y="22" width="20" height="14" rx="2" fill="#bfe3ff" />
          <rect x="88" y="40" width="20" height="16" rx="3" fill="#2f2f2f" />
          <g className="ap-wheel" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            <circle cx="98" cy="60" r="16" fill="#222" /><circle cx="98" cy="60" r="6" fill="#888" />
          </g>
          <g className="ap-wheel" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            <circle cx="30" cy="62" r="12" fill="#222" /><circle cx="30" cy="62" r="4" fill="#888" />
          </g>
        </svg>
      </div>

      {/* swaying crop field */}
      <div className="ap-field">
        {stalks.map((_, i) => {
          const h = 40 + ((i * 37) % 45);
          return (
            <svg key={i} className="ap-stalk" width="14" height={h}
              style={{ animationDelay: `${1 + (i % 8) * 0.09}s, ${1 + (i % 5) * 0.2}s` }}
              viewBox={`0 0 14 ${h}`}>
              <line x1="7" y1={h} x2="7" y2="8" stroke="#3d8a3d" strokeWidth="2.5" />
              <ellipse cx="7" cy="6" rx="4" ry="7" fill="#e2b93b" />
              <line x1="7" y1={h * 0.55} x2="1" y2={h * 0.42} stroke="#4aa04a" strokeWidth="2" />
              <line x1="7" y1={h * 0.65} x2="13" y2={h * 0.5} stroke="#4aa04a" strokeWidth="2" />
            </svg>
          );
        })}
      </div>

      {/* logo + text */}
      <div className="ap-center">
        <div className="ap-logo"><img src="/agripilot-logo.svg" alt="AgriPilot.ai" /></div>
        <div className="ap-tag">AI-Based Soil Testing Lab</div>
        <div className="ap-sub">with the support of Click2Cloud &amp; Microsoft Research</div>
      </div>

      <div className="ap-bar"><i /></div>
      <button className="ap-skip" onClick={dismiss}>Skip ✕</button>
    </div>
  );
}
