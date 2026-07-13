"use client";

export function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-xl shadow-card border border-gray-200/70 ${className}`}>
      {children}
    </div>
  );
}

export function Button({ children, variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "bg-leaf-600 hover:bg-leaf-700 text-white shadow-sm",
    secondary: "bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 shadow-sm",
    danger: "bg-red-600 hover:bg-red-700 text-white shadow-sm",
  };
  return (
    <button
      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-leaf-500/40 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Field({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-medium text-gray-600 mb-1">{label}</span>
      {children}
    </label>
  );
}

export function Input(props) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-500 ${props.className || ""}`}
    />
  );
}

export function Select(props) {
  return (
    <select
      {...props}
      className={`w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-leaf-500 ${props.className || ""}`}
    />
  );
}

export function StatusBadge({ status }) {
  const map = {
    received: "bg-amber-100 text-amber-800",
    testing: "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${map[status] || "bg-gray-100 text-gray-700"}`}>
      {status}
    </span>
  );
}

export function toneClass(tone) {
  return {
    good: "text-green-700 bg-green-50",
    warn: "text-amber-700 bg-amber-50",
    bad: "text-red-700 bg-red-50",
  }[tone] || "text-gray-700 bg-gray-50";
}
