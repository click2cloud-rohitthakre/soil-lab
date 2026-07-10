"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, Button, Field, Input, Select, StatusBadge } from "@/components/ui";
import { getParameters, rateParameter, computeSoilScore, buildDosePlan, buildRecommendations, getRange } from "@/lib/soil";
import { getCrop, cropNames } from "@/lib/crops";
import { parseReadings } from "@/lib/parseReadings";
import { ScoreGauge } from "@/components/charts";
import AiAdvisor from "@/components/AiAdvisor";
import SeasonCompanion from "@/components/SeasonCompanion";
import SoilTrend from "@/components/SoilTrend";
import FertilizerCost from "@/components/FertilizerCost";

const PARAMS = getParameters();
const PMAP = Object.fromEntries(PARAMS.map((p) => [p.key, p]));

const GROUPS = [
  { title: "Soil Properties", icon: "🧪", keys: ["ph", "ec", "oc"] },
  { title: "Primary Nutrients (NPK)", icon: "🌿", keys: ["nitrogen", "phosphorus", "potassium"] },
  { title: "Secondary & Micronutrients", icon: "⚛️", keys: ["sulphur", "zinc", "iron", "manganese", "copper", "boron"] },
];

const TONE = {
  good: { bar: "#2f7d40", bg: "#e7f6ec", text: "#166534" },
  warn: { bar: "#d98a2b", bg: "#fdf3e2", text: "#92400e" },
  bad: { bar: "#d1342b", bg: "#fdeaea", text: "#b91c1c" },
};

export default function SampleDetail({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [sample, setSample] = useState(null);
  const [form, setForm] = useState({});
  const [meta, setMeta] = useState({ tested_on: "", analyst: "", remarks: "" });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [saveErr, setSaveErr] = useState("");
  const [editing, setEditing] = useState(false);
  const [edit, setEdit] = useState({});
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importMsg, setImportMsg] = useState("");

  async function load() {
    const r = await fetch(`/api/samples/${id}`);
    const data = await r.json();
    setSample(data);
    if (data.result) {
      const f = {};
      for (const p of PARAMS) f[p.key] = data.result[p.key] ?? "";
      setForm(f);
      setMeta({
        tested_on: data.result.tested_on || "",
        analyst: data.result.analyst || "",
        remarks: data.result.remarks || "",
      });
    }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function applyReadings(text) {
    const { fields, matched } = parseReadings(text);
    if (matched === 0) {
      setImportMsg("Couldn't read any values. Check the format (e.g. a line like: pH, 6.5).");
      return;
    }
    const asStr = {};
    for (const k in fields) asStr[k] = String(fields[k]);
    setForm((f) => ({ ...f, ...asStr }));
    const names = Object.keys(fields).map((k) => PMAP[k]?.label || k).join(", ");
    setImportMsg(`✓ Auto-filled ${matched} value(s): ${names}. Review and Save.`);
  }

  function onImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => applyReadings(String(reader.result || ""));
    reader.readAsText(file);
    e.target.value = "";
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setSaveErr("");
    const r = await fetch(`/api/samples/${id}/result`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, ...meta }),
    });
    setSaving(false);
    if (r.ok) {
      setSavedMsg("Saved ✓");
      load();
    } else {
      const data = await r.json().catch(() => ({}));
      setSaveErr(data.error || "Could not save. Please check the values.");
    }
  }

  async function remove() {
    if (!confirm("Delete this sample and its results?")) return;
    await fetch(`/api/samples/${id}`, { method: "DELETE" });
    router.push("/samples");
  }

  function startEdit() {
    setEdit({
      collected_on: sample.collected_on || "",
      field_name: sample.field_name || "",
      survey_no: sample.survey_no || "",
      area_acres: sample.area_acres ?? "",
      crop_intended: sample.crop_intended || "",
      depth_cm: sample.depth_cm || "",
      soil_type: sample.soil_type || "",
      irrigation: sample.irrigation || "",
      status: sample.status || "received",
    });
    setEditing(true);
  }

  async function saveDetails(e) {
    e.preventDefault();
    const r = await fetch(`/api/samples/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edit),
    });
    if (r.ok) {
      setEditing(false);
      load();
    }
  }

  if (!sample) return <div className="text-gray-500">Loading…</div>;
  if (sample.error) return <div className="text-red-600">Sample not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-800">{sample.sample_code}</h1>
            <StatusBadge status={sample.status} />
          </div>
          <p className="text-gray-500 text-sm mt-1">
            {sample.client_name}
            {sample.client_village ? ` · ${sample.client_village}` : ""}
            {sample.crop_intended ? ` · Crop: ${sample.crop_intended}` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          {sample.result && (
            <Link href={`/samples/${id}/report`}>
              <Button variant="secondary">🖨 View report</Button>
            </Link>
          )}
          <Link href={`/billing?sample=${id}&client=${sample.client_id}`}>
            <Button variant="secondary">🧾 Bill this sample</Button>
          </Link>
          <Button variant="danger" onClick={remove}>Delete</Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-800 text-sm">Sample details</h2>
          {!editing && (
            <button onClick={startEdit} className="text-leaf-700 text-sm font-medium hover:underline">
              ✏️ Edit details
            </button>
          )}
        </div>
        {!editing ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <Info label="Collected on" value={sample.collected_on} />
            <Info label="Received on" value={sample.received_on} />
            <Info label="Field / plot" value={sample.field_name} />
            <Info label="Survey no." value={sample.survey_no} />
            <Info label="Area (acres)" value={sample.area_acres} />
            <Info label="Depth (cm)" value={sample.depth_cm} />
            <Info label="Soil type" value={sample.soil_type} />
            <Info label="Irrigation" value={sample.irrigation} />
          </div>
        ) : (
          <form onSubmit={saveDetails} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Collected on"><Input type="date" value={edit.collected_on} onChange={(e) => setEdit((s) => ({ ...s, collected_on: e.target.value }))} /></Field>
            <Field label="Crop intended">
              <Input list="crops-list" placeholder="Type or pick a crop" value={edit.crop_intended} onChange={(e) => setEdit((s) => ({ ...s, crop_intended: e.target.value }))} />
              <datalist id="crops-list">
                {cropNames().map((c) => <option key={c} value={c} />)}
              </datalist>
            </Field>
            <Field label="Status">
              <Select value={edit.status} onChange={(e) => setEdit((s) => ({ ...s, status: e.target.value }))}>
                <option value="received">Received</option>
                <option value="testing">Testing</option>
                <option value="completed">Completed</option>
              </Select>
            </Field>
            <Field label="Field / plot"><Input value={edit.field_name} onChange={(e) => setEdit((s) => ({ ...s, field_name: e.target.value }))} /></Field>
            <Field label="Survey no."><Input value={edit.survey_no} onChange={(e) => setEdit((s) => ({ ...s, survey_no: e.target.value }))} /></Field>
            <Field label="Area (acres)"><Input type="number" step="0.1" value={edit.area_acres} onChange={(e) => setEdit((s) => ({ ...s, area_acres: e.target.value }))} /></Field>
            <Field label="Depth (cm)"><Input value={edit.depth_cm} onChange={(e) => setEdit((s) => ({ ...s, depth_cm: e.target.value }))} /></Field>
            <Field label="Soil type"><Input value={edit.soil_type} onChange={(e) => setEdit((s) => ({ ...s, soil_type: e.target.value }))} /></Field>
            <Field label="Irrigation"><Input value={edit.irrigation} onChange={(e) => setEdit((s) => ({ ...s, irrigation: e.target.value }))} /></Field>
            <div className="md:col-span-3 flex gap-2">
              <Button type="submit">Save details</Button>
              <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </form>
        )}
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="font-semibold text-gray-800">Test results</h2>
          {(() => {
            const live = computeSoilScore(form);
            return live ? (
              <div className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-2">
                <ScoreGauge score={live.score} label={live.label} tone={live.tone} size={72} />
                <div className="text-sm">
                  <div className="font-semibold text-gray-700">Soil Health Score</div>
                  <div className="text-gray-500 text-xs">Live · {live.tested} parameters</div>
                </div>
              </div>
            ) : null;
          })()}
        </div>
        {/* Auto-fill from the soil testing machine */}
        <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50/50 overflow-hidden">
          <button
            type="button"
            onClick={() => setImportOpen((o) => !o)}
            className="w-full flex items-center justify-between px-4 py-2.5 text-left"
          >
            <span className="font-semibold text-gray-800 text-sm">📥 Auto-fill from device / machine</span>
            <span className="text-gray-400 text-sm">{importOpen ? "▲" : "▼"}</span>
          </button>
          {importOpen && (
            <div className="px-4 pb-4 space-y-3">
              <p className="text-xs text-gray-500">
                Upload a readings file (CSV) from the machine / companion software, or paste the values —
                pH, EC, N, P, K etc. fill in automatically.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 bg-white border border-gray-300 hover:bg-gray-50 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer">
                  📄 Upload file (CSV/TXT)
                  <input type="file" accept=".csv,.txt,text/csv,text/plain" className="hidden" onChange={onImportFile} />
                </label>
              </div>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={"Or paste here, e.g.:\npH, 6.5\nEC, 0.4\nNitrogen, 280\nPhosphorus, 18\nPotassium, 240"}
                rows={4}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-leaf-500"
              />
              <div className="flex items-center gap-3">
                <Button type="button" variant="secondary" onClick={() => applyReadings(importText)}>Auto-fill from text</Button>
                {importMsg && <span className={`text-sm ${importMsg.startsWith("✓") ? "text-green-600" : "text-red-600"}`}>{importMsg}</span>}
              </div>
            </div>
          )}
        </div>

        <form onSubmit={save}>
          <div className="space-y-5">
            {GROUPS.map((g) => (
              <div key={g.title}>
                <h3 className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-2">
                  <span className="text-base">{g.icon}</span> {g.title}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {g.keys.map((key) => {
                    const p = PMAP[key];
                    const rating = rateParameter(key, form[key]);
                    const t = rating ? TONE[rating.tone] : null;
                    const range = getRange(key);
                    const raw = form[key];
                    const num = raw === "" || raw == null ? null : Number(raw);
                    const outOfRange = num !== null && range && (Number.isNaN(num) || num < range.min || num > range.max);
                    return (
                      <div key={key} className="rounded-xl border border-gray-200 bg-white overflow-hidden hover:shadow-md transition-shadow">
                        <div className="h-1.5" style={{ background: outOfRange ? "#d1342b" : t ? t.bar : "#e5e7eb" }} />
                        <div className="p-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-gray-600 leading-tight">{p.label}</span>
                            {p.unit && <span className="text-[10px] text-gray-400 shrink-0">{p.unit}</span>}
                          </div>
                          <input
                            type="number"
                            step="any"
                            min={range?.min}
                            max={range?.max}
                            value={form[key] ?? ""}
                            onChange={(e) => set(key, e.target.value)}
                            placeholder="—"
                            className={`w-full mt-1 text-xl font-bold bg-transparent border-b-2 focus:outline-none py-1 ${
                              outOfRange ? "text-red-600 border-red-300 focus:border-red-500" : "text-gray-800 border-gray-100 focus:border-leaf-500"
                            }`}
                          />
                          <div className="mt-2 h-5">
                            {outOfRange ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-700">
                                ⚠ Out of range ({range.min}–{range.max})
                              </span>
                            ) : rating ? (
                              <span
                                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
                                style={{ background: t.bg, color: t.text }}
                              >
                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: t.bar }} />
                                {rating.rating}
                              </span>
                            ) : (
                              <span className="text-[11px] text-gray-300">Not entered</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 border-t pt-4">
            <Field label="Tested on"><Input type="date" value={meta.tested_on} onChange={(e) => setMeta((m) => ({ ...m, tested_on: e.target.value }))} /></Field>
            <Field label="Analyst"><Input value={meta.analyst} onChange={(e) => setMeta((m) => ({ ...m, analyst: e.target.value }))} /></Field>
            <Field label="Remarks"><Input value={meta.remarks} onChange={(e) => setMeta((m) => ({ ...m, remarks: e.target.value }))} /></Field>
          </div>

          <div className="flex items-center gap-3 mt-4 flex-wrap">
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save results"}</Button>
            {savedMsg && <span className="text-green-600 text-sm">{savedMsg}</span>}
            {saveErr && <span className="text-red-600 text-sm">{saveErr}</span>}
            {sample.result && (
              <Link href={`/samples/${id}/report`} className="text-leaf-700 text-sm hover:underline">
                Open printable report →
              </Link>
            )}
          </div>
        </form>
      </Card>

      {/* AI Analysis & Fertilizer Dose Plan (screen only — report stays simple) */}
      <AnalysisPanel form={form} cropName={sample.crop_intended} />

      {/* Fertilizer cost estimate (needs saved results) */}
      {sample.result && <FertilizerCost result={sample.result} cropName={sample.crop_intended} area={sample.area_acres} />}

      {/* AI Season Companion — stage-wise crop calendar (needs saved results + a listed crop) */}
      {sample.result && <SeasonCompanion result={sample.result} sample={sample} />}

      {/* Soil health trend — shows automatically when this client has 2+ tested samples */}
      {sample.result && <SoilTrend clientId={sample.client_id} clientName={sample.client_name} />}

      {/* AI Soil Advisor (crop recommendation + Q&A) — needs saved results */}
      {sample.result && <AiAdvisor sampleId={sample.id} />}
    </div>
  );
}

function AnalysisPanel({ form, cropName }) {
  const crop = getCrop(cropName);
  const plan = buildDosePlan(form, crop);
  const recs = buildRecommendations(form);
  const hasData = plan && (plan.npk.length > 0 || plan.others.length > 0);
  if (!hasData) return null;

  return (
    <div
      className="rounded-2xl p-5 md:p-6 text-white shadow-lg"
      style={{ background: "linear-gradient(120deg,#0f2d1c 0%,#123a6b 60%,#1e4fa3 100%)" }}
    >
      <div className="flex items-center gap-2 mb-1 flex-wrap">
        <span className="text-xl">🤖</span>
        <h2 className="font-bold text-lg">AI Analysis &amp; Fertilizer Dose Plan</h2>
        <span className="ml-2 text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full tracking-wider">PER ACRE</span>
      </div>
      <p className="text-white/70 text-xs mb-4">
        {crop
          ? `Tailored for ${crop.name} (RDF ${crop.n}:${crop.p}:${crop.k} kg/ha N:P₂O₅:K₂O), adjusted to this soil's levels.`
          : cropName
            ? `Crop "${cropName}" not in reference — showing general guidance. Pick a listed crop for exact doses.`
            : "General guidance — set an intended crop for crop-specific doses."}
      </p>

      {/* NPK dose cards */}
      {plan.npk.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          {plan.npk.map((d) => (
            <div key={d.name} className="bg-white rounded-xl p-4 text-gray-800 shadow-sm border-t-4" style={{ borderColor: d.color }}>
              <div className="flex items-center justify-between">
                <span className="font-semibold">{d.name}</span>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{
                    color: d.status === "Low" ? "#b91c1c" : d.status === "Medium" ? "#92400e" : "#166534",
                    background: d.status === "Low" ? "#fdeaea" : d.status === "Medium" ? "#fdf3e2" : "#e7f6ec",
                  }}
                >
                  {d.status}
                </span>
              </div>
              <div className="text-2xl font-extrabold mt-2" style={{ color: d.color }}>{d.nutrient}</div>
              <div className="text-sm text-gray-600 mt-1">{d.product}</div>
            </div>
          ))}
        </div>
      )}

      {/* Amendments & micronutrients */}
      {plan.others.length > 0 && (
        <div className="bg-white/10 rounded-xl p-4 mb-5">
          <h3 className="font-semibold text-white/90 mb-2 text-sm">Amendments &amp; micronutrients</h3>
          <ul className="space-y-1.5">
            {plan.others.map((o, i) => (
              <li key={i} className="flex gap-2 text-sm text-white/90">
                <span className="text-amber-300">▸</span>{o}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* General recommendations */}
      <div className="bg-white/10 rounded-xl p-4">
        <h3 className="font-semibold text-white/90 mb-2 text-sm">Recommendations</h3>
        <ul className="space-y-1.5">
          {recs.map((r, i) => (
            <li key={i} className="flex gap-2 text-sm text-white/90">
              <span className="text-leaf-100">✓</span>{r}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-[11px] text-white/50 mt-4">
        General guidance based on soil test values. For crop-specific dosage, consult your local agriculture officer.
      </p>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-gray-800">{value || "—"}</div>
    </div>
  );
}
