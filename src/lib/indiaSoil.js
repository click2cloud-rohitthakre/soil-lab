// Indicative "India Major Soil Groups" overlay for the map.
// Approximate regional zones (educational — NOT field-accurate boundaries),
// modelled on the standard India soil-groups map. Colours match the classic legend.

export const SOIL_GROUP_COLORS = {
  Alluvial: "#6e4b2a",
  Red: "#c0405a",
  Black: "#9aa0a6",
  Laterite: "#e3892f",
  "Forest & Mountain": "#3a8f4a",
  "Arid & Desert": "#d3b483",
};

export const SOIL_GROUP_LEGEND = Object.entries(SOIL_GROUP_COLORS).map(([label, color]) => ({ label, color }));

// GeoJSON coordinates are [lng, lat].
function poly(type, coords) {
  return { type: "Feature", properties: { type, label: type }, geometry: { type: "Polygon", coordinates: [coords] } };
}

export const INDIA_SOIL = {
  type: "FeatureCollection",
  features: [
    // Forest & Mountain — Himalayan arc + NE hills (drawn first, sits at the back)
    poly("Forest & Mountain", [
      [74, 34], [78, 32.5], [82, 30.5], [86, 28.5], [89, 27.5], [92, 27.5],
      [95, 28], [97, 28.5], [95, 26.3], [91, 26.6], [88, 27], [84, 29],
      [80, 30.2], [76, 32.2], [74, 34],
    ]),
    // Arid & Desert — Thar (Rajasthan west)
    poly("Arid & Desert", [
      [69, 28.2], [72.5, 29.5], [74, 27.5], [73.5, 25], [71, 24], [69, 25.5], [69, 28.2],
    ]),
    // Alluvial — Indo-Gangetic plain
    poly("Alluvial", [
      [74, 31], [77, 30], [80, 28.5], [84, 27], [87.5, 26.5], [89, 25],
      [88, 23], [86, 24], [83, 25.5], [80, 26.5], [77, 28], [74, 29], [74, 31],
    ]),
    // Black (Regur) — Deccan trap: Maharashtra, W-MP, E-Gujarat, N-Karnataka, W-Telangana
    poly("Black", [
      [72.7, 21.5], [76, 22.8], [79.5, 22], [80, 19.5], [78, 17.5],
      [75, 16], [73, 17.5], [72.5, 19.5], [72.7, 21.5],
    ]),
    // Red — southern peninsula (TN, S-Karnataka, Rayalaseema)
    poly("Red", [
      [76.8, 13.5], [77, 15.5], [80, 16], [80.5, 13], [79, 10],
      [77.5, 9], [76.5, 11], [76.8, 13.5],
    ]),
    // Red — eastern belt (Chhattisgarh, Odisha, Jharkhand)
    poly("Red", [
      [81, 23], [86, 23.5], [87, 20], [84, 19], [81.5, 20], [81, 23],
    ]),
    // Laterite — west-coast strip (Konkan, coastal Karnataka, Kerala)
    poly("Laterite", [
      [72.8, 19.8], [73.6, 18], [74.2, 15], [75, 12], [76.3, 9],
      [75.2, 9.5], [73.5, 15], [72.6, 18.5], [72.8, 19.8],
    ]),
  ],
};
