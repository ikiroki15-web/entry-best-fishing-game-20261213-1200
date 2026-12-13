// The lake's living catalogue: spots, species, gear, and what a catch is worth.
// Every fish has a home depth, a favourite hour, and a temper when hooked.

export const SPOTS = [
  { id: "reeds", name: "Reed Shallows", hint: "warm, weedy, generous", depth: 0.25, tint: "#7fb069" },
  { id: "channel", name: "Deep Channel", hint: "cold water, heavy fish", depth: 0.85, tint: "#3d7ea6" },
  { id: "dock", name: "Sunken Dock", hint: "shade, snags, surprises", depth: 0.55, tint: "#b08968" },
];

export const SPECIES = [
  { id: "perch", name: "Ember Perch", latin: "Perca favilla", minKg: 0.3, maxKg: 1.6, price: 14,
    depth: 0.3, peakHour: 8, temper: 0.45, body: "#e8a33d", belly: "#f6d9a0", fin: "#c2542b",
    pattern: "bars", note: "Orange fins, five dark bars, first to wake." },
  { id: "trout", name: "Sora Trout", latin: "Salmo sorae", minKg: 0.5, maxKg: 3.4, price: 26,
    depth: 0.55, peakHour: 7, temper: 0.8, body: "#7fa8a0", belly: "#e9e2c8", fin: "#4d7a72",
    pattern: "rainbow", note: "A rose band down the flank, speckled like rain." },
  { id: "carp", name: "Pebble Carp", latin: "Cyprinus lapis", minKg: 1.2, maxKg: 6.5, price: 18,
    depth: 0.35, peakHour: 12, temper: 0.55, body: "#b08d57", belly: "#e6cf9f", fin: "#8a6a3b",
    pattern: "scales", note: "Slow, broad, armoured in river-stone scales." },
  { id: "pike", name: "Moon Pike", latin: "Esox lunae", minKg: 1.0, maxKg: 7.8, price: 34,
    depth: 0.7, peakHour: 17, temper: 1.0, body: "#5d7d5a", belly: "#dfe3c0", fin: "#40583e",
    pattern: "moons", note: "Pale crescents on green; strikes like a closing door." },
  { id: "catfish", name: "Velvet Catfish", latin: "Silurus velum", minKg: 2.0, maxKg: 11.0, price: 30,
    depth: 0.9, peakHour: 18, temper: 0.7, body: "#5a5f7a", belly: "#b9bdd1", fin: "#3e425c",
    pattern: "whiskers", note: "Whiskers first, opinions later. Pulls like a moored boat." },
  { id: "salmon", name: "Crown Salmon", latin: "Salmo corona", minKg: 1.8, maxKg: 8.6, price: 52,
    depth: 0.65, peakHour: 6.5, temper: 1.15, body: "#c97b63", belly: "#f2ddc4", fin: "#96503c",
    pattern: "crown", note: "Dawn only, and it knows it. The ledger's red ink." },
  { id: "eel", name: "Glass Eel", latin: "Anguilla vitrea", minKg: 0.2, maxKg: 0.9, price: 40,
    depth: 0.8, peakHour: 18.5, temper: 0.9, body: "#a8c8c0", belly: "#eef6f0", fin: "#7fa89c",
    pattern: "glass", note: "Nearly transparent; the dock shadow keeps a few." },
  { id: "sturgeon", name: "Lantern Sturgeon", latin: "Acipenser lumen", minKg: 6.0, maxKg: 22.0, price: 95,
    depth: 1.0, peakHour: 17.5, temper: 1.35, body: "#6b7f8c", belly: "#d8dee2", fin: "#48565f",
    pattern: "plates", note: "Bony plates, a lamp-pale belly, older than the dock." },
];

export const GEAR = [
  { id: "rod", name: "Split-Cane Rod", tiers: ["Bamboo Pole", "Split-Cane Rod", "Tournament Blank"],
    prices: [0, 120, 320], blurb: "longer casts, softer landings" },
  { id: "lure", name: "Dawn Lures", tiers: ["Bread Crumb", "Copper Spoon", "Glass Minnow"],
    prices: [0, 90, 260], blurb: "better fish notice you sooner" },
  { id: "line", name: "Braided Line", tiers: ["Twine", "Braided Line", "Silk-Core Line"],
    prices: [0, 80, 240], blurb: "holds more tension before it sings" },
];

// How much a species wants this water right now: depth match, hour match, spot flavour.
export function appetite(species, spot, castDepth, hour, lureTier) {
  const depthFit = Math.max(0, 1 - Math.abs(species.depth - castDepth) * 1.7);
  const hourFit = Math.max(0.12, 1 - Math.abs(species.peakHour - hour) / 7);
  const spotFit = spot.id === "reeds" ? (species.depth < 0.5 ? 1.5 : 0.45)
    : spot.id === "channel" ? (species.depth > 0.6 ? 1.6 : 0.5)
    : (species.id === "eel" || species.id === "catfish" ? 2.1 : 0.85);
  const lureFit = 1 + lureTier * (species.price > 30 ? 0.55 : 0.12);
  return depthFit * depthFit * hourFit * spotFit * lureFit;
}

export function pickSpecies(spot, castDepth, hour, lureTier, rand) {
  let total = 0;
  const weights = SPECIES.map((s) => { const w = appetite(s, spot, castDepth, hour, lureTier); total += w; return w; });
  let roll = rand() * total;
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) return SPECIES[i]; }
  return SPECIES[0];
}

export function rollWeight(species, castDepth, rand) {
  const deepBonus = 0.75 + castDepth * 0.55;
  const skew = Math.pow(rand(), 1.6);
  const kg = species.minKg + (species.maxKg - species.minKg) * skew * deepBonus;
  return Math.round(Math.min(species.maxKg * 1.15, kg) * 10) / 10;
}

export function valueOf(species, kg) {
  const trophy = kg > species.maxKg * 0.8 ? 1.6 : kg > species.maxKg * 0.55 ? 1.25 : 1;
  return Math.max(2, Math.round(species.price * (0.45 + kg / species.maxKg) * trophy));
}

export function gradeOf(species, kg) {
  if (kg > species.maxKg * 0.92) return "LEGEND";
  if (kg > species.maxKg * 0.8) return "TROPHY";
  if (kg > species.maxKg * 0.55) return "FINE";
  if (kg > species.maxKg * 0.3) return "FAIR";
  return "SMALL";
}
