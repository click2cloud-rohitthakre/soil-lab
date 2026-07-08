"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, Button, Field, Input } from "@/components/ui";

const EMPTY = { name: "", phone: "", email: "", village: "", district: "", state: "", address: "" };

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const r = await fetch("/api/clients");
    setClients(await r.json());
  }
  useEffect(() => { load(); }, []);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function startAdd() {
    setForm(EMPTY);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function startEdit(c) {
    setForm({
      name: c.name || "", phone: c.phone || "", email: c.email || "",
      village: c.village || "", district: c.district || "", state: c.state || "", address: c.address || "",
    });
    setEditingId(c.id);
    setError("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(e) {
    e.preventDefault();
    setError("");

    // Duplicate-client warning (only when adding a new client)
    if (!editingId) {
      const dup = clients.find(
        (c) =>
          c.name.trim().toLowerCase() === form.name.trim().toLowerCase() &&
          (c.village || "").trim().toLowerCase() === (form.village || "").trim().toLowerCase()
      );
      if (dup) {
        const ok = window.confirm(
          `A client named "${dup.name}"${dup.village ? ` from ${dup.village}` : ""} already exists. Add anyway?`
        );
        if (!ok) return;
      }
    }

    setSaving(true);
    const url = editingId ? `/api/clients/${editingId}` : "/api/clients";
    const method = editingId ? "PUT" : "POST";
    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!r.ok) {
      setError((await r.json()).error || "Failed to save");
      return;
    }
    setForm(EMPTY);
    setEditingId(null);
    setShowForm(false);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Clients</h1>
        <Button onClick={() => (showForm ? setShowForm(false) : startAdd())}>
          {showForm ? "Cancel" : "+ New Client"}
        </Button>
      </div>

      {showForm && (
        <Card className="p-5">
          <h2 className="font-semibold text-gray-800 mb-3">{editingId ? "Edit client" : "New client"}</h2>
          <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Name *"><Input value={form.name} onChange={(e) => set("name", e.target.value)} required /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
            <Field label="Email"><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></Field>
            <Field label="Village"><Input value={form.village} onChange={(e) => set("village", e.target.value)} /></Field>
            <Field label="District"><Input value={form.district} onChange={(e) => set("district", e.target.value)} /></Field>
            <Field label="State"><Input value={form.state} onChange={(e) => set("state", e.target.value)} /></Field>
            <Field label="Address" className="md:col-span-3"><Input value={form.address} onChange={(e) => set("address", e.target.value)} /></Field>
            <div className="md:col-span-3 flex items-center gap-3">
              <Button type="submit" disabled={saving}>{saving ? "Saving…" : editingId ? "Update client" : "Save client"}</Button>
              {error && <span className="text-red-600 text-sm">{error}</span>}
            </div>
          </form>
        </Card>
      )}

      <Card>
        {clients.length === 0 ? (
          <p className="p-5 text-gray-500 text-sm">No clients yet. Add your first client above.</p>
        ) : (
          <>
            {/* Mobile: card list */}
            <div className="sm:hidden divide-y">
              {clients.map((c) => (
                <div key={c.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/samples?client=${c.id}`} className="font-semibold text-leaf-700">{c.name}</Link>
                    <div className="text-xs text-gray-500 mt-0.5">{c.phone || "—"}</div>
                    <div className="text-xs text-gray-500">{[c.village, c.district].filter(Boolean).join(", ") || "—"}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block text-xs bg-leaf-50 text-leaf-700 rounded-full px-2 py-0.5">{c.sample_count} sample{c.sample_count === 1 ? "" : "s"}</span>
                    <div><button onClick={() => startEdit(c)} className="text-leaf-700 text-sm mt-1.5">✏️ Edit</button></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Location</th>
                    <th className="p-3 text-center">Samples</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {clients.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="p-3">
                        <Link href={`/samples?client=${c.id}`} className="font-medium text-leaf-700 hover:underline">
                          {c.name}
                        </Link>
                      </td>
                      <td className="p-3 text-gray-600">{c.phone || "—"}</td>
                      <td className="p-3 text-gray-600">
                        {[c.village, c.district].filter(Boolean).join(", ") || "—"}
                      </td>
                      <td className="p-3 text-center">{c.sample_count}</td>
                      <td className="p-3 text-right">
                        <button onClick={() => startEdit(c)} className="text-leaf-700 hover:underline">✏️ Edit</button>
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
