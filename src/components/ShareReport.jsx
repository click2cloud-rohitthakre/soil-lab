"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

// QR code + WhatsApp share for a report's public link.
export default function ShareReport({ sample }) {
  const [qr, setQr] = useState("");
  const [publicUrl, setPublicUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const url = `${window.location.origin}/r/${sample.id}`;
    setPublicUrl(url);
    QRCode.toDataURL(url, { width: 220, margin: 1, color: { dark: "#2c4a38", light: "#ffffff" } })
      .then(setQr)
      .catch(() => {});
  }, [sample.id]);

  // Build the WhatsApp deep link.
  const phone = (sample.client_phone || "").replace(/\D/g, "");
  const waPhone = phone.length === 10 ? `91${phone}` : phone; // assume India if 10 digits
  const message = `Namaste ${sample.client_name || ""}, aapki soil health report taiyaar hai (AgriPilot.ai).\nReport No: ${sample.sample_code}\nDekhein: ${publicUrl}`;
  const waLink = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;

  function copyLink() {
    navigator.clipboard.writeText(publicUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div className="no-print bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col sm:flex-row items-center gap-4 max-w-3xl mx-auto mb-4">
      {qr ? <img src={qr} alt="Report QR code" className="w-24 h-24 shrink-0" /> : <div className="w-24 h-24 bg-gray-100 rounded shrink-0" />}
      <div className="flex-1 text-center sm:text-left">
        <h3 className="font-semibold text-gray-800">📱 Share report with farmer</h3>
        <p className="text-gray-500 text-xs mt-0.5">
          Farmer can scan the QR to open the report on their phone — no login needed.
        </p>
        <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-3">
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#25D366] hover:brightness-95 text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            <span>💬</span> Send on WhatsApp
          </a>
          <button
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium"
          >
            🔗 {copied ? "Copied!" : "Copy link"}
          </button>
        </div>
      </div>
    </div>
  );
}
