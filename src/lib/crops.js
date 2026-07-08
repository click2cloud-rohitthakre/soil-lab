// Reference of common Indian crops with their general Recommended Dose of
// Fertilizer (RDF) in kg/ha of N : P2O5 : K2O. These are broad ICAR / state
// average values for guidance; a lab can fine-tune per local recommendation.
// n = Nitrogen, p = P2O5, k = K2O (kg/ha).

export const CROPS = [
  // Cereals
  { name: "Rice (Paddy)", category: "Cereal", season: "Kharif", n: 100, p: 50, k: 50 },
  { name: "Wheat", category: "Cereal", season: "Rabi", n: 120, p: 60, k: 40 },
  { name: "Maize", category: "Cereal", season: "Kharif/Rabi", n: 120, p: 60, k: 40 },
  { name: "Sorghum (Jowar)", category: "Cereal", season: "Kharif/Rabi", n: 80, p: 40, k: 40 },
  { name: "Pearl Millet (Bajra)", category: "Cereal", season: "Kharif", n: 60, p: 30, k: 30 },
  { name: "Finger Millet (Ragi)", category: "Cereal", season: "Kharif", n: 60, p: 30, k: 30 },
  { name: "Barley", category: "Cereal", season: "Rabi", n: 60, p: 30, k: 20 },

  // Pulses (legumes — low N need)
  { name: "Chickpea (Gram)", category: "Pulse", season: "Rabi", n: 20, p: 40, k: 20 },
  { name: "Pigeon Pea (Tur/Arhar)", category: "Pulse", season: "Kharif", n: 25, p: 50, k: 25 },
  { name: "Green Gram (Moong)", category: "Pulse", season: "Kharif/Summer", n: 20, p: 40, k: 20 },
  { name: "Black Gram (Urad)", category: "Pulse", season: "Kharif", n: 20, p: 40, k: 20 },
  { name: "Lentil (Masoor)", category: "Pulse", season: "Rabi", n: 20, p: 40, k: 20 },
  { name: "Field Pea", category: "Pulse", season: "Rabi", n: 20, p: 50, k: 20 },
  { name: "Cowpea", category: "Pulse", season: "Kharif", n: 20, p: 40, k: 20 },

  // Oilseeds
  { name: "Groundnut", category: "Oilseed", season: "Kharif", n: 25, p: 50, k: 40 },
  { name: "Soybean", category: "Oilseed", season: "Kharif", n: 30, p: 60, k: 40 },
  { name: "Mustard / Rapeseed", category: "Oilseed", season: "Rabi", n: 80, p: 40, k: 40 },
  { name: "Sunflower", category: "Oilseed", season: "Kharif/Rabi", n: 60, p: 90, k: 60 },
  { name: "Sesame (Til)", category: "Oilseed", season: "Kharif", n: 40, p: 20, k: 20 },
  { name: "Safflower", category: "Oilseed", season: "Rabi", n: 40, p: 40, k: 20 },
  { name: "Castor", category: "Oilseed", season: "Kharif", n: 40, p: 40, k: 20 },
  { name: "Linseed", category: "Oilseed", season: "Rabi", n: 40, p: 20, k: 20 },

  // Commercial / cash crops
  { name: "Sugarcane", category: "Cash crop", season: "Annual", n: 250, p: 115, k: 115 },
  { name: "Cotton", category: "Cash crop", season: "Kharif", n: 100, p: 50, k: 50 },
  { name: "Tobacco", category: "Cash crop", season: "Rabi", n: 60, p: 60, k: 60 },
  { name: "Jute", category: "Cash crop", season: "Kharif", n: 60, p: 30, k: 30 },

  // Vegetables
  { name: "Potato", category: "Vegetable", season: "Rabi", n: 150, p: 80, k: 100 },
  { name: "Tomato", category: "Vegetable", season: "All", n: 120, p: 60, k: 60 },
  { name: "Onion", category: "Vegetable", season: "Rabi", n: 100, p: 50, k: 80 },
  { name: "Brinjal (Eggplant)", category: "Vegetable", season: "All", n: 100, p: 50, k: 50 },
  { name: "Chilli", category: "Vegetable", season: "All", n: 100, p: 50, k: 50 },
  { name: "Cabbage", category: "Vegetable", season: "Rabi", n: 120, p: 60, k: 60 },
  { name: "Cauliflower", category: "Vegetable", season: "Rabi", n: 120, p: 60, k: 60 },
  { name: "Okra (Bhindi)", category: "Vegetable", season: "Kharif/Summer", n: 100, p: 50, k: 50 },
  { name: "Cucumber", category: "Vegetable", season: "Summer", n: 80, p: 50, k: 50 },
  { name: "Garlic", category: "Vegetable", season: "Rabi", n: 100, p: 50, k: 50 },
  { name: "Carrot", category: "Vegetable", season: "Rabi", n: 80, p: 40, k: 60 },
  { name: "Spinach", category: "Vegetable", season: "All", n: 80, p: 40, k: 40 },

  // Fruits
  { name: "Banana", category: "Fruit", season: "Annual", n: 200, p: 100, k: 300 },
  { name: "Mango", category: "Fruit", season: "Perennial", n: 100, p: 50, k: 100 },
  { name: "Grapes", category: "Fruit", season: "Perennial", n: 100, p: 50, k: 100 },
  { name: "Pomegranate", category: "Fruit", season: "Perennial", n: 100, p: 50, k: 50 },
  { name: "Papaya", category: "Fruit", season: "Annual", n: 200, p: 200, k: 250 },
  { name: "Citrus / Orange", category: "Fruit", season: "Perennial", n: 100, p: 50, k: 100 },
  { name: "Guava", category: "Fruit", season: "Perennial", n: 100, p: 40, k: 100 },

  // Spices & plantation
  { name: "Turmeric", category: "Spice", season: "Kharif", n: 100, p: 50, k: 100 },
  { name: "Ginger", category: "Spice", season: "Kharif", n: 75, p: 50, k: 50 },
  { name: "Coriander", category: "Spice", season: "Rabi", n: 40, p: 30, k: 20 },
  { name: "Cumin (Jeera)", category: "Spice", season: "Rabi", n: 30, p: 20, k: 0 },
  { name: "Tea", category: "Plantation", season: "Perennial", n: 120, p: 40, k: 80 },
  { name: "Coffee", category: "Plantation", season: "Perennial", n: 90, p: 60, k: 90 },
];

const BY_NAME = {};
for (const c of CROPS) BY_NAME[c.name.toLowerCase()] = c;

// Find a crop by name (loose match: exact, then partial either direction).
export function getCrop(name) {
  if (!name) return null;
  const key = String(name).trim().toLowerCase();
  if (BY_NAME[key]) return BY_NAME[key];
  return (
    CROPS.find((c) => {
      const cn = c.name.toLowerCase();
      return cn.includes(key) || key.includes(cn.split(" ")[0]);
    }) || null
  );
}

export function cropNames() {
  return CROPS.map((c) => c.name);
}

export function cropsByCategory() {
  const groups = {};
  for (const c of CROPS) {
    (groups[c.category] ||= []).push(c);
  }
  return groups;
}
