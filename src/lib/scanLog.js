"use client";

// Record a scan in the activity log. Asks the browser for location permission
// (the user can allow/deny); sends type + coords to the server, which adds
// IP, device and the reverse-geocoded place. Resolves when logged.
export function logScan(type) {
  return new Promise((resolve) => {
    const send = (lat, lng) =>
      fetch("/api/scan-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, lat, lng }),
      }).then(() => resolve()).catch(() => resolve());

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => send(pos.coords.latitude, pos.coords.longitude),
        () => send(null, null),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    } else {
      send(null, null);
    }
  });
}
