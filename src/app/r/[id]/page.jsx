import { dbGet, dbAll } from "@/lib/db";
import ReportDocument from "@/components/ReportDocument";
import PrintButton from "@/components/PrintButton";
import ReportVoice from "@/components/ReportVoice";

export const metadata = { title: "Soil Health Report — AgriPilot.ai" };

// Public, read-only report page (no login) — the link farmers open from the QR / WhatsApp.
export default async function PublicReport({ params }) {
  const { id } = await params;
  const sample = await dbGet(
    `SELECT s.*, c.name AS client_name, c.phone AS client_phone,
            c.village AS client_village, c.district AS client_district,
            c.state AS client_state, c.address AS client_address
     FROM samples s JOIN clients c ON c.id = s.client_id
     WHERE s.id = ?`,
    [Number(id)]
  );

  const result = sample ? await dbGet("SELECT * FROM results WHERE sample_id = ?", [Number(id)]) : null;

  const rows = await dbAll("SELECT key, value FROM settings");
  const lab = {};
  for (const r of rows) lab[r.key] = r.value;

  return (
    <div className="fixed inset-0 z-40 overflow-auto" style={{ background: "#f2f5f1" }}>
      <div className="bg-leaf-700 text-white">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between no-print">
          <span className="bg-white rounded-lg px-3 py-1.5 inline-flex items-center shadow-sm">
            <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-6 w-auto" />
          </span>
          {result && <PrintButton />}
        </div>
      </div>

      <div className="p-4 md:p-6">
        {!sample || !result ? (
          <div className="max-w-md mx-auto bg-white rounded-xl shadow p-8 text-center mt-10">
            <div className="text-4xl mb-2">🔍</div>
            <h1 className="font-bold text-gray-800">Report not available</h1>
            <p className="text-gray-500 text-sm mt-1">
              This report link is invalid or the results are not ready yet.
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <ReportVoice sample={{ ...sample, result: { ...result } }} />
            <ReportDocument sample={{ ...sample, result: { ...result } }} lab={lab} />
          </div>
        )}
      </div>
    </div>
  );
}
