"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import InvoiceDocument from "@/components/InvoiceDocument";

export default function InvoicePrintPage({ params }) {
  const { id } = use(params);
  const [invoice, setInvoice] = useState(null);
  const [lab, setLab] = useState({});
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/invoices/${id}`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setInvoice).catch(() => setNotFound(true));
    fetch("/api/settings").then((r) => r.json()).then(setLab).catch(() => {});
  }, [id]);

  if (notFound) return (
    <div className="p-6">
      <p className="text-red-600">Invoice not found.</p>
      <Link href="/billing" className="text-leaf-700 underline">← Back to Billing</Link>
    </div>
  );
  if (!invoice) return <div className="text-gray-500 p-6">Loading…</div>;

  return (
    <div className="rpt-page rounded-2xl p-4 md:p-6">
      <div className="no-print flex gap-3 mb-4">
        <Link href="/billing" className="px-4 py-2 rounded-lg border border-gray-300 text-sm">← Back</Link>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-leaf-600 text-white text-sm font-medium">
          🖨 Print / Save as PDF
        </button>
      </div>
      <InvoiceDocument invoice={invoice} lab={lab} />
    </div>
  );
}
