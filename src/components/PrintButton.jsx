"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="px-4 py-2 rounded-lg bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-medium"
    >
      🖨 Print / Save as PDF
    </button>
  );
}
