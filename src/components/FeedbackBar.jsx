"use client";

import { useState } from "react";

// A small "Was this helpful?" feedback control shown under a result.
export default function FeedbackBar({ context = "general" }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);
  const [showBox, setShowBox] = useState(false);

  async function send(r, withComment = false) {
    setRating(r);
    if (r < 0 && !withComment) { setShowBox(true); return; } // ask why on thumbs-down
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context, rating: r, comment }),
      });
    } catch {}
    setSent(true);
    setShowBox(false);
  }

  if (sent) {
    return <div className="text-xs text-leaf-700 mt-3">🙏 Thanks for your feedback!</div>;
  }

  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-gray-500">Was this helpful?</span>
        <button onClick={() => send(1)} className="px-2.5 py-1 rounded-lg text-sm bg-leaf-50 hover:bg-leaf-100 text-leaf-700 border border-leaf-100">👍 Yes</button>
        <button onClick={() => send(-1)} className="px-2.5 py-1 rounded-lg text-sm bg-red-50 hover:bg-red-100 text-red-700 border border-red-100">👎 No</button>
      </div>
      {showBox && (
        <div className="mt-2 flex gap-2">
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What went wrong? (optional)"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-500"
          />
          <button onClick={() => send(-1, true)} className="px-3 py-1.5 rounded-lg text-sm bg-leaf-600 text-white font-medium">Send</button>
        </div>
      )}
    </div>
  );
}
