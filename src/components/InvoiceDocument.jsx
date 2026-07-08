"use client";

const exact = { WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" };
const money = (n) => "₹" + (Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

// Printable invoice — clean on paper, colourful header on screen.
export default function InvoiceDocument({ invoice, lab = {} }) {
  if (!invoice) return null;

  return (
    <div className="print-area bg-white mx-auto max-w-2xl p-8 shadow border border-gray-200 text-[13px] text-gray-800">
      {/* Header */}
      <div className="flex items-start justify-between border-b-2 border-leaf-700 pb-3 mb-5">
        <div>
          <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-10 mb-1" />
          {lab.lab_name && lab.lab_name !== "AgriPilot.Ai" && (
            <p className="text-gray-700 font-medium">{lab.lab_name}</p>
          )}
          <p className="text-gray-600 text-xs">{lab.lab_address}</p>
          <p className="text-gray-600 text-xs">{lab.lab_contact}</p>
          {lab.business_gstin && <p className="text-gray-600 text-xs">GSTIN: {lab.business_gstin}</p>}
        </div>
        <div className="text-right">
          <div
            className="rounded-md px-4 py-1.5 text-white text-lg font-extrabold tracking-wide"
            style={{ background: "linear-gradient(90deg,#2f7d40,#3f7de0)", ...exact }}
          >
            INVOICE
          </div>
          <p className="text-gray-700 font-semibold mt-2">{invoice.invoice_no}</p>
          <p className="text-gray-500 text-xs">Date: {invoice.date}</p>
        </div>
      </div>

      {/* Bill to */}
      <div className="mb-5">
        <p className="text-gray-500 text-xs uppercase tracking-wide">Bill to</p>
        <p className="font-semibold text-gray-800">{invoice.client_name || "—"}</p>
        <p className="text-gray-600 text-xs">
          {[invoice.client_village, invoice.client_district, invoice.client_state].filter(Boolean).join(", ")}
        </p>
        {invoice.client_phone && <p className="text-gray-600 text-xs">📞 {invoice.client_phone}</p>}
        {invoice.sample_code && <p className="text-gray-600 text-xs mt-1">Sample: {invoice.sample_code}</p>}
      </div>

      {/* Line items */}
      <table className="w-full border-collapse mb-4">
        <thead style={exact}>
          <tr className="text-left" style={{ background: "#eef4fb", ...exact }}>
            <th className="border border-gray-300 px-3 py-2">Description</th>
            <th className="border border-gray-300 px-3 py-2 text-right w-32">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-gray-300 px-3 py-2">{invoice.description || "Soil testing charges"}</td>
            <td className="border border-gray-300 px-3 py-2 text-right">{money(invoice.amount)}</td>
          </tr>
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-6">
        <div className="w-64 text-sm">
          <div className="flex justify-between py-1">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-medium">{money(invoice.amount)}</span>
          </div>
          {invoice.tax_pct > 0 && (
            <div className="flex justify-between py-1">
              <span className="text-gray-500">GST ({invoice.tax_pct}%)</span>
              <span className="font-medium">{money(invoice.tax_amount)}</span>
            </div>
          )}
          <div
            className="flex justify-between py-2 mt-1 px-2 rounded font-bold text-white"
            style={{ background: "#2f7d40", ...exact }}
          >
            <span>Total</span>
            <span>{money(invoice.total)}</span>
          </div>
          <div className="flex justify-between py-1 mt-1">
            <span className="text-gray-500">Status</span>
            <span
              className="font-bold uppercase text-xs px-2 py-0.5 rounded-full"
              style={{
                ...exact,
                color: invoice.status === "paid" ? "#166534" : "#b91c1c",
                background: invoice.status === "paid" ? "#e7f6ec" : "#fdeaea",
              }}
            >
              {invoice.status}{invoice.status === "paid" && invoice.method ? ` · ${invoice.method}` : ""}
            </span>
          </div>
        </div>
      </div>

      {invoice.notes && (
        <p className="text-xs text-gray-500 mb-4"><span className="font-semibold">Notes: </span>{invoice.notes}</p>
      )}

      {/* Footer */}
      <div className="mt-8 pt-3 border-t-2 border-leaf-700 flex flex-col items-center">
        <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-6 mb-1" />
        <p className="text-[11px] text-gray-500 text-center">
          Thank you! · AI-based Soil Testing Lab · supported by Click2Cloud &amp; Microsoft Research
        </p>
      </div>
    </div>
  );
}
