"use client";

// Lightweight, dependency-free renderer for the markdown that Gemini/Claude
// return (### headings, **bold**, * bullets, 1. numbered). Renders clean,
// colourful section cards — no raw # or * shown to the user.

// Pick an emoji for a section heading by keyword.
function headingIcon(title) {
  const t = title.toLowerCase();
  if (/(type|product)/.test(t)) return "🏷️";
  if (/(active|ingredient|content|composition)/.test(t)) return "🧪";
  if (/(mode|action|how)/.test(t)) return "⚙️";
  if (/(effective|pest|target|control|against|disease|weed)/.test(t)) return "🐛";
  if (/(crop|use on|recommended)/.test(t)) return "🌾";
  if (/(benefit|advantage)/.test(t)) return "✅";
  if (/(dose|application|spray|how to use|rate)/.test(t)) return "💧";
  if (/(wait|phi|harvest|interval)/.test(t)) return "⏳";
  if (/(precaution|safety|caution|warning)/.test(t)) return "⚠️";
  if (/(storage|store)/.test(t)) return "📦";
  if (/(what you see|observ|symptom)/.test(t)) return "👁️";
  if (/(problem|diagnos|likely)/.test(t)) return "🔎";
  if (/(treatment|solution|cure|remedy|manage)/.test(t)) return "💊";
  if (/(prevent|tip)/.test(t)) return "🛡️";
  if (/(colour|color|texture|soil)/.test(t)) return "🟤";
  return "🌱";
}

// Render inline **bold** inside a line.
function inline(text, keyBase) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((p, i) => {
    if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={`${keyBase}-${i}`} className="font-semibold text-gray-900">{p.slice(2, -2)}</strong>;
    if (/^\*[^*]+\*$/.test(p)) return <em key={`${keyBase}-${i}`}>{p.slice(1, -1)}</em>;
    return <span key={`${keyBase}-${i}`}>{p}</span>;
  });
}

function parseBlocks(md) {
  const lines = String(md || "").split(/\r?\n/);
  const blocks = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { blocks.push({ type: "gap" }); continue; }
    let m;
    if ((m = line.match(/^#{1,6}\s+(.*)$/))) blocks.push({ type: "h", text: m[1].replace(/[:*#]+\s*$/, "").replace(/\*\*/g, "").trim() });
    else if ((m = line.match(/^[-*•]\s+(.*)$/))) blocks.push({ type: "li", text: m[1] });
    else if ((m = line.match(/^\d+[.)]\s+(.*)$/))) blocks.push({ type: "li", text: m[1] });
    else blocks.push({ type: "p", text: line });
  }
  return blocks;
}

// Group into sections (each starts at a heading).
function toSections(blocks) {
  const sections = [];
  let cur = { title: null, blocks: [] };
  for (const b of blocks) {
    if (b.type === "h") { if (cur.title || cur.blocks.length) sections.push(cur); cur = { title: b.text, blocks: [] }; }
    else cur.blocks.push(b);
  }
  if (cur.title || cur.blocks.length) sections.push(cur);
  return sections;
}

function Body({ blocks }) {
  const out = [];
  let list = [];
  const flush = (key) => {
    if (list.length) {
      out.push(
        <ul key={`ul-${key}`} className="space-y-1 my-1">
          {list.map((t, i) => (
            <li key={i} className="flex gap-2 text-sm text-gray-700">
              <span className="text-leaf-500 mt-0.5 shrink-0">•</span>
              <span>{inline(t, `li-${key}-${i}`)}</span>
            </li>
          ))}
        </ul>
      );
      list = [];
    }
  };
  blocks.forEach((b, i) => {
    if (b.type === "li") list.push(b.text);
    else if (b.type === "p") { flush(i); out.push(<p key={`p-${i}`} className="text-sm text-gray-700 my-1 leading-relaxed">{inline(b.text, `p-${i}`)}</p>); }
    else flush(i);
  });
  flush("end");
  return <>{out}</>;
}

export default function RichText({ text }) {
  const sections = toSections(parseBlocks(text));
  // No headings at all → render as a simple styled block.
  if (sections.length === 1 && !sections[0].title) {
    return <div className="space-y-1"><Body blocks={sections[0].blocks} /></div>;
  }
  return (
    <div className="space-y-3">
      {sections.map((s, i) => (
        <div key={i} className="rounded-lg border border-gray-100 overflow-hidden">
          {s.title && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-teal-50 to-leaf-50 border-b border-gray-100">
              <span>{headingIcon(s.title)}</span>
              <span className="font-bold text-teal-800 text-sm">{s.title}</span>
            </div>
          )}
          <div className="px-3 py-2">
            <Body blocks={s.blocks} />
          </div>
        </div>
      ))}
    </div>
  );
}

// Plain text (strip markdown) for read-aloud.
export function stripMarkdown(md) {
  return String(md || "").replace(/[#*`]+/g, "").replace(/\n{2,}/g, "\n").trim();
}
