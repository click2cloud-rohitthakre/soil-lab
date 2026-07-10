"use client";

import { useEffect, useState } from "react";

// Map a pest/disease name to a Wikipedia article (ordered: specific first).
const WIKI = [
  ["bollworm", "Helicoverpa armigera"],
  ["spodoptera", "Spodoptera"],
  ["diamondback", "Diamondback moth"],
  ["armyworm", "Fall armyworm"],
  ["mealybug", "Mealybug"],
  ["leaf miner", "Leaf miner"],
  ["cutworm", "Cutworm"],
  ["stem borer", "Stem borer"],
  ["borer", "Helicoverpa armigera"],
  ["caterpillar", "Caterpillar"],
  ["aphid", "Aphid"],
  ["jassid", "Leafhopper"],
  ["leafhopper", "Leafhopper"],
  ["planthopper", "Brown planthopper"],
  ["bph", "Brown planthopper"],
  ["hopper", "Leafhopper"],
  ["whitefly", "Whitefly"],
  ["whiteflies", "Whitefly"],
  ["thrips", "Thrips"],
  ["termite", "Termite"],
  ["grub", "Phyllophaga"],
  ["mite", "Spider mite"],
  ["powdery mildew", "Powdery mildew"],
  ["downy mildew", "Downy mildew"],
  ["blight", "Phytophthora infestans"],
  ["leaf spot", "Leaf spot"],
  ["anthracnose", "Anthracnose"],
  ["wilt", "Fusarium wilt"],
  ["blast", "Rice blast"],
  ["bacterial", "Bacterial wilt"],
  ["bathua", "Chenopodium album"],
  ["motha", "Cyperus rotundus"],
  ["broadleaf", "Weed"],
  ["perennial weed", "Weed"],
  ["grass", "Weed"],
  ["weed", "Weed"],
];

const cache = {};

function resolveTitle(name) {
  const n = String(name || "").toLowerCase();
  for (const [k, title] of WIKI) if (n.includes(k)) return title;
  return null;
}

// Small photo for a pest (Wikipedia thumbnail); falls back to the emoji.
export default function PestThumb({ name, emoji }) {
  const [src, setSrc] = useState(cache[name] ?? undefined);

  useEffect(() => {
    if (src !== undefined) return;
    const title = resolveTitle(name);
    if (!title) { cache[name] = null; setSrc(null); return; }
    let done = false;
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
      .then((r) => r.json())
      .then((d) => {
        const url = d?.thumbnail?.source || null;
        cache[name] = url;
        if (!done) setSrc(url);
      })
      .catch(() => { if (!done) setSrc(null); });
    return () => { done = true; };
  }, [name, src]);

  return (
    <div className="flex flex-col items-center w-16 shrink-0" title={name}>
      <div className="w-16 h-16 rounded-lg overflow-hidden bg-red-50 flex items-center justify-center border border-red-100">
        {src ? (
          <img src={src} alt={name} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <span className="text-2xl">{emoji || "🐛"}</span>
        )}
      </div>
      <span className="text-[10px] text-gray-600 text-center leading-tight mt-1">{name}</span>
    </div>
  );
}
