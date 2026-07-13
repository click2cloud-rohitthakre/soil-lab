"use client";

import { useEffect, useState } from "react";
import { Card, Button, Field, Input } from "@/components/ui";

// Simple password to protect the Settings section.
const SETTINGS_PASSWORD = "12345";

export default function SettingsPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState("");

  const [form, setForm] = useState({ lab_name: "", lab_address: "", lab_contact: "", report_signatory: "", device_api_key: "", test_price: "", gst_pct: "", invoice_prefix: "", business_gstin: "", weather_station_name: "", weather_station_key: "", water_station_name: "", water_station_key: "" });
  const [saved, setSaved] = useState("");
  const [origin, setOrigin] = useState("");
  const [aiConfigured, setAiConfigured] = useState(false);
  const [aiKeyInput, setAiKeyInput] = useState("");
  const [aiSaved, setAiSaved] = useState("");
  const [plantConfigured, setPlantConfigured] = useState(false);
  const [plantKeyInput, setPlantKeyInput] = useState("");
  const [plantSaved, setPlantSaved] = useState("");
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState("");
  const [geminiSaved, setGeminiSaved] = useState("");

  // Remember the unlock for this browser session so it isn't asked repeatedly.
  useEffect(() => {
    if (sessionStorage.getItem("settings_unlocked") === "1") setUnlocked(true);
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    fetch("/api/settings").then((r) => r.json()).then((d) => setForm({
      lab_name: d.lab_name || "",
      lab_address: d.lab_address || "",
      lab_contact: d.lab_contact || "",
      report_signatory: d.report_signatory || "Rohit Thakre",
      device_api_key: d.device_api_key || "",
      test_price: d.test_price || "500",
      gst_pct: d.gst_pct || "0",
      invoice_prefix: d.invoice_prefix || "INV",
      business_gstin: d.business_gstin || "",
      weather_station_name: d.weather_station_name || "",
      weather_station_key: d.weather_station_key || "",
      water_station_name: d.water_station_name || "",
      water_station_key: d.water_station_key || "",
    }));
    setAiConfigured(!!d.ai_configured);
    setPlantConfigured(!!d.plantid_configured);
    setGeminiConfigured(!!d.gemini_configured);
    setOrigin(window.location.origin);
  }, [unlocked]);

  async function savePlantKey() {
    setPlantSaved("");
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plantid_api_key: plantKeyInput.trim() }),
    });
    setPlantConfigured(!!plantKeyInput.trim());
    setPlantKeyInput("");
    setPlantSaved(plantKeyInput.trim() ? "Plant.id key saved ✓ — Leaf Scan now uses disease detection." : "Plant.id key removed.");
  }

  async function saveGeminiKey() {
    setGeminiSaved("");
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gemini_api_key: geminiKeyInput.trim() }),
    });
    setGeminiConfigured(!!geminiKeyInput.trim());
    setGeminiKeyInput("");
    setGeminiSaved(geminiKeyInput.trim() ? "Gemini key saved ✓ — photo scans now read any label/leaf/soil." : "Gemini key removed.");
  }

  async function saveAiKey() {
    setAiSaved("");
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ai_api_key: aiKeyInput.trim() }),
    });
    setAiConfigured(!!aiKeyInput.trim());
    setAiKeyInput("");
    setAiSaved(aiKeyInput.trim() ? "AI key saved ✓ — AI features are now live." : "AI key removed.");
  }

  function checkPassword(e) {
    e.preventDefault();
    if (pw === SETTINGS_PASSWORD) {
      sessionStorage.setItem("settings_unlocked", "1");
      setUnlocked(true);
      setPwError("");
    } else {
      setPwError("Incorrect password. Please try again.");
      setPw("");
    }
  }

  async function save(e) {
    e.preventDefault();
    setSaved("");
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaved("Saved ✓");
  }

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  // --- Locked view: ask for the password ---
  if (!unlocked) {
    return (
      <div className="max-w-sm mx-auto mt-10">
        <Card className="p-6">
          <div className="text-center mb-4">
            <div className="text-3xl">🔒</div>
            <h1 className="text-xl font-bold text-gray-800 mt-2">Settings are protected</h1>
            <p className="text-gray-500 text-sm mt-1">Enter the password to edit lab settings.</p>
          </div>
          <form onSubmit={checkPassword} className="space-y-3">
            <Field label="Password">
              <Input
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                autoFocus
                placeholder="Enter password"
              />
            </Field>
            <Button type="submit" className="w-full">Unlock</Button>
            {pwError && <p className="text-red-600 text-sm text-center">{pwError}</p>}
          </form>
        </Card>
      </div>
    );
  }

  // --- Unlocked view: the settings form ---
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Lab settings</h1>
        <Button
          variant="secondary"
          onClick={() => { sessionStorage.removeItem("settings_unlocked"); setUnlocked(false); setPw(""); }}
        >
          🔒 Lock
        </Button>
      </div>
      <p className="text-gray-500 text-sm">This information appears on the letterhead of printed reports.</p>
      <Card className="p-5">
        <form onSubmit={save} className="space-y-4">
          <Field label="Laboratory name"><Input value={form.lab_name} onChange={(e) => set("lab_name", e.target.value)} /></Field>
          <Field label="Address"><Input value={form.lab_address} onChange={(e) => set("lab_address", e.target.value)} /></Field>
          <Field label="Contact line"><Input value={form.lab_contact} onChange={(e) => set("lab_contact", e.target.value)} /></Field>
          <Field label="Report signatory (name on report signature)"><Input value={form.report_signatory} onChange={(e) => set("report_signatory", e.target.value)} placeholder="e.g. Rohit Thakre" /></Field>
          <Field label="Device API key (for machine auto-push)"><Input value={form.device_api_key} onChange={(e) => set("device_api_key", e.target.value)} /></Field>
          <div className="flex items-center gap-3">
            <Button type="submit">Save settings</Button>
            {saved && <span className="text-green-600 text-sm">{saved}</span>}
          </div>
        </form>
      </Card>

      {/* Device / machine integration guide */}
      <Card className="p-5">
        <h2 className="font-semibold text-gray-800 mb-2">🔌 Machine / Device integration</h2>
        <p className="text-gray-500 text-sm mb-3">
          Your soil testing machine's companion software can post readings to this URL —
          the report fills in automatically. (Set/change the API key above.)
        </p>
        <div className="text-sm space-y-2">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">POST endpoint</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs break-all">{origin}/api/device/ingest</code>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Header</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs break-all">x-api-key: {form.device_api_key || "<your key>"}</code>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">JSON body example</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs whitespace-pre-wrap break-all">{`{
  "sample_code": "SL-2026-0001",
  "ph": 6.8, "ec": 0.4, "oc": 0.6,
  "nitrogen": 280, "phosphorus": 18, "potassium": 240
}`}</code>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">
          For Bluetooth/USB direct-read, the machine's protocol (BLE UUID / serial format) is needed — it can be
          added once the companion app/vendor provides it.
        </p>
      </Card>

      {/* AI configuration */}
      <Card className="p-5">
        {/* Gemini — free vision (recommended) */}
        <div className="mb-5 rounded-xl border-2 border-leaf-200 bg-leaf-50/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <h2 className="font-semibold text-gray-800">🟢 Photo AI — Google Gemini (FREE)</h2>
            {geminiConfigured ? (
              <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Configured ✓</span>
            ) : (
              <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Not set</span>
            )}
          </div>
          <p className="text-gray-600 text-sm mb-3">
            This is <b>free</b> and lets Pesticide Scan, Soil Scan, Crop Disease Scan and AgriBot read <b>any photo</b>
            and give full details (like Google Lens). Steps:
          </p>
          <ol className="text-sm text-gray-600 list-decimal pl-5 space-y-1 mb-3">
            <li>Open <b>aistudio.google.com/app/apikey</b> (sign in with a Google account).</li>
            <li>Click “<b>Create API key</b>” → copy the key.</li>
            <li>Paste it below and Save.</li>
          </ol>
          <Field label="Google Gemini API key">
            <Input
              type="password"
              value={geminiKeyInput}
              onChange={(e) => setGeminiKeyInput(e.target.value)}
              placeholder={geminiConfigured ? "•••••••••• (already set — type to replace)" : "AIza..."}
            />
          </Field>
          <div className="flex items-center gap-3 mt-3">
            <Button type="button" onClick={saveGeminiKey}>Save Gemini key</Button>
            {geminiConfigured && (
              <Button type="button" variant="secondary" onClick={() => { setGeminiKeyInput(""); saveGeminiKey(); }}>Remove</Button>
            )}
            {geminiSaved && <span className="text-green-600 text-sm">{geminiSaved}</span>}
          </div>
          <p className="text-xs text-gray-400 mt-2">The free tier is plenty for one lab. The key is stored only on the server.</p>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-semibold text-gray-800">🤖 AI features (Claude — optional, paid)</h2>
          {aiConfigured ? (
            <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Configured ✓</span>
          ) : (
            <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Not set — using offline mode</span>
          )}
        </div>
        <p className="text-gray-500 text-sm mb-3">
          Add an Anthropic (Claude) API key for the AI Soil Advisor, Crop Recommendation and scans.
          The key is stored only on the server (never shown again).
        </p>
        <Field label="Anthropic API key">
          <Input
            type="password"
            value={aiKeyInput}
            onChange={(e) => setAiKeyInput(e.target.value)}
            placeholder={aiConfigured ? "•••••••••• (already set — type to replace)" : "sk-ant-..."}
          />
        </Field>
        <div className="flex items-center gap-3 mt-3">
          <Button type="button" onClick={saveAiKey}>Save AI key</Button>
          {aiConfigured && (
            <Button type="button" variant="secondary" onClick={() => { setAiKeyInput(""); saveAiKey(); }}>Remove key</Button>
          )}
          {aiSaved && <span className="text-green-600 text-sm">{aiSaved}</span>}
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Get a key from console.anthropic.com. Bina key ke bhi app chalega (offline rule-based advice).
        </p>

        <div className="border-t border-gray-100 mt-4 pt-4">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-gray-800 text-sm">🍃 Leaf Scan — Plant.id key</h3>
            {plantConfigured ? (
              <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Configured ✓</span>
            ) : (
              <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Not set</span>
            )}
          </div>
          <p className="text-gray-500 text-sm mb-3">
            Add a <b>Plant.id (Kindwise)</b> API key for dedicated crop-disease detection — a free tier is
            available. Get a key with a free signup at <span className="text-gray-600">plant.id</span> or <span className="text-gray-600">kindwise.com</span>.
          </p>
          <Field label="Plant.id API key">
            <Input
              type="password"
              value={plantKeyInput}
              onChange={(e) => setPlantKeyInput(e.target.value)}
              placeholder={plantConfigured ? "•••••••••• (already set — type to replace)" : "your Plant.id API key"}
            />
          </Field>
          <div className="flex items-center gap-3 mt-3">
            <Button type="button" onClick={savePlantKey}>Save Plant.id key</Button>
            {plantConfigured && (
              <Button type="button" variant="secondary" onClick={() => { setPlantKeyInput(""); savePlantKey(); }}>Remove</Button>
            )}
            {plantSaved && <span className="text-green-600 text-sm">{plantSaved}</span>}
          </div>
          <p className="text-xs text-gray-400 mt-3">
            Leaf Scan priority: Plant.id (disease) → Claude (general) → offline guide.
          </p>
        </div>
      </Card>

      {/* Billing settings */}
      <Card className="p-5">
        <h2 className="font-semibold text-gray-800 mb-2">🧾 Billing</h2>
        <p className="text-gray-500 text-sm mb-4">
          Default invoice values. These auto-fill when you create a new invoice on the Billing page.
        </p>
        <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Default test price (₹)"><Input type="number" step="1" value={form.test_price} onChange={(e) => set("test_price", e.target.value)} placeholder="500" /></Field>
          <Field label="GST % (0 if not applicable)"><Input type="number" step="0.1" value={form.gst_pct} onChange={(e) => set("gst_pct", e.target.value)} placeholder="0" /></Field>
          <Field label="Invoice number prefix"><Input value={form.invoice_prefix} onChange={(e) => set("invoice_prefix", e.target.value)} placeholder="INV" /></Field>
          <Field label="Business GSTIN (optional, shown on invoice)"><Input value={form.business_gstin} onChange={(e) => set("business_gstin", e.target.value)} placeholder="e.g. 27ABCDE1234F1Z5" /></Field>
          <div className="md:col-span-2 flex items-center gap-3">
            <Button type="submit">Save billing settings</Button>
            {saved && <span className="text-green-600 text-sm">{saved}</span>}
          </div>
        </form>
      </Card>

      {/* Weather station */}
      <Card className="p-5">
        <h2 className="font-semibold text-gray-800 mb-2">🌦️ Weather station</h2>
        <p className="text-gray-500 text-sm mb-3">
          Connect your own home/field weather station — it posts live readings to the app (shown on the Weather page).
        </p>
        <form onSubmit={save} className="space-y-4">
          <Field label="Station name (shown on the Weather page)">
            <Input value={form.weather_station_name} onChange={(e) => set("weather_station_name", e.target.value)} placeholder="e.g. My farm station" />
          </Field>
          <Field label="Station API key (use in the x-api-key header)">
            <Input value={form.weather_station_key} onChange={(e) => set("weather_station_key", e.target.value)} />
          </Field>
          <div className="text-sm space-y-2">
            <div>
              <div className="text-xs text-gray-500 mb-0.5">POST endpoint</div>
              <code className="block bg-gray-100 rounded px-2 py-1 text-xs break-all">{origin}/api/weather/ingest</code>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-0.5">JSON body example</div>
              <code className="block bg-gray-100 rounded px-2 py-1 text-xs whitespace-pre-wrap break-all">{`{ "temperature": 31.4, "humidity": 62, "rainfall": 0, "wind_speed": 8.5, "pressure": 1006 }`}</code>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit">Save weather station</Button>
            {saved && <span className="text-green-600 text-sm">{saved}</span>}
          </div>
        </form>
      </Card>

      {/* Water testing machine */}
      <Card className="p-5">
        <h2 className="font-semibold text-gray-800 mb-2">💧 Water testing machine</h2>
        <p className="text-gray-500 text-sm mb-3">
          Connect your water-testing machine (e.g. Raspberry Pi) — it posts live readings (pH, EC, Temp, ORP,
          turbidity, dissolved oxygen) shown on the Water Test page.
        </p>
        <form onSubmit={save} className="space-y-4">
          <Field label="Machine name (shown on the Water Test page)">
            <Input value={form.water_station_name} onChange={(e) => set("water_station_name", e.target.value)} placeholder="e.g. Lab water analyser" />
          </Field>
          <Field label="Machine API key (use in the x-api-key header)">
            <Input value={form.water_station_key} onChange={(e) => set("water_station_key", e.target.value)} />
          </Field>
          <div className="text-sm space-y-2">
            <div>
              <div className="text-xs text-gray-500 mb-0.5">POST endpoint</div>
              <code className="block bg-gray-100 rounded px-2 py-1 text-xs break-all">{origin}/api/water/ingest</code>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-0.5">JSON body example</div>
              <code className="block bg-gray-100 rounded px-2 py-1 text-xs whitespace-pre-wrap break-all">{`{ "ph": 7.2, "ec": 850, "temp": 26.4, "orp": 320, "turbidity": 1.8, "dissolved_oxygen": 7.5 }`}</code>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit">Save water machine</Button>
            {saved && <span className="text-green-600 text-sm">{saved}</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
