// Fork: the plants of the built-in library (fork-library.ts). Pots, trunks and leaves from boxes, cylinders and
// lofts; a leaf is a loft from the pot's middle out to its tip. Every item is tagged "plant", so the household
// watering alert (a moisture sensor) works on all of them.

import type { PackItem, PackPart } from "./packs.ts";

type Extra = Partial<PackPart>;
const box = (x: number, z: number, w: number, d: number, y: number, h: number, color: string, extra: Extra = {}): PackPart => ({ shape: "box", x, z, w, d, y, h, color, ...extra });
const cyl = (x: number, z: number, w: number, d: number, y: number, h: number, color: string, extra: Extra = {}): PackPart => ({ shape: "cyl", x, z, w, d, y, h, color, ...extra });
const loft = (x: number, z: number, w: number, d: number, y: number, h: number, color: string, top: { tx?: number; tz?: number; tw?: number; td?: number }, extra: Extra = {}): PackPart => ({ shape: "loft", x, z, w, d, y, h, color, ...top, ...extra });

const LEAF = "plant";
const DARK = "#2f6b3a";
const LIGHT = "#6aa84f";
const SOIL = "#3b2a1e";
const TRUNK = "#6b4a32";

/** A round pot: a tapered body (wider at the top) and soil, `h` of the item's height, `w` of its width. */
function pot(h: number, w = 0.55, color = "pot", round = true): PackPart[] {
  return round
    ? [loft(0, 0, w * 0.8, w * 0.8, 0, h, color, { tw: w, td: w }, { edges: "faint" }), cyl(0, 0, w * 0.92, w * 0.92, h - 0.005, 0.005, SOIL)]
    : [loft(0, 0, w * 0.85, w * 0.85, 0, h, color, { tw: w, td: w }, { edges: "faint" }), box(0, 0, w * 0.92, w * 0.92, h - 0.005, 0.005, SOIL)];
}

/**
 * Leaves fanning out from the middle: `n` of them from y0 to y1, their tips `spread` from the middle (a share of the
 * width), each `width` wide at its base and `tip` at its tip; every second one a little lower and in `alt` colour.
 */
function fan(n: number, y0: number, y1: number, spread: number, width: number, tip: number, color = LEAF, alt = DARK, turn = 0): PackPart[] {
  const out: PackPart[] = [];
  for (let k = 0; k < n; k++) {
    const a = turn + (k / n) * Math.PI * 2;
    const low = k % 2 ? 0.85 : 1;
    const tx = Math.cos(a) * spread * low;
    const tz = Math.sin(a) * spread * low;
    const lim = (v: number, w: number) => Math.max(-0.5 + w / 2, Math.min(0.5 - w / 2, v));
    out.push(loft(0, 0, width, width, y0, (y1 - y0) * low, k % 2 ? alt : color, { tx: lim(tx, tip), tz: lim(tz, tip), tw: tip, td: tip }));
  }
  return out;
}

/** A round crown of foliage: stacked discs, widest in the middle. */
function crown(y: number, h: number, w: number, color = LEAF, alt = DARK, x = 0, z = 0): PackPart[] {
  const steps = [0.7, 1, 0.85, 0.5];
  return steps.map((k, i) => cyl(x, z, w * k, w * k, y + (h / steps.length) * i, h / steps.length, i % 2 ? alt : color));
}

type Plant = Omit<PackItem, "name" | "group"> & { en: string; de: string };

const PLANT_LIST: Plant[] = [
  { id: "monstera", en: "Monstera", de: "Monstera", size: [0.9, 0.9, 1.2], room: ["living", "office", "bedroom"], tags: ["swiss cheese plant", "fensterblatt"], parts: [...pot(0.25, 0.4), ...fan(9, 0.24, 1, 0.42, 0.05, 0.3, LEAF, DARK)] },
  { id: "snake_plant", en: "Snake plant", de: "Bogenhanf", size: [0.35, 0.35, 0.9], room: ["living", "bedroom", "office", "hall"], tags: ["sansevieria"], parts: [...pot(0.3, 0.8, "pot", false), ...fan(10, 0.29, 1, 0.22, 0.12, 0.05, DARK, LIGHT)] },
  { id: "fiddle_leaf_fig", en: "Fiddle leaf fig", de: "Geigenfeige", size: [0.6, 0.6, 1.8], room: ["living", "office"], tags: ["ficus lyrata", "fig"], parts: [...pot(0.16, 0.5), cyl(0, 0, 0.06, 0.06, 0.16, 0.5, TRUNK), ...crown(0.45, 0.55, 0.8, DARK, LEAF), ...fan(6, 0.6, 0.9, 0.38, 0.06, 0.18, LEAF, DARK)] },
  { id: "olive_tree", en: "Olive tree in pot", de: "Olivenbaum im Topf", size: [0.8, 0.8, 1.7], room: ["living", "garden", "dining"], tags: ["olive"], parts: [...pot(0.22, 0.55, "#b9a48a"), cyl(0, 0, 0.07, 0.07, 0.22, 0.45, TRUNK), ...crown(0.55, 0.45, 0.95, "#7d9a6a", "#5f7f52")] },
  { id: "areca_palm", en: "Areca palm", de: "Goldfruchtpalme", size: [1.0, 1.0, 1.7], room: ["living", "office", "bedroom"], tags: ["palm", "dypsis"], parts: [...pot(0.18, 0.4), ...fan(12, 0.17, 1, 0.48, 0.04, 0.08, LIGHT, LEAF, 0.2)] },
  { id: "kentia_palm", en: "Kentia palm", de: "Kentiapalme", size: [1.1, 1.1, 2.0], room: ["living", "hall"], tags: ["palm", "howea"], parts: [...pot(0.15, 0.38, "dark"), ...[0, 1, 2].map((k) => cyl(0.04 * (k - 1), 0, 0.04, 0.04, 0.15, 0.35 + k * 0.1, TRUNK)), ...fan(9, 0.45, 1, 0.48, 0.04, 0.1, DARK, LEAF, 0.4)] },
  { id: "bird_of_paradise", en: "Bird of paradise", de: "Strelitzie", size: [0.9, 0.9, 1.6], room: ["living"], tags: ["strelitzia"], parts: [...pot(0.2, 0.45), ...fan(8, 0.19, 1, 0.44, 0.05, 0.22, DARK, LEAF), box(0.08, 0.1, 0.06, 0.04, 0.7, 0.06, "#ff8a3d")] },
  { id: "rubber_plant", en: "Rubber plant", de: "Gummibaum", size: [0.6, 0.6, 1.4], room: ["living", "office"], tags: ["ficus elastica", "rubber"], parts: [...pot(0.2, 0.5), cyl(0, 0, 0.05, 0.05, 0.2, 0.75, TRUNK), ...[0.35, 0.5, 0.65, 0.8].flatMap((y, i) => fan(4, y, y + 0.14, 0.3, 0.04, 0.16, "#244d2c", DARK, i * 0.6))] },
  { id: "peace_lily", en: "Peace lily", de: "Einblatt", size: [0.5, 0.5, 0.65], room: ["living", "bedroom", "bath", "office"], tags: ["spathiphyllum", "lily"], parts: [...pot(0.3, 0.6), ...fan(8, 0.29, 0.9, 0.4, 0.06, 0.16, DARK, LEAF), ...[0, 2, 4].map((k) => box(Math.cos(k) * 0.15, Math.sin(k) * 0.15, 0.05, 0.03, 0.85, 0.15, "#f3f3ea"))] },
  { id: "zz_plant", en: "ZZ plant", de: "Glücksfeder", size: [0.5, 0.5, 0.8], room: ["living", "office", "hall", "bedroom"], tags: ["zamioculcas"], parts: [...pot(0.3, 0.6, "white"), ...fan(7, 0.29, 1, 0.42, 0.05, 0.12, "#1f4d2a", DARK)] },
  { id: "yucca", en: "Yucca", de: "Yucca-Palme", size: [0.7, 0.7, 1.7], room: ["living", "hall"], tags: ["palm lily"], parts: [...pot(0.18, 0.45), cyl(0, 0, 0.08, 0.08, 0.18, 0.5, TRUNK), cyl(0.12, 0.05, 0.06, 0.06, 0.18, 0.65, TRUNK), ...fan(10, 0.62, 1, 0.42, 0.04, 0.06, LEAF, DARK)] },
  { id: "ficus_tree", en: "Weeping fig (ficus)", de: "Birkenfeige (Ficus)", size: [0.9, 0.9, 1.9], room: ["living", "office", "hall"], tags: ["ficus benjamina", "fig"], parts: [...pot(0.15, 0.4), cyl(0, 0, 0.06, 0.06, 0.15, 0.4, TRUNK), ...crown(0.45, 0.55, 1, LIGHT, LEAF)] },
  { id: "philodendron_pole", en: "Philodendron on moss pole", de: "Philodendron am Moosstab", size: [0.5, 0.5, 1.3], room: ["living", "office", "bedroom"], tags: ["philodendron", "climber"], parts: [...pot(0.22, 0.6), cyl(0, 0, 0.12, 0.12, 0.22, 0.75, "#5a4a32"), ...[0.3, 0.45, 0.6, 0.75].flatMap((y, i) => fan(3, y, y + 0.15, 0.4, 0.06, 0.22, i % 2 ? LEAF : DARK, LEAF, i))] },
  { id: "bamboo_planter", en: "Bamboo in planter", de: "Bambus im Pflanzkasten", size: [1.0, 0.35, 2.0], room: ["living", "garden", "office"], tags: ["bamboo", "privacy"], parts: [box(0, 0, 1, 1, 0, 0.2, "dark", { edges: "faint" }), box(0, 0, 0.94, 0.9, 0.195, 0.005, SOIL), ...[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => cyl(x, (i % 2) * 0.2 - 0.1, 0.03, 0.08, 0.2, 0.7 + (i % 3) * 0.04, "#8aa64a")), ...[-0.35, 0, 0.35].flatMap((x) => crown(0.7, 0.3, 0.3, LIGHT, LEAF, x, 0))] },
  { id: "cactus_tall", en: "Tall cactus", de: "Säulenkaktus", size: [0.5, 0.4, 1.4], room: ["living", "office"], tags: ["cactus", "kaktus"], parts: [...pot(0.18, 0.6, "#c8956b"), cyl(0, 0, 0.3, 0.38, 0.18, 0.8, LEAF), cyl(0, 0, 0.26, 0.32, 0.98, 0.02, LEAF), cyl(-0.28, 0, 0.12, 0.16, 0.45, 0.35, LEAF), box(-0.17, 0, 0.12, 0.12, 0.42, 0.06, LEAF), cyl(0.27, 0, 0.12, 0.16, 0.55, 0.28, DARK), box(0.16, 0, 0.12, 0.12, 0.52, 0.06, DARK)] },
  { id: "succulent_bowl", en: "Succulent bowl", de: "Sukkulenten-Schale", size: [0.3, 0.3, 0.14], room: ["living", "office", "kitchen"], tags: ["succulent", "echeveria", "cactus"], mount: "surface", parts: [loft(0, 0, 0.8, 0.8, 0, 0.45, "white", { tw: 1, td: 1 }, { edges: "faint" }), ...[[-0.2, -0.15], [0.18, -0.1], [0, 0.2], [-0.15, 0.22], [0.22, 0.2]].map(([x, z], i) => loft(x, z, 0.3, 0.3, 0.45, 0.4 + (i % 2) * 0.15, i % 2 ? "#7fb08a" : "#5f9a78", { tw: 0.12, td: 0.12 }))] },
  { id: "aloe_vera", en: "Aloe vera", de: "Aloe vera", size: [0.35, 0.35, 0.5], room: ["kitchen", "bath", "living"], tags: ["aloe", "succulent"], mount: "surface", parts: [...pot(0.35, 0.7, "#c8956b"), ...fan(8, 0.34, 1, 0.42, 0.1, 0.03, "#6f9f78", "#5c8a66")] },
  { id: "orchid", en: "Orchid", de: "Orchidee", size: [0.25, 0.2, 0.55], room: ["living", "bedroom", "bath", "office"], tags: ["orchid", "phalaenopsis", "flower"], mount: "surface", parts: [cyl(0, 0, 0.6, 0.75, 0, 0.25, "white", { edges: "faint" }), ...fan(4, 0.24, 0.35, 0.4, 0.15, 0.2, DARK, LEAF), cyl(0.05, 0, 0.03, 0.04, 0.25, 0.6, "#4a6a3a"), ...[0.55, 0.65, 0.75, 0.85].map((y, i) => box(0.05 + i * 0.07, 0.1, 0.2, 0.2, y, 0.1, i % 2 ? "#e48fc0" : "#f3c6e0"))] },
  { id: "bonsai", en: "Bonsai", de: "Bonsai", size: [0.4, 0.3, 0.4], room: ["living", "office"], tags: ["bonsai", "tree"], mount: "surface", parts: [box(0, 0, 1, 1, 0, 0.15, "#5a3d2b", { edges: "faint" }), cyl(-0.05, 0, 0.12, 0.16, 0.15, 0.35, TRUNK), box(0.05, 0, 0.3, 0.1, 0.45, 0.06, TRUNK), ...crown(0.5, 0.35, 0.55, DARK, LEAF, 0.12, 0), ...crown(0.62, 0.3, 0.4, LEAF, DARK, -0.22, 0.05)] },
  { id: "herb_box", en: "Kitchen herb box", de: "Kräuterkasten", size: [0.6, 0.18, 0.3], room: ["kitchen"], tags: ["herbs", "basil", "kräuter", "windowsill"], mount: "surface", parts: [box(0, 0, 1, 1, 0, 0.4, "white", { edges: "faint" }), box(0, 0, 0.95, 0.9, 0.395, 0.005, SOIL), ...crown(0.4, 0.5, 0.28, LIGHT, LEAF, -0.33, 0), ...crown(0.4, 0.6, 0.28, "#4f8f45", DARK, 0, 0), ...crown(0.4, 0.45, 0.28, "#8fb86a", LIGHT, 0.33, 0)] },
  { id: "pothos_hanging", en: "Hanging pothos", de: "Efeutute (hängend)", size: [0.45, 0.45, 0.9], room: ["living", "kitchen", "bedroom", "office"], tags: ["pothos", "ivy", "efeu", "hanging"], mount: "ceiling", parts: [cyl(0, 0, 0.01, 0.01, 0.7, 0.3, "metal"), loft(0, 0, 0.45, 0.45, 0.5, 0.2, "white", { tw: 0.55, td: 0.55 }, { edges: "faint" }), ...crown(0.6, 0.15, 0.7, LEAF, DARK), ...[0, 1, 2, 3, 4, 5].map((k) => box(Math.cos(k) * 0.3, Math.sin(k) * 0.3, 0.06, 0.06, 0.05 + (k % 3) * 0.1, 0.55 - (k % 3) * 0.1, k % 2 ? LEAF : DARK))] },
  { id: "pampas_vase", en: "Pampas grass in vase", de: "Pampasgras in Vase", size: [0.5, 0.5, 1.3], room: ["living", "bedroom", "hall"], tags: ["pampas", "dried flowers", "deco plant"], parts: [loft(0, 0, 0.3, 0.3, 0, 0.35, "#e8e1d4", { tw: 0.18, td: 0.18 }, { edges: "faint" }), ...fan(7, 0.34, 1, 0.38, 0.02, 0.12, "#e6d3b0", "#d9c39a")] },
  { id: "lemon_tree", en: "Lemon tree in pot", de: "Zitronenbaum im Topf", size: [0.8, 0.8, 1.6], room: ["living", "garden", "dining"], tags: ["citrus", "lemon", "fruit tree"], parts: [...pot(0.22, 0.55, "#c8956b"), cyl(0, 0, 0.06, 0.06, 0.22, 0.4, TRUNK), ...crown(0.5, 0.5, 0.95, DARK, LEAF), ...[[-0.3, 0.1], [0.25, -0.2], [0.1, 0.35], [-0.1, -0.33]].map(([x, z]) => cyl(x, z, 0.07, 0.07, 0.62, 0.06, "#f2d03b"))] },
  { id: "lavender_planter", en: "Lavender planter", de: "Lavendel im Kasten", size: [0.8, 0.25, 0.5], room: ["garden"], tags: ["lavender", "lavendel", "balcony", "flower"], parts: [box(0, 0, 1, 1, 0, 0.4, "#b9a48a", { edges: "faint" }), ...[-0.35, -0.12, 0.12, 0.35].flatMap((x) => [...crown(0.38, 0.35, 0.22, "#6f8f6a", "#5d7d5a", x, 0), cyl(x, 0, 0.16, 0.5, 0.72, 0.28, "#9b7fc7")])] },
  { id: "boxwood_ball", en: "Boxwood ball (topiary)", de: "Buchskugel", size: [0.6, 0.6, 0.85], room: ["garden", "hall"], tags: ["boxwood", "buchs", "topiary", "shrub"], parts: [...pot(0.3, 0.7, "dark", false), cyl(0, 0, 0.6, 0.6, 0.32, 0.08, DARK), cyl(0, 0, 0.85, 0.85, 0.4, 0.12, LEAF), cyl(0, 0, 0.95, 0.95, 0.52, 0.2, DARK), cyl(0, 0, 0.85, 0.85, 0.72, 0.14, LEAF), cyl(0, 0, 0.55, 0.55, 0.86, 0.14, DARK)] },
  { id: "raised_bed", en: "Raised garden bed", de: "Hochbeet", size: [1.6, 0.8, 0.85], room: ["garden"], tags: ["vegetables", "gemüse", "hochbeet", "garden bed"], parts: [box(0, 0, 1, 1, 0, 0.72, "wood", { edges: true }), box(0, 0, 0.94, 0.9, 0.715, 0.005, SOIL), ...[-0.33, 0, 0.33].flatMap((x, i) => [...crown(0.72, 0.18 + i * 0.03, 0.22, LIGHT, LEAF, x, -0.2), ...crown(0.72, 0.22, 0.2, DARK, LEAF, x, 0.2)]), cyl(0.33, 0.2, 0.08, 0.16, 0.9, 0.06, "#e0482f")] },
  { id: "hedge_planter", en: "Hedge planter", de: "Pflanzkasten mit Hecke", size: [1.2, 0.4, 1.3], room: ["garden"], tags: ["hedge", "hecke", "privacy", "shrub"], parts: [box(0, 0, 1, 1, 0, 0.3, "dark", { edges: "faint" }), box(0, 0, 0.95, 0.85, 0.3, 0.5, DARK), box(0, 0, 0.92, 0.8, 0.8, 0.2, LEAF)] },
  { id: "green_wall", en: "Living green wall", de: "Grüne Pflanzenwand", size: [1.6, 0.15, 1.2], room: ["living", "office", "hall"], tags: ["vertical garden", "moss wall", "living wall"], mount: "wall", wall_y: 0.8, parts: [box(0, -0.3, 1, 0.4, 0, 1, "dark", { edges: "faint" }), ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4].map((c) => box(-0.4 + c * 0.2, 0.15, 0.2, 0.7, r * 0.25, 0.25, (r + c) % 3 === 0 ? LIGHT : (r + c) % 3 === 1 ? LEAF : DARK)))] },
  { id: "hanging_basket", en: "Hanging flower basket", de: "Blumenampel", size: [0.45, 0.45, 0.6], room: ["garden"], tags: ["flower", "blumen", "basket", "petunia", "hanging"], mount: "wall", wall_y: 1.6, parts: [cyl(0, 0, 0.01, 0.01, 0.6, 0.4, "metal"), loft(0, 0, 0.4, 0.4, 0.2, 0.25, "#6b4a32", { tw: 0.6, td: 0.6 }), ...crown(0.35, 0.25, 0.85, LEAF, DARK), ...[[-0.3, 0], [0.3, 0], [0, 0.3], [0, -0.3], [0.2, 0.2]].map(([x, z], i) => cyl(x, z, 0.12, 0.12, 0.45 - (i % 2) * 0.25, 0.1, i % 2 ? "#e0577d" : "#f2a33b"))] },
  { id: "flower_pot_tulips", en: "Tulips in pot", de: "Tulpen im Topf", size: [0.3, 0.3, 0.45], room: ["living", "kitchen", "dining", "garden"], tags: ["tulip", "tulpen", "flower", "spring"], mount: "surface", parts: [...pot(0.35, 0.7, "#c8956b"), ...fan(6, 0.34, 0.7, 0.3, 0.06, 0.1, LEAF, DARK), ...[[0, 0], [-0.12, 0.08], [0.12, -0.06], [0.05, 0.14]].flatMap(([x, z], i) => [cyl(x, z, 0.02, 0.02, 0.35, 0.5, LEAF), loft(x, z, 0.08, 0.08, 0.83, 0.12, i % 2 ? "#e0482f" : "#f2c14b", { tw: 0.12, td: 0.12 })])] },
  { id: "fern", en: "Boston fern", de: "Schwertfarn", size: [0.7, 0.7, 0.7], room: ["bath", "living", "bedroom"], tags: ["fern", "farn", "nephrolepis"], parts: [...pot(0.35, 0.45), ...fan(14, 0.34, 0.75, 0.48, 0.03, 0.12, LIGHT, LEAF, 0.1), ...fan(7, 0.34, 1, 0.3, 0.03, 0.1, LEAF, LIGHT, 0.5)] },
];

// ---------------------------------------------------------------- more natural leaves, and variegated plants

const CREAM = "#efe8c8";
const WHITE_V = "#f4f4ee";
const PINK = "#e68aa8";
const YELLOW = "#e3cf4a";
const RED = "#b8322d";
const PURPLE = "#6b3a6e";
const SILVER = "#c8d3cf";
const LIME = "#a8cf4a";

const lim = (v: number, w: number) => Math.max(-0.5 + w / 2, Math.min(0.5 - w / 2, v));

/**
 * An arching leaf (closer to a real one than a straight blade): from the middle it rises to `rise` above `y0`, `bend`
 * of its reach out, and bends down again by `drop` to its tip at `reach` (shares of the width). `width` is its widest
 * part; a `vein` colour runs along its top – a variegated stripe, a pink midrib, a cream edge.
 */
function arch(a: number, reach: number, y0: number, rise: number, drop: number, width: number, color: string, vein?: string, veinShare = 0.45, bend = 0.6): PackPart[] {
  const mx = Math.cos(a) * reach * bend;
  const mz = Math.sin(a) * reach * bend;
  const tip = Math.max(0.01, width * 0.25);
  const tx = lim(Math.cos(a) * reach, tip);
  const tz = lim(Math.sin(a) * reach, tip);
  const base = Math.max(0.01, width * 0.3);
  const top = Math.min(1, y0 + rise);
  const fall = Math.min(drop, top - 0.001);
  const leaf = (w: number, c: string, lift: number): PackPart[] => [
    loft(0, 0, base * (w / width), base * (w / width), y0 + lift, top - y0, c, { tx: lim(mx, w), tz: lim(mz, w), tw: w, td: w }),
    loft(tx, tz, tip * (w / width), tip * (w / width), top - fall + lift, Math.max(0.001, fall - lift), c, { tx: lim(mx, w), tz: lim(mz, w), tw: w, td: w }),
  ];
  return vein ? [...leaf(width, color, 0), ...leaf(width * veinShare, vein, 0.004)] : leaf(width, color, 0);
}

/** `n` arching leaves around the middle, each turned a little further; `colors` cycle, `veins` likewise (or none). */
function rosette(n: number, reach: number, y0: number, rise: number, drop: number, width: number, colors: string[], veins: (string | undefined)[] = [], turn = 0, jitter = 0.18): PackPart[] {
  const out: PackPart[] = [];
  for (let k = 0; k < n; k++) {
    const a = turn + (k / n) * Math.PI * 2;
    // some leaves shorter and lower, so the plant does not look combed
    const s = 1 - jitter * ((k * 7) % 3) / 2;
    out.push(...arch(a, reach * s, y0, rise * s, drop * s, width, colors[k % colors.length], veins.length ? veins[k % veins.length] : undefined));
  }
  return out;
}

/** Stems from the pot up to a leaf each, at `heights`, turning round the plant. */
function stems(heights: number[], reach: number, color: string): PackPart[] {
  return heights.map((h, k) => {
    const a = k * 2.4;
    return loft(0, 0, 0.03, 0.03, 0.2, h - 0.2, color, { tx: lim(Math.cos(a) * reach, 0.03), tz: lim(Math.sin(a) * reach, 0.03), tw: 0.02, td: 0.02 });
  });
}

const PLANT_LIST2: Plant[] = [
  { id: "monstera_variegata", en: "Variegated monstera (Thai Constellation)", de: "Panaschierte Monstera (Thai Constellation)", size: [1.0, 1.0, 1.3], room: ["living", "office", "bedroom"], tags: ["variegated", "panaschiert", "monstera", "albo"], parts: [...pot(0.22, 0.38), ...stems([0.55, 0.7, 0.85, 0.6, 0.75], 0.25, LEAF), ...rosette(7, 0.46, 0.4, 0.45, 0.2, 0.3, [LEAF, DARK, LEAF], [CREAM, undefined, WHITE_V], 0.3)] },
  { id: "pothos_marble", en: "Marble Queen pothos (trailing)", de: "Efeutute 'Marble Queen' (hängend)", size: [0.5, 0.5, 0.6], room: ["living", "kitchen", "office", "bedroom"], tags: ["variegated", "pothos", "ivy", "efeu", "marble queen", "trailing"], mount: "surface", parts: [loft(0, 0, 0.42, 0.42, 0.45, 0.25, "white", { tw: 0.5, td: 0.5 }, { edges: "faint" }), ...rosette(8, 0.48, 0.7, 0.12, 0.65, 0.16, [LEAF, LIGHT], [CREAM, WHITE_V], 0.2, 0.3)] },
  { id: "spider_plant", en: "Spider plant (variegated)", de: "Grünlilie (panaschiert)", size: [0.6, 0.6, 0.55], room: ["living", "kitchen", "bath", "bedroom"], tags: ["variegated", "spider plant", "chlorophytum", "grünlilie"], parts: [...pot(0.35, 0.45), ...rosette(16, 0.48, 0.34, 0.5, 0.35, 0.05, [LIGHT, LEAF], [WHITE_V, CREAM], 0.1)] },
  { id: "snake_plant_laurentii", en: "Snake plant 'Laurentii' (yellow edges)", de: "Bogenhanf 'Laurentii' (gelber Rand)", size: [0.35, 0.35, 0.95], room: ["living", "bedroom", "office", "hall"], tags: ["variegated", "sansevieria", "laurentii"], parts: [...pot(0.28, 0.8, "pot", false), ...fan(9, 0.27, 0.93, 0.19, 0.13, 0.05, YELLOW, YELLOW), ...fan(9, 0.27, 1, 0.2, 0.12, 0.05, DARK, "#3e6b3a")] },
  { id: "calathea", en: "Calathea (prayer plant)", de: "Korbmarante (Calathea)", size: [0.6, 0.6, 0.7], room: ["living", "bedroom", "bath", "office"], tags: ["calathea", "prayer plant", "maranta", "variegated"], parts: [...pot(0.3, 0.45), ...rosette(9, 0.42, 0.3, 0.55, 0.15, 0.22, ["#2e5a3a", "#3d6e45"], [PINK, "#9fc28a"], 0.4)] },
  { id: "croton", en: "Croton (red and yellow leaves)", de: "Wunderstrauch (Croton)", size: [0.6, 0.6, 0.9], room: ["living", "office"], tags: ["croton", "codiaeum", "variegated", "colourful"], parts: [...pot(0.25, 0.42), cyl(0, 0, 0.05, 0.05, 0.25, 0.4, TRUNK), ...rosette(7, 0.4, 0.55, 0.3, 0.2, 0.17, [RED, DARK, "#d9771f", LEAF], [YELLOW, RED, YELLOW, YELLOW], 0.1), ...rosette(5, 0.3, 0.4, 0.3, 0.15, 0.17, [DARK, RED], [YELLOW, "#e0482f"], 0.7)] },
  { id: "caladium", en: "Caladium (pink and white)", de: "Buntblatt (Caladium)", size: [0.55, 0.55, 0.6], room: ["living", "bedroom", "garden"], tags: ["caladium", "elephant ear", "variegated", "pink"], parts: [...pot(0.3, 0.45), ...stems([0.6, 0.7, 0.8, 0.65], 0.25, PINK), ...rosette(6, 0.42, 0.5, 0.35, 0.15, 0.28, [PINK, WHITE_V, "#f0b6c8"], [LEAF, PINK, LEAF], 0.2)] },
  { id: "dracaena_marginata", en: "Dragon tree (red-edged)", de: "Drachenbaum (rot gerandet)", size: [0.7, 0.7, 1.7], room: ["living", "hall", "office"], tags: ["dracaena", "marginata", "dragon tree", "variegated"], parts: [...pot(0.16, 0.4), cyl(0, 0, 0.04, 0.04, 0.16, 0.6, TRUNK), cyl(-0.1, 0.05, 0.035, 0.035, 0.16, 0.45, TRUNK), cyl(0.12, -0.05, 0.035, 0.035, 0.16, 0.5, TRUNK), ...rosette(12, 0.3, 0.76, 0.2, 0.12, 0.05, [DARK, LEAF], [RED, "#c0505a"], 0.1), ...rosette(9, 0.24, 0.6, 0.16, 0.1, 0.05, [DARK], [RED], 0.5)] },
  { id: "dieffenbachia", en: "Dieffenbachia (cream centres)", de: "Dieffenbachie", size: [0.6, 0.6, 1.0], room: ["living", "office"], tags: ["dieffenbachia", "dumb cane", "variegated"], parts: [...pot(0.25, 0.42), cyl(0, 0, 0.06, 0.06, 0.25, 0.45, "#7f9a5a"), ...rosette(8, 0.42, 0.55, 0.3, 0.2, 0.24, [LEAF, LIGHT], [CREAM, "#e8f0c0"], 0.3)] },
  { id: "aglaonema_pink", en: "Aglaonema 'Pink Valentine'", de: "Kolbenfaden 'Pink Valentine'", size: [0.5, 0.5, 0.6], room: ["living", "bedroom", "office"], tags: ["aglaonema", "chinese evergreen", "pink", "variegated"], parts: [...pot(0.32, 0.5, "white"), ...rosette(9, 0.42, 0.3, 0.5, 0.15, 0.2, [PINK, "#d46a8f"], [LEAF, "#f5c2d2"], 0.2)] },
  { id: "tradescantia", en: "Tradescantia zebrina (hanging)", de: "Zebrakraut (hängend)", size: [0.45, 0.45, 0.6], room: ["living", "bedroom", "kitchen"], tags: ["tradescantia", "wandering dude", "zebrina", "purple", "variegated", "hanging"], mount: "ceiling", parts: [cyl(0, 0, 0.01, 0.01, 0.75, 0.25, "metal"), loft(0, 0, 0.42, 0.42, 0.55, 0.2, "white", { tw: 0.52, td: 0.52 }, { edges: "faint" }), ...rosette(10, 0.48, 0.72, 0.06, 0.7, 0.14, [PURPLE, "#4f2f5a"], [SILVER, "#9fb0aa"], 0.2, 0.35)] },
  { id: "fittonia", en: "Nerve plant (Fittonia)", de: "Silbernetzblatt (Fittonia)", size: [0.2, 0.2, 0.2], room: ["bath", "living", "office"], tags: ["fittonia", "nerve plant", "terrarium", "variegated"], mount: "surface", parts: [...pot(0.4, 0.75, "white"), ...rosette(10, 0.45, 0.38, 0.35, 0.2, 0.28, [DARK, "#3f6b3a"], [WHITE_V, PINK], 0.3)] },
  { id: "syngonium_pink", en: "Arrowhead plant (pink)", de: "Purpurtute (rosa)", size: [0.45, 0.45, 0.55], room: ["living", "bedroom", "office"], tags: ["syngonium", "arrowhead", "pink", "variegated"], parts: [...pot(0.32, 0.5), ...stems([0.55, 0.65, 0.75], 0.2, "#b7898f"), ...rosette(8, 0.44, 0.35, 0.45, 0.15, 0.24, ["#e6a0b5", LIGHT], [LEAF, PINK], 0.4)] },
  { id: "ficus_tineke", en: "Variegated rubber plant (Tineke)", de: "Panaschierter Gummibaum (Tineke)", size: [0.6, 0.6, 1.4], room: ["living", "office"], tags: ["ficus elastica", "tineke", "rubber", "variegated"], parts: [...pot(0.2, 0.48), cyl(0, 0, 0.05, 0.05, 0.2, 0.7, "#a87070"), ...[0.4, 0.55, 0.7, 0.82].flatMap((y, i) => rosette(4, 0.32, y, 0.12, 0.06, 0.2, ["#6b9a5a", "#4f7f45"], [CREAM, PINK], i * 0.8, 0.1))] },
  { id: "pilea", en: "Chinese money plant (Pilea)", de: "Ufopflanze (Pilea)", size: [0.35, 0.35, 0.4], room: ["living", "kitchen", "office"], tags: ["pilea", "money plant", "ufo"], mount: "surface", parts: [...pot(0.35, 0.55, "white"), ...stems([0.6, 0.7, 0.8, 0.9, 0.65, 0.75, 0.85], 0.35, LEAF), ...[0.6, 0.7, 0.8, 0.9, 0.65, 0.75, 0.85].map((h, k) => cyl(lim(Math.cos(k * 2.4) * 0.35, 0.22), lim(Math.sin(k * 2.4) * 0.35, 0.22), 0.22, 0.22, h, 0.03, k % 2 ? LEAF : LIGHT))] },
  { id: "string_of_pearls", en: "String of pearls (hanging)", de: "Erbsenpflanze (hängend)", size: [0.35, 0.35, 0.7], room: ["living", "bedroom", "kitchen"], tags: ["string of pearls", "senecio", "succulent", "hanging"], mount: "ceiling", parts: [cyl(0, 0, 0.01, 0.01, 0.75, 0.25, "metal"), loft(0, 0, 0.5, 0.5, 0.6, 0.15, "#c8956b", { tw: 0.65, td: 0.65 }), ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => { const a = k * 0.8; const x = Math.cos(a) * 0.3; const z = Math.sin(a) * 0.3; const len = 0.25 + (k % 3) * 0.12; return [0, 1, 2, 3].map((j) => cyl(x, z, 0.07, 0.07, 0.6 - len * (j / 3), 0.04, j % 2 ? "#7fb08a" : "#6aa07a")); })] },
  { id: "song_of_india", en: "Song of India (yellow-edged)", de: "Dracaena reflexa 'Song of India'", size: [0.7, 0.7, 1.3], room: ["living", "office"], tags: ["dracaena", "reflexa", "song of india", "variegated"], parts: [...pot(0.2, 0.45), cyl(0, 0, 0.04, 0.04, 0.2, 0.5, TRUNK), cyl(0.1, 0, 0.035, 0.035, 0.2, 0.35, TRUNK), ...rosette(10, 0.36, 0.68, 0.18, 0.15, 0.08, [LEAF, LIGHT], [YELLOW, LIME], 0.2), ...rosette(8, 0.3, 0.5, 0.16, 0.12, 0.08, [LEAF], [YELLOW], 0.6)] },
  { id: "begonia_maculata", en: "Polka dot begonia", de: "Forellenbegonie", size: [0.5, 0.5, 0.75], room: ["living", "bedroom", "office"], tags: ["begonia", "maculata", "polka dot", "variegated"], parts: [...pot(0.28, 0.45, "white"), cyl(0, 0, 0.04, 0.04, 0.28, 0.4, "#7a4a4a"), ...rosette(8, 0.42, 0.48, 0.3, 0.2, 0.2, ["#2f4a3a", "#35523f"], [SILVER, WHITE_V], 0.2, 0.15)] },
  { id: "coleus", en: "Coleus (burgundy and lime)", de: "Buntnessel (Coleus)", size: [0.45, 0.45, 0.55], room: ["living", "garden"], tags: ["coleus", "buntnessel", "colourful", "variegated"], parts: [...pot(0.3, 0.5, "#c8956b"), ...rosette(10, 0.44, 0.3, 0.45, 0.12, 0.2, ["#6b1f3a", LIME, "#8a2a4a"], [LIME, "#6b1f3a", "#d24a7a"], 0.3)] },
  { id: "philodendron_pink_princess", en: "Philodendron 'Pink Princess'", de: "Philodendron 'Pink Princess'", size: [0.55, 0.55, 0.9], room: ["living", "office", "bedroom"], tags: ["philodendron", "pink princess", "variegated", "pink"], parts: [...pot(0.25, 0.45), ...stems([0.5, 0.6, 0.72, 0.85], 0.22, "#5a2a3a"), ...rosette(7, 0.44, 0.45, 0.4, 0.15, 0.24, ["#2a1f2a", "#3a2a35"], [PINK, "#f0a0c0"], 0.3)] },
  { id: "alocasia", en: "Alocasia (elephant ear)", de: "Pfeilblatt (Alocasia)", size: [0.7, 0.7, 1.2], room: ["living", "office"], tags: ["alocasia", "elephant ear", "polly", "variegated"], parts: [...pot(0.2, 0.42, "dark"), ...stems([0.6, 0.75, 0.9, 0.7], 0.25, "#6f8f4a"), ...rosette(5, 0.44, 0.6, 0.35, 0.2, 0.3, ["#1f3a2a", "#244d32"], [WHITE_V, SILVER], 0.5, 0.15)] },
  { id: "banana_plant", en: "Banana plant", de: "Bananenpflanze", size: [1.2, 1.2, 2.0], room: ["living", "garden"], tags: ["banana", "musa", "tropical"], parts: [...pot(0.15, 0.35), cyl(0, 0, 0.1, 0.1, 0.15, 0.4, "#8aa64a"), ...rosette(7, 0.48, 0.5, 0.45, 0.3, 0.2, [LIGHT, LEAF], [LIME, undefined], 0.2, 0.12)] },
  { id: "majesty_palm", en: "Majesty palm", de: "Majestätische Palme", size: [1.1, 1.1, 1.8], room: ["living", "hall"], tags: ["palm", "ravenea", "majesty"], parts: [...pot(0.16, 0.38), ...stems([0.4, 0.45, 0.5, 0.42, 0.48], 0.12, "#6f8f4a"), ...rosette(14, 0.48, 0.4, 0.55, 0.35, 0.06, [LEAF, DARK, LIGHT], [], 0.15, 0.25)] },
  { id: "hosta", en: "Hosta (cream-edged, outdoor)", de: "Funkie (cremeweiß gerandet)", size: [0.7, 0.7, 0.5], room: ["garden"], tags: ["hosta", "funkie", "shade", "variegated"], parts: [cyl(0, 0, 0.6, 0.6, 0, 0.08, SOIL), ...rosette(12, 0.48, 0.05, 0.55, 0.25, 0.26, ["#6f9a8a", "#5f8a7a"], [CREAM, CREAM], 0.1, 0.25)] },
  { id: "japanese_maple", en: "Japanese maple in pot", de: "Fächerahorn im Topf", size: [0.9, 0.9, 1.5], room: ["garden", "living"], tags: ["maple", "acer", "ahorn", "red", "tree"], parts: [...pot(0.2, 0.5, "dark"), cyl(0, 0, 0.05, 0.05, 0.2, 0.35, TRUNK), cyl(0.1, 0, 0.03, 0.03, 0.4, 0.2, TRUNK), ...crown(0.5, 0.45, 0.95, "#a8282d", "#c4382a"), ...crown(0.65, 0.3, 0.6, "#d9502a", RED, 0.15, 0.1)] },
  { id: "hydrangea", en: "Hydrangea (blue)", de: "Hortensie (blau)", size: [0.8, 0.8, 0.9], room: ["garden"], tags: ["hydrangea", "hortensie", "flower", "shrub"], parts: [...pot(0.25, 0.5, "#b9a48a"), ...crown(0.25, 0.45, 0.95, DARK, LEAF), ...[[-0.25, -0.15], [0.22, -0.2], [0, 0.25], [-0.25, 0.2], [0.25, 0.18], [0, -0.05]].map(([x, z], i) => cyl(x, z, 0.24, 0.24, 0.62 + (i % 2) * 0.08, 0.16, i % 2 ? "#6f8fd9" : "#9a7fd9"))] },
  { id: "rose_bush", en: "Rose bush", de: "Rosenstrauch", size: [0.7, 0.7, 0.9], room: ["garden"], tags: ["rose", "rosen", "flower", "shrub"], parts: [cyl(0, 0, 0.5, 0.5, 0, 0.06, SOIL), ...crown(0.05, 0.75, 0.9, DARK, "#2f5a33"), ...[[-0.25, -0.1], [0.2, -0.22], [0.05, 0.28], [-0.2, 0.22], [0.28, 0.12], [-0.05, -0.3], [0.1, 0.02]].map(([x, z], i) => cyl(x, z, 0.12, 0.12, 0.72 + (i % 3) * 0.06, 0.1, i % 2 ? "#c41e3a" : "#e0485f"))] },
  { id: "lucky_bamboo", en: "Lucky bamboo in glass vase", de: "Glücksbambus in Glasvase", size: [0.2, 0.2, 0.6], room: ["living", "office", "bath"], tags: ["bamboo", "lucky bamboo", "dracaena sanderiana"], mount: "surface", parts: [cyl(0, 0, 0.9, 0.9, 0, 0.3, "glass", { edges: "glow" }), ...[[-0.15, 0], [0.15, 0.05], [0, -0.15], [0.05, 0.18]].map(([x, z], i) => cyl(x, z, 0.12, 0.12, 0.05, 0.6 + i * 0.08, "#8aa64a")), ...rosette(8, 0.42, 0.65, 0.2, 0.1, 0.12, [LIGHT, LEAF], [], 0.3)] },
  { id: "staghorn_fern", en: "Staghorn fern (wall-mounted)", de: "Geweihfarn (an der Wand)", size: [0.6, 0.35, 0.6], room: ["living", "bath", "office"], tags: ["staghorn", "fern", "farn", "platycerium", "wall"], mount: "wall", wall_y: 1.4, parts: [box(0, -0.4, 0.6, 0.2, 0.2, 0.6, "wood", { edges: "faint" }), cyl(0, -0.15, 0.35, 0.3, 0.35, 0.3, "#8f9a5a"), ...rosette(7, 0.48, 0.45, 0.4, 0.25, 0.14, ["#5f8a5a", "#6f9a6a"], [SILVER], 0.4)] },
  { id: "air_plant_terrarium", en: "Glass bowl with air plants", de: "Glasschale mit Tillandsien", size: [0.3, 0.3, 0.35], room: ["living", "office", "bath"], tags: ["terrarium", "air plant", "tillandsia", "moss"], mount: "surface", parts: [cyl(0, 0, 1, 1, 0, 0.3, "glass", { edges: "glow" }), cyl(0, 0, 0.94, 0.94, 0.3, 0.01, "#8f7a5a"), cyl(-0.2, 0.1, 0.35, 0.35, 0.31, 0.08, "#5f8a3a"), cyl(0.25, -0.15, 0.2, 0.15, 0.31, 0.06, "#a39a8a"), ...rosette(9, 0.32, 0.31, 0.45, 0.15, 0.06, [SILVER, "#9fb0aa"], [], 0.2)] },
];

/** The plants as library items (all in the "plant" category, tagged as plants). */
export const PLANTS: (Omit<PackItem, "name"> & { en: string; de: string })[] = [...PLANT_LIST, ...PLANT_LIST2].map((p) => ({ ...p, group: "plant", tags: ["plant", ...(p.tags ?? [])] }));
