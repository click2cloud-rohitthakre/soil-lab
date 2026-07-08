// Approximate coordinates for common Indian places, used to plot samples on the
// map when a sample has no exact GPS. Matches by village, then district, then state.
// (Server-side, plain data — no external geocoding needed.)

const PLACES = {
  // Maharashtra districts / towns (covers the seeded data)
  "pune": [18.5204, 73.8567],
  "shirur": [18.8296, 74.3733],
  "baramati": [18.1514, 74.5772],
  "junnar": [19.2085, 73.8752],
  "ahmednagar": [19.0948, 74.7480],
  "rahuri": [19.3897, 74.6497],
  "shevgaon": [19.3610, 75.2270],
  "nashik": [19.9975, 73.7898],
  "niphad": [20.0800, 74.1100],
  "sinnar": [19.8500, 74.0000],
  "sangli": [16.8524, 74.5815],
  "tasgaon": [17.0350, 74.6000],
  "miraj": [16.8300, 74.6400],
  "satara": [17.6805, 74.0183],
  "karad": [17.2890, 74.1810],
  "wai": [17.9500, 73.8900],
  "kolhapur": [16.7050, 74.2433],
  "karvir": [16.7000, 74.2300],
  "hatkanangale": [16.8300, 74.4300],
  "solapur": [17.6599, 75.9064],
  "barshi": [18.2333, 75.6900],
  "pandharpur": [17.6790, 75.3300],
  "amravati": [20.9374, 77.7796],
  "warud": [21.4700, 78.2700],
  "nagpur": [21.1458, 79.0882],
  "katol": [21.2700, 78.5900],
  "kalmshwar": [21.2300, 78.9200],
  "kalmeshwar": [21.2300, 78.9200],
  "jalgaon": [21.0077, 75.5626],
  "chopda": [21.2500, 75.3000],
  "chh. sambhajinagar": [19.8762, 75.3433],
  "sambhajinagar": [19.8762, 75.3433],
  "aurangabad": [19.8762, 75.3433],
  "paithan": [19.4800, 75.3800],
  "sillod": [20.3000, 75.6500],
  // Major Indian cities (for wider client base)
  "mumbai": [19.0760, 72.8777],
  "delhi": [28.6139, 77.2090],
  "bengaluru": [12.9716, 77.5946],
  "bangalore": [12.9716, 77.5946],
  "hyderabad": [17.3850, 78.4867],
  "chennai": [13.0827, 80.2707],
  "kolkata": [22.5726, 88.3639],
  "ahmedabad": [23.0225, 72.5714],
  "jaipur": [26.9124, 75.7873],
  "lucknow": [26.8467, 80.9462],
  "bhopal": [23.2599, 77.4126],
  "indore": [22.7196, 75.8577],
  "patna": [25.5941, 85.1376],
  "ludhiana": [30.9010, 75.8573],
};

// State centroids (fallback)
const STATES = {
  "maharashtra": [19.7515, 75.7139],
  "gujarat": [22.2587, 71.1924],
  "punjab": [31.1471, 75.3412],
  "haryana": [29.0588, 76.0856],
  "uttar pradesh": [26.8467, 80.9462],
  "madhya pradesh": [23.4733, 77.9470],
  "rajasthan": [27.0238, 74.2179],
  "karnataka": [15.3173, 75.7139],
  "telangana": [17.1232, 79.2088],
  "andhra pradesh": [15.9129, 79.7400],
  "tamil nadu": [11.1271, 78.6569],
  "kerala": [10.8505, 76.2711],
  "bihar": [25.0961, 85.3131],
  "west bengal": [22.9868, 87.8550],
  "odisha": [20.9517, 85.0985],
  "gujrat": [22.2587, 71.1924],
};

const norm = (s) => String(s || "").toLowerCase().trim();

// Resolve coordinates from village → district → state (with a small random-free
// offset by index so multiple samples in the same place don't overlap exactly).
export function resolveCoords({ village, district, state }, spreadIndex = 0) {
  const tryKeys = [norm(village), norm(district)];
  for (const k of tryKeys) {
    if (k && PLACES[k]) return jitter(PLACES[k], spreadIndex);
  }
  const st = norm(state);
  if (st && STATES[st]) return jitter(STATES[st], spreadIndex);
  return null;
}

// Deterministic tiny offset so overlapping points fan out slightly.
function jitter([lat, lng], i) {
  if (!i) return [lat, lng];
  const a = (i * 61) % 360 * (Math.PI / 180);
  const r = 0.03 + (i % 5) * 0.015;
  return [lat + Math.cos(a) * r, lng + Math.sin(a) * r];
}
