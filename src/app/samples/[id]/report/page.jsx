"use client";

import { use, useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ReportDocument from "@/components/ReportDocument";
import ShareReport from "@/components/ShareReport";
import ReportVoice from "@/components/ReportVoice";

function ReportPage({ params }) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const auto = searchParams.get("download") || searchParams.get("print");
  const [sample, setSample] = useState(null);
  const [lab, setLab] = useState({});
  const printed = useRef(false);

  useEffect(() => {
    fetch(`/api/samples/${id}`).then((r) => r.json()).then(setSample);
    fetch("/api/settings").then((r) => r.json()).then(setLab);
  }, [id]);

  // Auto-open the browser's Save-as-PDF when opened via the "Download" link.
  useEffect(() => {
    if (auto && sample && sample.result && !printed.current) {
      printed.current = true;
      const t = setTimeout(() => window.print(), 900);
      return () => clearTimeout(t);
    }
  }, [auto, sample]);

  if (!sample) return <div className="text-gray-500 p-6">Loading…</div>;
  if (sample.error || !sample.result)
    return (
      <div className="p-6">
        <p className="text-red-600">No results recorded for this sample yet.</p>
        <Link href={`/samples/${id}`} className="text-leaf-700 underline">← Back to sample</Link>
      </div>
    );

  return (
    <div className="rpt-page rounded-2xl p-4 md:p-6">
      <div className="no-print flex gap-3 mb-4">
        <Link href={`/samples/${id}`} className="px-4 py-2 rounded-lg border border-gray-300 text-sm">← Back</Link>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-semibold shadow-sm">
          ⬇ Download PDF
        </button>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">
          🖨 Print
        </button>
      </div>

      <ShareReport sample={sample} />
      <ReportVoice sample={sample} />
      <ReportDocument sample={sample} lab={lab} />
    </div>
  );
}

export default function ReportPageWrapper({ params }) {
  return (
    <Suspense fallback={<div className="text-gray-500 p-6">Loading…</div>}>
      <ReportPage params={params} />
    </Suspense>
  );
}
