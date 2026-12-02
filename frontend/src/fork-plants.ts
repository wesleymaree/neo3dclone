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

/** The plants as library items (all in the "plant" category, tagged as plants). */
export const PLANTS: (Omit<PackItem, "name"> & { en: string; de: string })[] = PLANT_LIST.map((p) => ({ ...p, group: "plant", tags: ["plant", ...(p.tags ?? [])] }));
