"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Card, Button, Field, Input, Select, StatusBadge } from "@/components/ui";
import { cropNames } from "@/lib/crops";

const EMPTY = {
  client_id: "", collected_on: "", field_name: "", survey_no: "",
  area_acres: "", crop_intended: "", depth_cm: "0-15", soil_type: "", irrigation: "",
  latitude: "", longitude: "",
};

function SamplesInner() {
  const params = useSearchParams();
  const [samples, setSamples] = useState([]);
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(params.get("new") === "1");
  const [form, setForm] = useState({ ...EMPTY, client_id: params.get("client") || "" });
  const [status, setStatus] = useState(params.get("status") || "all");
  const [q, setQ] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const sp = new URLSearchParams();
    if (status !== "all") sp.set("status", status);
    if (q) sp.set("q", q);
    const r = await fetch(`/api/samples?${sp.toString()}`);
    let rows = await r.json();
    const clientFilter = params.get("client");
    if (clientFilter) rows = rows.filter((s) => String(s.client_id) === clientFilter);
    setSamples(rows);
  }

  useEffect(() => {
    fetch("/api/clients").then((r) => r.json()).then(setClients);
  }, []);
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [status, q]);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function useMyLocation() {
    if (!navigator.geolocation) { alert("GPS is not supported on this device/browser."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => setForm((f) => ({ ...f, latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) })),
      () => alert("Could not get location. Please allow location permission."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const r = await fetch("/api/samples", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!r.ok) { setError((await r.json()).error || "Failed"); return; }
    setForm(EMPTY);
    setShowForm(false);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Samples</h1>
        <Button onClick={() => setShowForm((s) => !s)}>{showForm ? "Cancel" : "+ Register Sample"}</Button>
      </div>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Client *">
              <Select value={form.client_id} onChange={(e) => set("client_id", e.target.value)} required>
                <option value="">Select client…</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}{c.village ? ` — ${c.village}` : ""}</option>
                ))}
              </Select>
            </Field>
            <Field label="Collection date"><Input type="date" value={form.collected_on} onChange={(e) => set("collected_on", e.target.value)} /></Field>
            <Field label="Crop intended (next crop)">
              <Input list="crops-list-new" value={form.crop_intended} onChange={(e) => set("crop_intended", e.target.value)} placeholder="Type or pick a crop" />
              <datalist id="crops-list-new">
                {cropNames().map((c) => <option key={c} value={c} />)}
              </datalist>
            </Field>
            <Field label="Field / plot name"><Input value={form.field_name} onChange={(e) => set("field_name", e.target.value)} /></Field>
            <Field label="Survey / Khasra no."><Input value={form.survey_no} onChange={(e) => set("survey_no", e.target.value)} /></Field>
            <Field label="Area (acres)"><Input type="number" step="0.1" value={form.area_acres} onChange={(e) => set("area_acres", e.target.value)} /></Field>
            <Field label="Sampling depth (cm)"><Input value={form.depth_cm} onChange={(e) => set("depth_cm", e.target.value)} /></Field>
            <Field label="Soil type"><Input value={form.soil_type} onChange={(e) => set("soil_type", e.target.value)} placeholder="e.g. Black / Loam" /></Field>
            <Field label="Irrigation"><Input value={form.irrigation} onChange={(e) => set("irrigation", e.target.value)} placeholder="Irrigated / Rainfed" /></Field>
            <Field label="📍 Field location (for map)" className="md:col-span-3">
              <div className="flex flex-wrap items-center gap-2">
                <Input value={form.latitude} onChange={(e) => set("latitude", e.target.value)} placeholder="Latitude" className="max-w-[150px]" />
                <Input value={form.longitude} onChange={(e) => set("longitude", e.target.value)} placeholder="Longitude" className="max-w-[150px]" />
                <Button type="button" variant="secondary" onClick={useMyLocation}>📍 Use current GPS</Button>
                {form.latitude && form.longitude && <span className="text-green-600 text-xs">✓ Location set — sample map par dikhega</span>}
              </div>
            </Field>
            <div className="md:col-span-3 flex items-center gap-3">
              <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Register sample"}</Button>
              {clients.length === 0 && (
                <span className="text-amber-600 text-sm">Add a client first on the Clients page.</span>
              )}
              {error && <span className="text-red-600 text-sm">{error}</span>}
            </div>
          </form>
        </Card>
      )}

      <div className="flex flex-wrap gap-3 items-center">
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="max-w-[180px]">
          <option value="all">All statuses</option>
          <option value="received">Received</option>
          <option value="testing">Testing</option>
          <option value="completed">Completed</option>
        </Select>
        <Input placeholder="Search code or client…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-[260px]" />
      </div>

      <Card>
        {samples.length === 0 ? (
          <p className="p-5 text-gray-500 text-sm">No samples found.</p>
        ) : (
          <>
            {/* Mobile: card list */}
            <div className="sm:hidden divide-y">
              {samples.map((s) => (
                <div key={s.id} className="p-4">
                  <Link href={`/samples/${s.id}`} className="block hover:opacity-80">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-gray-800">{s.sample_code}</span>
                      <StatusBadge status={s.status} />
                    </div>
                    <div className="text-sm text-gray-700 mt-1">{s.client_name}</div>
                    <div className="text-xs text-gray-500 mt-1">{s.crop_intended || "—"} · {s.received_on}</div>
                  </Link>
                  <div className="flex items-center gap-4 mt-2">
                    <Link href={`/samples/${s.id}`} className="text-leaf-700 text-sm font-medium">{s.has_result ? "View / Report →" : "Enter results →"}</Link>
                    {s.has_result && (
                      <Link href={`/samples/${s.id}/report?download=1`} className="text-blue-600 text-sm font-medium">⬇ Download PDF</Link>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="p-3">Code</th>
                    <th className="p-3">Client</th>
                    <th className="p-3">Crop</th>
                    <th className="p-3">Received</th>
                    <th className="p-3">Status</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {samples.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50">
                      <td className="p-3 font-medium">{s.sample_code}</td>
                      <td className="p-3 text-gray-700">{s.client_name}</td>
                      <td className="p-3 text-gray-600">{s.crop_intended || "—"}</td>
                      <td className="p-3 text-gray-600">{s.received_on}</td>
                      <td className="p-3"><StatusBadge status={s.status} /></td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <Link href={`/samples/${s.id}`} className="text-leaf-700 hover:underline font-medium">
                          {s.has_result ? "View / Report" : "Enter results"}
                        </Link>
                        {s.has_result && (
                          <Link href={`/samples/${s.id}/report?download=1`} className="text-blue-600 hover:underline font-medium ml-4">
                            ⬇ Download
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default function SamplesPage() {
  return (
    <Suspense fallback={<div className="text-gray-500">Loading…</div>}>
      <SamplesInner />
    </Suspense>
  );
}
