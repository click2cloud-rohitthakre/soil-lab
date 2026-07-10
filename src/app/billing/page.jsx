"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Card, Button, Field, Input, Select } from "@/components/ui";
import { AnimatedNumber, MiniColumns } from "@/components/charts";

const money = (n) => "₹" + (Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

function BillingInner() {
  const searchParams = useSearchParams();
  const [data, setData] = useState(null);
  const [clients, setClients] = useState([]);
  const [samples, setSamples] = useState([]);
  const [defaults, setDefaults] = useState({ test_price: "500", gst_pct: "0" });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    client_id: "", sample_id: "", description: "Soil testing charges",
    amount: "500", tax_pct: "0", status: "unpaid", method: "cash", date: "", notes: "",
  });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await fetch("/api/invoices");
    setData(await r.json());
  }

  useEffect(() => {
    load();
    fetch("/api/clients").then((r) => r.json()).then(setClients).catch(() => {});
    fetch("/api/samples").then((r) => r.json()).then(setSamples).catch(() => {});
    fetch("/api/settings").then((r) => r.json()).then((d) => {
      setDefaults({ test_price: d.test_price || "500", gst_pct: d.gst_pct || "0" });
      setForm((f) => ({ ...f, amount: d.test_price || "500", tax_pct: d.gst_pct || "0" }));
    }).catch(() => {});
  }, []);

  // Prefill from a sample link (/billing?sample=ID&client=ID).
  useEffect(() => {
    const s = searchParams.get("sample");
    const c = searchParams.get("client");
    if (s || c) {
      setForm((f) => ({ ...f, sample_id: s || f.sample_id, client_id: c || f.client_id }));
      setShowForm(true);
    }
  }, [searchParams]);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function create(e) {
    e.preventDefault();
    setErr("");
    if (!form.client_id) { setErr("Please select a client."); return; }
    setBusy(true);
    const r = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    if (r.ok) {
      setShowForm(false);
      setForm((f) => ({ ...f, sample_id: "", notes: "", amount: defaults.test_price, tax_pct: defaults.gst_pct }));
      load();
    } else {
      const d = await r.json().catch(() => ({}));
      setErr(d.error || "Could not create invoice.");
    }
  }

  async function markPaid(id, method = "cash") {
    await fetch(`/api/invoices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "paid", method }),
    });
    load();
  }
  async function markUnpaid(id) {
    await fetch(`/api/invoices/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "unpaid" }),
    });
    load();
  }
  async function remove(id) {
    if (!confirm("Delete this invoice?")) return;
    await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    load();
  }

  const s = data?.summary;
  const invoices = data?.invoices || [];
  const preview = (() => {
    const a = Number(form.amount) || 0, t = Number(form.tax_pct) || 0;
    const tax = a * (t / 100);
    return { tax, total: a + tax };
  })();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">🧾 Billing &amp; Revenue</h1>
          <p className="text-gray-500 text-sm">Create invoices, track payments, and see your revenue.</p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>{showForm ? "✕ Close" : "+ New invoice"}</Button>
      </div>

      {/* Revenue stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="text-sm text-gray-500">Total revenue</div>
          <div className="text-2xl font-bold text-leaf-600 mt-1">
            {s ? <>₹<AnimatedNumber value={s.totalRevenue} /></> : "—"}
          </div>
          <div className="text-xs text-gray-400 mt-1">from paid invoices</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-gray-500">This month</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {s ? <>₹<AnimatedNumber value={s.thisMonth} /></> : "—"}
          </div>
          <div className="text-xs text-gray-400 mt-1">collected</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-gray-500">Outstanding</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">
            {s ? <>₹<AnimatedNumber value={s.outstanding} /></> : "—"}
          </div>
          <div className="text-xs text-gray-400 mt-1">{s?.unpaidCount ?? 0} unpaid</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-gray-500">Invoices</div>
          <div className="text-2xl font-bold text-gray-800 mt-1">
            {s ? <AnimatedNumber value={s.count} /> : "—"}
          </div>
          <div className="text-xs text-gray-400 mt-1">total raised</div>
        </Card>
      </div>

      {/* Monthly revenue chart */}
      <Card className="p-5">
        <h2 className="font-semibold text-gray-800 mb-3">Revenue — last 6 months</h2>
        {s ? <MiniColumns data={s.monthly} accent="#2f7d40" /> : <div className="text-gray-400 text-sm">Loading…</div>}
      </Card>

      {/* New invoice form */}
      {showForm && (
        <Card className="p-5">
          <h2 className="font-semibold text-gray-800 mb-4">New invoice</h2>
          <form onSubmit={create} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Client *">
              <Select value={form.client_id} onChange={(e) => set("client_id", e.target.value)}>
                <option value="">— Select client —</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}{c.village ? ` (${c.village})` : ""}</option>)}
              </Select>
            </Field>
            <Field label="Sample (optional)">
              <Select value={form.sample_id} onChange={(e) => set("sample_id", e.target.value)}>
                <option value="">— None —</option>
                {samples.map((sm) => <option key={sm.id} value={sm.id}>{sm.sample_code} — {sm.client_name}</option>)}
              </Select>
            </Field>
            <Field label="Date"><Input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} /></Field>
            <Field label="Description" className="md:col-span-3">
              <Input value={form.description} onChange={(e) => set("description", e.target.value)} />
            </Field>
            <Field label="Amount (₹)"><Input type="number" step="1" value={form.amount} onChange={(e) => set("amount", e.target.value)} /></Field>
            <Field label="GST %"><Input type="number" step="0.1" value={form.tax_pct} onChange={(e) => set("tax_pct", e.target.value)} /></Field>
            <Field label="Status">
              <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
              </Select>
            </Field>
            {form.status === "paid" && (
              <Field label="Payment method">
                <Select value={form.method} onChange={(e) => set("method", e.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="bank">Bank transfer</option>
                </Select>
              </Field>
            )}
            <Field label="Notes (optional)" className="md:col-span-3">
              <Input value={form.notes} onChange={(e) => set("notes", e.target.value)} />
            </Field>
            <div className="md:col-span-3 flex items-center gap-4 flex-wrap">
              <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Create invoice"}</Button>
              <span className="text-sm text-gray-600">
                Total: <span className="font-bold text-gray-800">{money(preview.total)}</span>
                {Number(form.tax_pct) > 0 && <span className="text-gray-400"> (incl. GST {money(preview.tax)})</span>}
              </span>
              {err && <span className="text-red-600 text-sm">{err}</span>}
            </div>
          </form>
        </Card>
      )}

      {/* Invoice list */}
      <Card className="p-5">
        <h2 className="font-semibold text-gray-800 mb-3">Invoices</h2>
        {invoices.length === 0 ? (
          <p className="text-gray-500 text-sm">No invoices yet. Click “+ New invoice” to raise one.</p>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-2 pr-3">Invoice</th>
                    <th className="py-2 pr-3">Client</th>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3 text-right">Total</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((i) => (
                    <tr key={i.id} className="border-b last:border-0">
                      <td className="py-2 pr-3 font-medium text-gray-800">
                        <Link href={`/billing/${i.id}`} className="text-leaf-700 hover:underline">{i.invoice_no}</Link>
                      </td>
                      <td className="py-2 pr-3">{i.client_name || "—"}</td>
                      <td className="py-2 pr-3 text-gray-500">{i.date}</td>
                      <td className="py-2 pr-3 text-right font-semibold">{money(i.total)}</td>
                      <td className="py-2 pr-3"><StatusPill status={i.status} method={i.method} /></td>
                      <td className="py-2 pr-3 text-right whitespace-nowrap">
                        {i.status === "paid" ? (
                          <button onClick={() => markUnpaid(i.id)} className="text-amber-600 hover:underline text-xs mr-3">Mark unpaid</button>
                        ) : (
                          <button onClick={() => markPaid(i.id)} className="text-leaf-700 hover:underline text-xs mr-3">✓ Mark paid</button>
                        )}
                        <Link href={`/billing/${i.id}`} className="text-blue-600 hover:underline text-xs mr-3">Print</Link>
                        <button onClick={() => remove(i.id)} className="text-red-600 hover:underline text-xs">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <div className="sm:hidden space-y-3">
              {invoices.map((i) => (
                <div key={i.id} className="rounded-xl border border-gray-200 p-3">
                  <div className="flex items-center justify-between">
                    <Link href={`/billing/${i.id}`} className="font-semibold text-leaf-700">{i.invoice_no}</Link>
                    <StatusPill status={i.status} method={i.method} />
                  </div>
                  <div className="text-sm text-gray-600 mt-1">{i.client_name || "—"} · {i.date}</div>
                  <div className="text-lg font-bold text-gray-800 mt-1">{money(i.total)}</div>
                  <div className="flex gap-4 mt-2 text-xs">
                    {i.status === "paid" ? (
                      <button onClick={() => markUnpaid(i.id)} className="text-amber-600">Mark unpaid</button>
                    ) : (
                      <button onClick={() => markPaid(i.id)} className="text-leaf-700 font-semibold">✓ Mark paid</button>
                    )}
                    <Link href={`/billing/${i.id}`} className="text-blue-600">Print</Link>
                    <button onClick={() => remove(i.id)} className="text-red-600">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

function StatusPill({ status, method }) {
  const paid = status === "paid";
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${paid ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>
      {paid ? `Paid${method ? " · " + method : ""}` : "Unpaid"}
    </span>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div className="text-gray-500">Loading…</div>}>
      <BillingInner />
    </Suspense>
  );
}
