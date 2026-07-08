// Flexible parser for soil-machine readings (CSV / pasted text).
// Recognises many layouts: "pH,6.5" per line, "pH: 6.5", or a header row + value row.
// Maps common labels/aliases to our result fields.

const ALIASES = {
  ph: "ph",
  ec: "ec", "electrical conductivity": "ec", conductivity: "ec", salinity: "ec",
  oc: "oc", "organic carbon": "oc", "org carbon": "oc", "organic c": "oc", organicmatter: "oc",
  n: "nitrogen", nitrogen: "nitrogen", "available nitrogen": "nitrogen", "avail n": "nitrogen",
  p: "phosphorus", phosphorus: "phosphorus", phosphorous: "phosphorus", "available phosphorus": "phosphorus",
  k: "potassium", potassium: "potassium", potash: "potassium", "available potassium": "potassium",
  s: "sulphur", sulphur: "sulphur", sulfur: "sulphur",
  zn: "zinc", zinc: "zinc",
  fe: "iron", iron: "iron",
  mn: "manganese", manganese: "manganese",
  cu: "copper", copper: "copper",
  b: "boron", boron: "boron",
};

function normLabel(s) {
  return String(s).toLowerCase().replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
}

function matchKey(label) {
  const n = normLabel(label);
  if (!n) return null;
  if (ALIASES[n]) return ALIASES[n];
  // try first word (e.g. "nitrogen (n) kg/ha" -> "nitrogen")
  const first = n.split(" ")[0];
  if (ALIASES[first]) return ALIASES[first];
  // contains match
  for (const alias in ALIASES) {
    if (alias.length > 2 && n.includes(alias)) return ALIASES[alias];
  }
  return null;
}

function firstNumber(s) {
  const m = String(s).match(/-?\d+(?:\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

function splitCells(line) {
  return line.split(/[,;\t|]/).map((c) => c.trim()).filter((c) => c !== "");
}

// Returns { fields: {key: value, ...}, matched: n }
export function parseReadings(text) {
  const out = {};
  if (!text) return { fields: out, matched: 0 };
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // Strategy A: header row + value row
  if (lines.length >= 2) {
    const h = splitCells(lines[0]);
    const v = splitCells(lines[1]);
    if (h.length >= 3 && h.length === v.length && v.some((x) => firstNumber(x) !== null)) {
      let hit = 0;
      h.forEach((head, i) => {
        const key = matchKey(head);
        const num = firstNumber(v[i]);
        if (key && num !== null && out[key] === undefined) { out[key] = num; hit++; }
      });
      if (hit >= 2) return { fields: out, matched: hit };
    }
  }

  // Strategy B: key/value per line
  for (const line of lines) {
    const cells = splitCells(line);
    if (cells.length >= 2) {
      const key = matchKey(cells[0]);
      const num = cells.slice(1).map(firstNumber).find((x) => x !== null && x !== undefined);
      if (key && num !== null && num !== undefined && out[key] === undefined) out[key] = num;
    } else {
      const m = line.match(/^(.+?)[\s:=]+(-?\d+(?:\.\d+)?)/);
      if (m) {
        const key = matchKey(m[1]);
        if (key && out[key] === undefined) out[key] = parseFloat(m[2]);
      }
    }
  }
  return { fields: out, matched: Object.keys(out).length };
}
