// Fork: a built-in library of furniture and smart home devices, shipped as one local pack (always installed, no
// file, no signature). Built from the same boxes, cylinders and lofts as the shop's packs, so the library, the plan
// and the 3D view treat them alike. Devices name their slots: a placed item keeps the entity linked to each slot, and
// its live parts move or light with it – a sliding door slides open and shut with its contact or cover, a speaker's
// ring glows while it plays, a status light shows ok / off / a fault.

import type { PackSlot, PartBind } from "./live-parts.ts";
import { CAMERAS, GLASS_DOORS, SONOFF } from "./fork-extra.ts";
import { PLANTS } from "./fork-plants.ts";
import type { FurniturePack, PackItem, PackPart } from "./packs.ts";

import { FORK_PACK_ID } from "./own-models.ts";

export { FORK_PACK_ID };

type Extra = Partial<PackPart>;
const box = (x: number, z: number, w: number, d: number, y: number, h: number, color: string, extra: Extra = {}): PackPart => ({ shape: "box", x, z, w, d, y, h, color, ...extra });
const cyl = (x: number, z: number, w: number, d: number, y: number, h: number, color: string, extra: Extra = {}): PackPart => ({ shape: "cyl", x, z, w, d, y, h, color, ...extra });
const loft = (x: number, z: number, w: number, d: number, y: number, h: number, color: string, top: { tx?: number; tz?: number; tw?: number; td?: number }, extra: Extra = {}): PackPart => ({ shape: "loft", x, z, w, d, y, h, color, ...top, ...extra });
const bind = (slot: string, kind: PartBind["kind"], more: Partial<PartBind> = {}): { bind: PartBind } => ({ bind: { slot, kind, ...more } });
const slot = (id: string, en: string, de: string, domains?: string[]): PackSlot => ({ id, name: { en, de }, ...(domains ? { domains } : {}) });

/** Four legs at the corners, `inset` from the edges (fractions), `h` high. */
function legs(inset: number, h: number, color = "dark", round = true, size = 0.05): PackPart[] {
  const at = 0.5 - inset;
  const make = round ? cyl : box;
  return [-1, 1].flatMap((sx) => [-1, 1].map((sz) => make(sx * at, sz * at, size, size, 0, h, color)));
}

/** A sofa: legs, a base, arms, a back and one seat and back cushion per seat. */
function sofaParts(seats: number, o: { arm?: number; legH?: number; back?: number; legColor?: string; rolled?: boolean } = {}): PackPart[] {
  const arm = o.arm ?? 0.08;
  const legH = o.legH ?? 0.12;
  const backD = o.back ?? 0.22;
  const inner = 1 - 2 * arm;
  const parts: PackPart[] = [...legs(0.05, legH, o.legColor ?? "dark"), box(0, 0, 1, 1, legH, 0.26, "fabric")];
  for (const sx of [-1, 1]) {
    const x = sx * (0.5 - arm / 2);
    parts.push(box(x, 0, arm, 1, legH, 0.6, "fabric"));
    if (o.rolled) parts.push(cyl(x, 0, arm, 1, legH + 0.5, 0.18, "fabric", { axis: "z" }));
  }
  parts.push(box(0, -0.5 + backD / 2, inner, backD, legH, 0.86 - legH, "fabric"));
  const w = inner / seats;
  for (let k = 0; k < seats; k++) {
    const x = -inner / 2 + w * (k + 0.5);
    parts.push(box(x, 0.1, w - 0.01, 1 - backD - 0.02, legH + 0.26, 0.15, "cushion", { edges: "faint" }));
    parts.push(box(x, -0.5 + backD + 0.07, w - 0.01, 0.14, legH + 0.41, 0.4, "cushion", { edges: "faint" }));
  }
  return parts;
}

/** A bed: a frame on legs, a mattress, pillows, a duvet and a headboard at the back (-z). */
function bedParts(o: { pillows: number; headH: number; legH?: number; upholstered?: boolean; legColor?: string }): PackPart[] {
  const legH = o.legH ?? 0.12;
  const frameH = 0.16;
  const mattress = 0.2;
  const top = legH + frameH + mattress;
  const parts: PackPart[] = [
    ...legs(0.04, legH, o.legColor ?? "wood"),
    box(0, 0.02, 1, 0.96, legH, frameH, o.upholstered ? "fabric" : "wood"),
    box(0, 0.03, 0.96, 0.92, legH + frameH, mattress, "white", { edges: "faint" }),
    box(0, 0.16, 0.98, 0.66, legH + frameH + mattress - 0.02, 0.06, "fabric", { edges: "faint" }),
    box(0, -0.48, 1, 0.04, 0, o.headH, o.upholstered ? "fabric" : "wood", { edges: true }),
  ];
  const pw = 0.9 / o.pillows;
  for (let k = 0; k < o.pillows; k++) parts.push(box(-0.45 + pw * (k + 0.5), -0.36, pw - 0.04, 0.14, top, 0.07, "cushion", { edges: "faint" }));
  return parts;
}

type Item = Omit<PackItem, "name"> & { en: string; de: string };

const DOOR_NAMES = { en: ["Left door", "Second door", "Third door", "Right door"], de: ["Linke Tür", "Zweite Tür", "Dritte Tür", "Rechte Tür"] };
const doorName = (k: number, n: number, lang: "en" | "de") => (k === n - 1 ? DOOR_NAMES[lang][3] : DOOR_NAMES[lang][k]);

/**
 * A built-in wardrobe from floor to ceiling with `n` doors (fork): a carcass, a plinth, a filler panel up to the
 * ceiling and its doors – hinged doors that open in pairs from the middle, or sliding doors on two tracks. Each door
 * has its own slot: a contact sensor (or a cover) opens it.
 */
function builtInWardrobe(n: number, sliding: boolean): Item {
  const w = 1 / n;
  const slots = Array.from({ length: n }, (_, k) => slot(`door${k + 1}`, `${doorName(k, n, "en")} (sensor)`, `${doorName(k, n, "de")} (Sensor)`, ["binary_sensor", "cover"]));
  const parts: PackPart[] = [
    box(0, -0.04, 1, 0.92, 0, 0.92, "white", { edges: "faint" }),
    // the filler panel closes the gap to the ceiling, the plinth sits back a little
    box(0, 0, 1, 1, 0.92, 0.08, "white", { edges: "faint" }),
    box(0, 0.38, 1, 0.12, 0, 0.03, "dark"),
  ];
  for (let k = 0; k < n; k++) {
    const x = -0.5 + w * (k + 0.5);
    const id = `door${k + 1}`;
    if (sliding) {
      // front and back tracks in turn; a door slides one door's width towards its middle neighbour
      const front = k % 2 === 0;
      const towards = n === 2 ? (k === 0 ? 1 : -1) : k < n / 2 ? 1 : -1;
      const z = front ? 0.47 : 0.42;
      const b = bind(id, "slide", { axis: "x", amount: towards * w * 0.95 });
      parts.push(box(x, z, w, 0.04, 0.035, 0.885, "front", { edges: true, ...b }));
      parts.push(box(x + (towards > 0 ? w * 0.4 : -w * 0.4), z + 0.025, 0.006, 0.01, 0.35, 0.25, "metal", b));
    } else {
      // pairs open from the middle; an odd door at the right end hinges on the right
      const leftHinge = n % 2 === 1 && k === n - 1 ? false : k % 2 === 0;
      const b = bind(id, "open", { hinge: leftHinge ? "left" : "right" });
      parts.push(box(x, 0.48, w - 0.006, 0.04, 0.035, 0.885, "front", { edges: true, ...b }));
      parts.push(box(x + (leftHinge ? w * 0.42 : -w * 0.42), 0.495, 0.008, 0.01, 0.36, 0.18, "metal", b));
    }
  }
  const kind = sliding ? { en: "Built-in sliding wardrobe", de: "Einbau-Schwebetürenschrank" } : { en: "Built-in wardrobe", de: "Einbauschrank" };
  return {
    id: `built_in_wardrobe_${n}${sliding ? "_sliding" : ""}`,
    en: `${kind.en}, ${n} doors (floor to ceiling)`,
    de: `${kind.de}, ${n} Türen (raumhoch)`,
    size: [n * (sliding ? 0.75 : 0.5), 0.62, 2.5],
    group: "storage",
    room: ["bedroom", "hall", "kids", "office"],
    tags: ["wardrobe", "closet", "built-in", "einbauschrank", "kleiderschrank", "floor to ceiling", "raumhoch", ...(sliding ? ["sliding door", "schwebetür"] : [])],
    family: sliding ? "built_in_wardrobe_sliding" : "built_in_wardrobe",
    variant: { en: `${n} doors`, de: `${n} Türen` },
    slots,
    parts,
  };
}

const ITEMS: Item[] = [
  // ---------------------------------------------------------------- sofas and seating
  { id: "sofa_two", en: "Two-seater sofa", de: "Zweisitzer-Sofa", size: [1.6, 0.88, 0.82], group: "sofa", room: ["living"], tags: ["couch", "loveseat"], parts: sofaParts(2) },
  { id: "sofa_three_modern", en: "Three-seater sofa (modern)", de: "Dreisitzer-Sofa (modern)", size: [2.2, 0.95, 0.78], group: "sofa", room: ["living"], tags: ["couch"], parts: sofaParts(3, { arm: 0.05, legH: 0.16, legColor: "metal" }) },
  { id: "chesterfield", en: "Chesterfield sofa", de: "Chesterfield-Sofa", size: [2.1, 0.95, 0.76], group: "sofa", room: ["living", "office"], tags: ["couch", "leather"], parts: sofaParts(3, { arm: 0.1, legH: 0.1, rolled: true, legColor: "wood" }) },
  { id: "loveseat", en: "Loveseat", de: "Kleines Sofa", size: [1.35, 0.85, 0.85], group: "sofa", room: ["living", "bedroom"], tags: ["couch"], parts: sofaParts(2, { arm: 0.1, legColor: "wood" }) },
  {
    id: "sofa_chaise",
    en: "Sofa with chaise",
    de: "Sofa mit Récamiere",
    size: [2.5, 1.6, 0.82],
    group: "sofa",
    room: ["living"],
    tags: ["couch", "corner", "lounge"],
    parts: [
      ...legs(0.03, 0.1),
      // the main part at the back, the chaise in front on the right
      box(0, -0.22, 1, 0.56, 0.1, 0.28, "fabric"),
      box(0.33, 0.28, 0.34, 0.44, 0.1, 0.28, "fabric"),
      box(-0.48, -0.22, 0.04, 0.56, 0.1, 0.6, "fabric"),
      box(0.48, 0.06, 0.04, 0.88, 0.1, 0.42, "fabric"),
      box(0, -0.47, 0.92, 0.06, 0.1, 0.78, "fabric"),
      ...[-0.3, 0].map((x) => box(x, -0.2, 0.29, 0.42, 0.38, 0.15, "cushion", { edges: "faint" })),
      box(0.31, 0.06, 0.3, 0.86, 0.38, 0.15, "cushion", { edges: "faint" }),
      ...[-0.3, 0, 0.31].map((x) => box(x, -0.4, 0.29, 0.08, 0.53, 0.4, "cushion", { edges: "faint" })),
    ],
  },
  { id: "sofa_bed", en: "Sofa bed", de: "Schlafsofa", size: [2.0, 0.95, 0.85], group: "sofa", room: ["living", "office", "hobby"], tags: ["couch", "guest", "bed"], parts: sofaParts(2, { arm: 0.06, legH: 0.08 }) },
  {
    id: "recliner",
    en: "Recliner (footrest moves)",
    de: "Relaxsessel (Fußteil fährt aus)",
    size: [0.9, 0.95, 1.05],
    group: "seating",
    room: ["living"],
    tags: ["armchair", "tv chair", "motor"],
    electric: true,
    slots: [slot("recline", "Recline (switch)", "Liegeposition (Schalter)", ["switch", "input_boolean", "binary_sensor", "cover"])],
    parts: [
      box(0, 0, 1, 0.9, 0, 0.12, "dark"),
      box(0, 0, 1, 0.9, 0.12, 0.3, "fabric"),
      ...[-1, 1].map((sx) => box(sx * 0.42, 0, 0.16, 0.9, 0.12, 0.5, "fabric")),
      box(0, -0.38, 0.68, 0.14, 0.3, 0.7, "fabric"),
      box(0, 0.04, 0.66, 0.66, 0.42, 0.12, "cushion", { edges: "faint" }),
      box(0, -0.26, 0.66, 0.12, 0.54, 0.42, "cushion", { edges: "faint" }),
      // the footrest folds out to the front
      box(0, 0.42, 0.62, 0.12, 0.18, 0.22, "fabric", { edges: "faint", ...bind("recline", "slide", { amount: 0.45 }) }),
    ],
  },
  { id: "beanbag", en: "Beanbag", de: "Sitzsack", size: [0.85, 0.85, 0.7], group: "seating", room: ["living", "kids", "hobby"], tags: ["bean bag", "pouf"], parts: [loft(0, 0, 1, 1, 0, 0.55, "fabric", { tw: 0.7, td: 0.7 }), loft(0, -0.08, 0.7, 0.7, 0.55, 0.45, "fabric", { tz: -0.15, tw: 0.4, td: 0.35 })] },
  { id: "pouf", en: "Pouf / ottoman", de: "Pouf / Hocker", size: [0.5, 0.5, 0.42], group: "seating", room: ["living", "bedroom"], tags: ["ottoman", "footstool"], parts: [cyl(0, 0, 1, 1, 0, 0.9, "fabric", { edges: "faint" }), cyl(0, 0, 0.96, 0.96, 0.9, 0.1, "cushion")] },
  { id: "lounge_chair", en: "Lounge chair", de: "Loungesessel", size: [0.8, 0.85, 0.82], group: "seating", room: ["living", "office"], tags: ["armchair"], parts: [...legs(0.12, 0.25, "wood", true, 0.06), box(0, 0.02, 0.92, 0.8, 0.25, 0.18, "fabric"), loft(0, -0.36, 0.9, 0.2, 0.25, 0.75, "fabric", { tz: -0.42, tw: 0.9, td: 0.12 }), box(0, 0.08, 0.84, 0.66, 0.43, 0.14, "cushion", { edges: "faint" })] },

  // ---------------------------------------------------------------- beds
  { id: "bed_double", en: "Double bed with headboard", de: "Doppelbett mit Kopfteil", size: [1.6, 2.1, 1.05], group: "bed", room: ["bedroom"], tags: ["bed", "double"], parts: bedParts({ pillows: 2, headH: 1 }) },
  { id: "bed_king", en: "King-size bed (upholstered)", de: "Kingsize-Bett (gepolstert)", size: [1.9, 2.15, 1.2], group: "bed", room: ["bedroom"], tags: ["bed", "king", "boxspring"], parts: bedParts({ pillows: 3, headH: 1, legH: 0.08, upholstered: true, legColor: "dark" }) },
  { id: "bed_single", en: "Single bed", de: "Einzelbett", size: [0.95, 2.05, 0.9], group: "bed", room: ["bedroom", "kids"], tags: ["bed", "single"], parts: bedParts({ pillows: 1, headH: 1 }) },
  {
    id: "bed_canopy",
    en: "Four-poster bed",
    de: "Himmelbett",
    size: [1.75, 2.2, 2.1],
    group: "bed",
    room: ["bedroom"],
    tags: ["bed", "canopy"],
    parts: [
      ...bedParts({ pillows: 2, headH: 0.5, legH: 0.06 }).map((p) => ({ ...p, y: p.y * 0.5, h: p.h * 0.5 })),
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => box(sx * 0.48, sz * 0.48, 0.04, 0.04, 0, 1, "wood"))),
      ...[-1, 1].map((sx) => box(sx * 0.48, 0, 0.04, 1, 0.97, 0.03, "wood")),
      ...[-1, 1].map((sz) => box(0, sz * 0.48, 1, 0.04, 0.97, 0.03, "wood")),
    ],
  },
  { id: "daybed", en: "Daybed", de: "Tagesbett", size: [1.0, 2.0, 0.8], group: "bed", room: ["living", "office", "bedroom"], tags: ["bed", "couch", "guest"], parts: [...legs(0.04, 0.15), box(0, 0, 1, 1, 0.15, 0.2, "wood"), box(0, 0.02, 0.94, 0.94, 0.35, 0.2, "white", { edges: "faint" }), box(-0.47, 0, 0.06, 1, 0.15, 0.85, "wood"), ...[-0.3, 0.02, 0.33].map((z) => box(-0.36, z, 0.16, 0.3, 0.55, 0.3, "cushion", { edges: "faint" }))] },
  {
    id: "crib",
    en: "Baby crib",
    de: "Babybett",
    size: [0.7, 1.3, 0.95],
    group: "bed",
    room: ["kids", "bedroom"],
    tags: ["cot", "baby"],
    parts: [
      ...legs(0.03, 0.2, "white", false, 0.05),
      box(0, 0, 1, 1, 0.2, 0.06, "white"),
      box(0, 0, 0.94, 0.96, 0.26, 0.12, "cushion"),
      ...[-1, 1].map((sz) => box(0, sz * 0.485, 1, 0.03, 0.2, 0.8, "white", { edges: true })),
      ...[-1, 1].flatMap((sx) => [box(sx * 0.48, 0, 0.04, 1, 0.94, 0.06, "white"), ...[-0.3, -0.1, 0.1, 0.3].map((z) => box(sx * 0.48, z, 0.03, 0.03, 0.26, 0.68, "white"))]),
    ],
  },
  {
    id: "bed_led",
    en: "Bed with under-bed light",
    de: "Bett mit Unterbett-Licht",
    size: [1.6, 2.1, 1.0],
    group: "bed",
    room: ["bedroom"],
    tags: ["bed", "led", "night light", "ambilight"],
    light: "strip",
    parts: [...bedParts({ pillows: 2, headH: 1, legH: 0.1, upholstered: true, legColor: "dark" }), box(0, 0.02, 0.94, 0.9, 0.02, 0.02, "accent", { glow: true })],
  },

  // ---------------------------------------------------------------- sliding doors (furniture: open and shut with a contact or cover)
  {
    id: "barn_door",
    en: "Sliding barn door (opens with its sensor)",
    de: "Schiebetür im Scheunenstil (öffnet mit dem Sensor)",
    size: [2.0, 0.08, 2.25],
    group: "architecture",
    room: [],
    tags: ["sliding door", "barn", "door", "schiebetür"],
    slots: [slot("door", "Door sensor or drive", "Türsensor oder Antrieb", ["binary_sensor", "cover", "switch", "input_boolean"])],
    // closed: the leaf hangs over the opening on the right half; open: it slides to the left half
    parts: [
      box(0, -0.3, 1, 0.3, 0.95, 0.03, "metal", { edges: true }),
      box(0.25, 0.2, 0.5, 0.45, 0.02, 0.9, "wood", { edges: true, ...bind("door", "slide", { axis: "x", amount: -0.5 }) }),
      ...[0.1, 0.4].map((x) => box(x, 0.2, 0.02, 0.5, 0.88, 0.1, "dark", bind("door", "slide", { axis: "x", amount: -0.5 }))),
      box(0.05, 0.42, 0.015, 0.1, 0.42, 0.12, "metal", bind("door", "slide", { axis: "x", amount: -0.5 })),
    ],
  },
  {
    id: "sliding_wardrobe",
    en: "Wardrobe with sliding doors",
    de: "Schwebetürenschrank",
    size: [2.0, 0.65, 2.2],
    group: "storage",
    room: ["bedroom", "hall"],
    tags: ["wardrobe", "closet", "sliding door"],
    slots: [slot("left", "Left door (sensor)", "Linke Tür (Sensor)", ["binary_sensor", "cover"]), slot("right", "Right door (sensor)", "Rechte Tür (Sensor)", ["binary_sensor", "cover"])],
    parts: [
      box(0, -0.06, 1, 0.88, 0, 1, "white", { edges: "faint" }),
      box(0, 0, 1, 1, 0.98, 0.02, "white"),
      // the left door on the front track slides right, the right door on the back track slides left
      box(-0.25, 0.48, 0.5, 0.04, 0.01, 0.97, "front", { edges: true, ...bind("left", "slide", { axis: "x", amount: 0.45 }) }),
      box(0.25, 0.42, 0.5, 0.04, 0.01, 0.97, "front", { edges: true, ...bind("right", "slide", { axis: "x", amount: -0.45 }) }),
    ],
  },
  {
    id: "glass_slide",
    en: "Sliding glass partition",
    de: "Glas-Schiebewand",
    size: [2.4, 0.1, 2.3],
    group: "architecture",
    room: [],
    tags: ["sliding door", "glass", "partition", "room divider"],
    slots: [slot("door", "Door sensor or drive", "Türsensor oder Antrieb", ["binary_sensor", "cover", "switch", "input_boolean"])],
    parts: [
      box(0, 0, 1, 1, 0.97, 0.03, "metal", { edges: true }),
      box(0, 0, 1, 1, 0, 0.01, "metal"),
      box(-0.25, -0.2, 0.5, 0.25, 0.01, 0.96, "glass", { edges: "glow" }),
      box(0.25, 0.2, 0.5, 0.25, 0.01, 0.96, "glass", { edges: "glow", ...bind("door", "slide", { axis: "x", amount: -0.48 }) }),
    ],
  },
  {
    id: "patio_slide",
    en: "Patio sliding door (as furniture)",
    de: "Terrassen-Schiebetür (als Möbel)",
    size: [2.4, 0.15, 2.2],
    group: "architecture",
    room: ["living", "garden"],
    tags: ["sliding door", "patio", "terrace", "glass"],
    slots: [slot("door", "Door contact", "Türkontakt", ["binary_sensor", "cover"])],
    parts: [
      box(0, 0, 1, 1, 0, 0.03, "dark"),
      box(0, 0, 1, 1, 0.96, 0.04, "dark", { edges: true }),
      ...[-1, 1].map((sx) => box(sx * 0.49, 0, 0.02, 1, 0, 1, "dark")),
      box(-0.25, -0.22, 0.48, 0.3, 0.03, 0.93, "glass", { edges: "glow" }),
      box(0.25, 0.22, 0.48, 0.3, 0.03, 0.93, "glass", { edges: "glow", ...bind("door", "slide", { axis: "x", amount: -0.47 }) }),
      box(0.03, 0.4, 0.01, 0.15, 0.4, 0.15, "metal", bind("door", "slide", { axis: "x", amount: -0.47 })),
    ],
  },
  {
    id: "shoji",
    en: "Shoji sliding screen",
    de: "Shoji-Schiebewand",
    size: [1.8, 0.08, 2.1],
    group: "architecture",
    room: ["living", "bedroom"],
    tags: ["sliding door", "room divider", "japanese"],
    slots: [slot("panel", "Panel sensor or drive", "Sensor oder Antrieb", ["binary_sensor", "cover", "switch", "input_boolean"])],
    parts: [
      box(0, 0, 1, 1, 0.97, 0.03, "wood"),
      box(-0.25, -0.25, 0.5, 0.4, 0, 0.97, "white", { edges: true }),
      box(0.25, 0.25, 0.5, 0.4, 0, 0.97, "white", { edges: true, ...bind("panel", "slide", { axis: "x", amount: -0.5 }) }),
      ...[0.33, 0.66].map((y) => box(0.25, 0.47, 0.5, 0.04, y, 0.01, "wood", bind("panel", "slide", { axis: "x", amount: -0.5 }))),
    ],
  },

  // ---------------------------------------------------------------- windows: curtains and blinds (follow a cover)
  {
    id: "curtains_curtain_motor",
    en: "Motorised curtains",
    de: "Motorvorhang",
    size: [2.2, 0.15, 2.4],
    group: "deco",
    room: ["living", "bedroom"],
    tags: ["curtain", "drape", "window", "cover"],
    electric: true,
    parts: [box(0, 0, 1, 0.5, 0.97, 0.03, "metal"), ...[-0.375, -0.125, 0.125, 0.375].map((x) => box(x, 0.1, 0.25, 0.4, 0.02, 0.95, "fabric", { edges: "faint" }))],
  },
  {
    id: "sheer_curtain_motor",
    en: "Motorised sheer curtain",
    de: "Motorisierte Gardine",
    size: [2.2, 0.12, 2.4],
    group: "deco",
    room: ["living", "bedroom"],
    tags: ["curtain", "sheer", "window", "cover"],
    electric: true,
    parts: [box(0, 0, 1, 0.5, 0.97, 0.03, "metal"), ...[-0.25, 0.25].map((x) => box(x, 0.1, 0.5, 0.3, 0.02, 0.95, "fabric", { edges: "faint" }))],
  },
  {
    id: "blind_screen_roll",
    en: "Motorised roller blind",
    de: "Motor-Rollo",
    size: [1.3, 0.1, 1.5],
    group: "deco",
    room: ["living", "bedroom", "office", "kids"],
    tags: ["blind", "roller", "window", "cover", "rollo"],
    electric: true,
    // up while the cover is open, down while it is closed
    parts: [cyl(0, 0, 1, 1, 0.92, 0.08, "white", { axis: "x" }), box(0, 0.1, 0.96, 0.15, 0.04, 0.88, "fabric", { edges: "faint" }), box(0, 0.1, 0.97, 0.3, 0.02, 0.03, "metal")],
  },
  {
    id: "projector_screen_roll",
    en: "Projection screen (motorised)",
    de: "Leinwand (motorisiert)",
    size: [2.4, 0.12, 1.6],
    group: "media",
    room: ["living", "hobby"],
    tags: ["projector", "screen", "cinema", "beamer"],
    electric: true,
    parts: [cyl(0, 0, 1, 1, 0.94, 0.06, "dark", { axis: "x" }), box(0, 0.1, 0.96, 0.1, 0.03, 0.91, "white", { edges: "faint" }), box(0, 0.1, 0.97, 0.3, 0.01, 0.03, "dark")],
  },

  // ---------------------------------------------------------------- smart home
  {
    id: "smart_speaker",
    en: "Smart speaker",
    de: "Smarter Lautsprecher",
    size: [0.11, 0.11, 0.15],
    group: "media",
    room: ["living", "kitchen", "bedroom", "office"],
    tags: ["alexa", "echo", "google home", "nest", "sonos", "homepod", "voice"],
    mount: "surface",
    electric: true,
    slots: [slot("player", "Media player", "Mediaplayer", ["media_player", "assist_satellite"])],
    parts: [cyl(0, 0, 1, 1, 0, 0.92, "dark", { edges: "faint" }), cyl(0, 0, 0.9, 0.9, 0.92, 0.06, "accent", bind("player", "glow")), cyl(0, 0, 0.6, 0.6, 0.98, 0.02, "dark")],
  },
  {
    id: "smart_speaker_tall",
    en: "Smart speaker (tall)",
    de: "Smarter Lautsprecher (hoch)",
    size: [0.14, 0.14, 0.33],
    group: "media",
    room: ["living", "kitchen", "bedroom"],
    tags: ["sonos", "speaker", "voice"],
    mount: "surface",
    electric: true,
    slots: [slot("player", "Media player", "Mediaplayer", ["media_player"])],
    parts: [cyl(0, 0, 1, 1, 0, 0.97, "dark", { edges: "faint" }), cyl(0, 0, 0.5, 0.5, 0.97, 0.03, "accent", bind("player", "glow"))],
  },
  {
    id: "smart_display",
    en: "Smart display",
    de: "Smart Display",
    size: [0.25, 0.1, 0.17],
    group: "media",
    room: ["kitchen", "living", "bedroom"],
    tags: ["nest hub", "echo show", "dashboard", "screen"],
    mount: "surface",
    electric: true,
    parts: [loft(0, -0.1, 1, 0.7, 0, 0.35, "dark", { tz: -0.2, td: 0.5 }), box(0, 0.15, 1, 0.12, 0.08, 0.92, "dark", { rot: 0 }), box(0, 0.22, 0.86, 0.02, 0.18, 0.72, "dark", { screen: true })],
  },
  {
    id: "wall_tablet",
    en: "Wall tablet (dashboard)",
    de: "Wand-Tablet (Dashboard)",
    size: [0.26, 0.03, 0.18],
    group: "tech",
    room: ["hall", "kitchen", "living"],
    tags: ["tablet", "dashboard", "kiosk", "fire"],
    mount: "wall",
    wall_y: 1.35,
    electric: true,
    parts: [box(0, 0, 1, 1, 0, 1, "dark", { edges: "faint" }), box(0, 0.45, 0.88, 0.1, 0.08, 0.84, "dark", { screen: true })],
  },
  {
    id: "thermostat",
    en: "Smart thermostat",
    de: "Smartes Thermostat",
    size: [0.09, 0.03, 0.09],
    group: "heating",
    room: ["living", "hall", "bedroom", "office"],
    tags: ["nest", "ecobee", "tado", "climate", "heating"],
    mount: "wall",
    wall_y: 1.45,
    slots: [slot("climate", "Climate", "Klima", ["climate"])],
    parts: [cyl(0, 0, 1, 1, 0, 1, "white", { axis: "z", edges: "faint" }), cyl(0, 0.4, 0.7, 0.2, 0.15, 0.7, "#ff8a3d", { axis: "z", ...bind("climate", "glow") })],
  },
  {
    id: "radiator_valve",
    en: "Smart radiator valve",
    de: "Smartes Heizkörperthermostat",
    size: [0.06, 0.1, 0.06],
    group: "heating",
    room: ["living", "bedroom", "office", "bath", "kids"],
    tags: ["trv", "tado", "homematic", "climate", "heating"],
    mount: "wall",
    wall_y: 0.5,
    slots: [slot("climate", "Climate", "Klima", ["climate"])],
    parts: [cyl(0, 0, 1, 1, 0, 1, "white", { axis: "z", edges: "faint" }), cyl(0, 0.48, 0.5, 0.04, 0.25, 0.5, "#ff8a3d", { axis: "z", ...bind("climate", "glow") })],
  },
  {
    id: "motion_sensor",
    en: "Motion sensor",
    de: "Bewegungsmelder",
    size: [0.07, 0.05, 0.07],
    group: "tech",
    room: [],
    tags: ["pir", "motion", "occupancy", "sensor"],
    mount: "wall",
    wall_y: 2.1,
    family: "sensor",
    slots: [slot("motion", "Motion", "Bewegung", ["binary_sensor"])],
    parts: [box(0, -0.2, 1, 0.6, 0, 1, "white", { edges: "faint" }), cyl(0, 0.3, 0.6, 0.4, 0.2, 0.6, "#ff3b4f", { axis: "z", ...bind("motion", "glow") })],
  },
  {
    id: "presence_sensor",
    en: "mmWave presence sensor",
    de: "mmWave-Präsenzsensor",
    size: [0.08, 0.08, 0.03],
    group: "tech",
    room: [],
    tags: ["presence", "mmwave", "aqara fp2", "occupancy", "sensor"],
    mount: "ceiling",
    family: "sensor",
    slots: [slot("presence", "Presence", "Anwesenheit", ["binary_sensor"])],
    parts: [cyl(0, 0, 1, 1, 0.1, 0.9, "white", { edges: "faint" }), cyl(0, 0, 0.3, 0.3, 0, 0.12, "#3dff8a", bind("presence", "glow"))],
  },
  {
    id: "contact_sensor",
    en: "Door/window contact sensor",
    de: "Tür-/Fensterkontakt",
    size: [0.05, 0.02, 0.07],
    group: "tech",
    room: [],
    tags: ["contact", "door", "window", "magnet", "sensor"],
    mount: "wall",
    wall_y: 1.9,
    family: "sensor",
    slots: [slot("contact", "Contact", "Kontakt", ["binary_sensor"])],
    parts: [box(-0.15, 0, 0.6, 1, 0, 1, "white", { edges: "faint" }), box(0.38, 0, 0.24, 1, 0.2, 0.6, "white"), box(-0.15, 0.45, 0.15, 0.1, 0.75, 0.1, "#ff8a3d", bind("contact", "glow"))],
  },
  {
    id: "smoke_detector",
    en: "Smoke detector",
    de: "Rauchmelder",
    size: [0.12, 0.12, 0.05],
    group: "tech",
    room: [],
    tags: ["smoke", "fire", "alarm", "co"],
    mount: "ceiling",
    family: "sensor",
    slots: [slot("smoke", "Smoke", "Rauch", ["binary_sensor"])],
    parts: [cyl(0, 0, 1, 1, 0.08, 0.92, "white", { edges: "faint" }), cyl(0, 0, 0.15, 0.15, 0, 0.1, "#ff3b4f", bind("smoke", "glow"))],
  },
  {
    id: "leak_sensor",
    en: "Water leak sensor",
    de: "Wassermelder",
    size: [0.06, 0.06, 0.025],
    group: "tech",
    room: ["bath", "kitchen", "utility"],
    tags: ["leak", "water", "flood", "moisture", "sensor"],
    family: "sensor",
    slots: [slot("leak", "Leak", "Wasser", ["binary_sensor"])],
    parts: [cyl(0, 0, 1, 1, 0, 0.8, "white", { edges: "faint" }), cyl(0, 0, 0.5, 0.5, 0.8, 0.2, "#37a5ff", bind("leak", "glow"))],
  },
  {
    id: "climate_sensor",
    en: "Temperature & humidity sensor",
    de: "Temperatur- & Feuchtesensor",
    size: [0.06, 0.02, 0.06],
    group: "tech",
    room: [],
    tags: ["temperature", "humidity", "climate", "sensor"],
    mount: "wall",
    wall_y: 1.5,
    family: "sensor",
    parts: [box(0, 0, 1, 1, 0, 1, "white", { edges: "faint" }), box(0, 0.45, 0.8, 0.1, 0.2, 0.6, "dark")],
  },
  {
    id: "smart_plug",
    en: "Smart plug",
    de: "Smarte Steckdose",
    size: [0.06, 0.07, 0.06],
    group: "tech",
    room: [],
    tags: ["plug", "socket", "outlet", "shelly", "power"],
    mount: "wall",
    wall_y: 0.3,
    electric: true,
    slots: [slot("switch", "Switch", "Schalter", ["switch", "light", "input_boolean"])],
    parts: [box(0, 0, 1, 1, 0, 1, "white", { edges: "faint" }), cyl(0.25, 0.475, 0.15, 0.05, 0.7, 0.15, "#3dff8a", { axis: "z", ...bind("switch", "glow") })],
  },
  {
    id: "hub",
    en: "Smart home hub / bridge",
    de: "Smart-Home-Zentrale / Bridge",
    size: [0.12, 0.12, 0.03],
    group: "tech",
    room: ["living", "office", "hall", "utility"],
    tags: ["hub", "bridge", "zigbee", "hue", "matter", "thread", "home assistant"],
    mount: "surface",
    electric: true,
    slots: [slot("status", "Status", "Status", ["binary_sensor", "sensor", "switch", "update"])],
    parts: [box(0, 0, 1, 1, 0, 0.9, "white", { edges: "faint" }), box(0, 0, 0.3, 0.3, 0.9, 0.1, "#3dff8a", bind("status", "blink"))],
  },
  {
    id: "home_server",
    en: "Home Assistant server (mini PC)",
    de: "Home-Assistant-Server (Mini-PC)",
    size: [0.13, 0.13, 0.05],
    group: "tech",
    room: ["office", "utility", "hall"],
    tags: ["home assistant", "green", "yellow", "nuc", "server"],
    mount: "surface",
    electric: true,
    slots: [slot("status", "Status (e.g. CPU or uptime)", "Status (z. B. CPU oder Laufzeit)", ["binary_sensor", "sensor"])],
    parts: [box(0, 0, 1, 1, 0, 1, "dark", { edges: true }), box(0, 0.48, 0.1, 0.03, 0.4, 0.2, "#3dff8a", bind("status", "blink"))],
  },
  {
    id: "mesh_router",
    en: "Mesh Wi-Fi router",
    de: "Mesh-WLAN-Router",
    size: [0.11, 0.11, 0.18],
    group: "tech",
    room: [],
    tags: ["wifi", "router", "mesh", "network"],
    mount: "surface",
    electric: true,
    slots: [slot("status", "Status", "Status", ["binary_sensor", "device_tracker", "sensor"])],
    parts: [cyl(0, 0, 1, 1, 0, 0.96, "white", { edges: "faint" }), cyl(0, 0, 0.3, 0.3, 0.96, 0.04, "#37a5ff", bind("status", "blink"))],
  },
  {
    id: "nas",
    en: "NAS (network storage)",
    de: "NAS (Netzwerkspeicher)",
    size: [0.22, 0.24, 0.24],
    group: "tech",
    room: ["office", "utility"],
    tags: ["nas", "synology", "storage", "server"],
    electric: true,
    slots: [slot("status", "Status", "Status", ["binary_sensor", "sensor"])],
    parts: [box(0, 0, 1, 1, 0, 1, "dark", { edges: true }), ...[-0.27, -0.09, 0.09, 0.27].map((x) => box(x, 0.48, 0.16, 0.04, 0.12, 0.76, "dark", { edges: "faint" })), ...[-0.27, -0.09, 0.09, 0.27].map((x) => box(x, 0.49, 0.04, 0.02, 0.85, 0.04, "#3dff8a", bind("status", "blink")))],
  },
  {
    id: "server_rack",
    en: "Server rack",
    de: "Serverschrank",
    size: [0.6, 0.8, 1.6],
    group: "tech",
    room: ["office", "utility", "garage"],
    tags: ["rack", "server", "network", "19 inch"],
    electric: true,
    slots: [slot("status", "Status", "Status", ["binary_sensor", "sensor"])],
    parts: [box(0, 0, 1, 1, 0, 1, "dark", { edges: true }), box(0, 0.49, 0.9, 0.02, 0.05, 0.9, "glass", { edges: "faint" }), ...[0.15, 0.3, 0.45, 0.6, 0.75].map((y) => box(0, 0.4, 0.86, 0.1, y, 0.09, "metal", { edges: "faint" })), ...[0.15, 0.3, 0.45, 0.6, 0.75].map((y) => box(0.36, 0.46, 0.05, 0.02, y + 0.03, 0.03, "#3dff8a", bind("status", "blink")))],
  },
  {
    id: "air_purifier",
    en: "Air purifier",
    de: "Luftreiniger",
    size: [0.3, 0.3, 0.55],
    group: "appliance",
    room: ["living", "bedroom", "office", "kids"],
    tags: ["purifier", "air", "fan", "dyson", "ikea"],
    electric: true,
    slots: [slot("fan", "Fan", "Ventilator", ["fan", "switch"])],
    parts: [cyl(0, 0, 1, 1, 0, 0.93, "white", { edges: "faint" }), cyl(0, 0, 0.9, 0.9, 0.93, 0.03, "dark"), cyl(0, 0, 0.8, 0.8, 0.96, 0.04, "#37e0ff", bind("fan", "glow"))],
  },
  {
    id: "pedestal_fan",
    en: "Pedestal fan",
    de: "Standventilator",
    size: [0.45, 0.4, 1.2],
    group: "appliance",
    room: ["living", "bedroom", "office"],
    tags: ["fan", "ventilator", "cooling"],
    electric: true,
    parts: [
      cyl(0, 0, 0.8, 0.8, 0, 0.03, "dark"),
      cyl(0, 0, 0.07, 0.07, 0.03, 0.65, "metal"),
      cyl(0, 0.05, 0.2, 0.3, 0.64, 0.12, "dark", { axis: "z" }),
      cyl(0, 0.3, 1, 0.08, 0.5, 0.45, "metal", { axis: "z", edges: "faint" }),
      ...[0, 1, 2].map((k) => box(0, 0.27, 0.12, 0.02, 0.72 - 0.1, 0.2, "white", { rot: k * 60, spin: "z" })),
    ],
  },
  {
    id: "dehumidifier",
    en: "Dehumidifier (tank level)",
    de: "Luftentfeuchter (Tankfüllung)",
    size: [0.35, 0.25, 0.55],
    group: "appliance",
    room: ["utility", "bath", "bedroom"],
    tags: ["dehumidifier", "humidifier", "humidity"],
    electric: true,
    slots: [slot("tank", "Tank level (%)", "Tankfüllstand (%)", ["sensor", "binary_sensor"])],
    parts: [box(0, 0, 1, 1, 0, 1, "white", { edges: "faint" }), box(0, 0.47, 0.8, 0.06, 0.06, 0.38, "glass", { edges: "faint" }), box(0, 0.47, 0.76, 0.04, 0.07, 0.36, "#37a5ff", bind("tank", "level")), box(0, 0, 0.8, 0.8, 0.99, 0.01, "dark")],
  },
  {
    id: "video_doorbell",
    en: "Video doorbell",
    de: "Video-Türklingel",
    size: [0.06, 0.03, 0.14],
    group: "tech",
    room: ["hall", "garden"],
    tags: ["doorbell", "ring", "camera", "bell"],
    mount: "wall",
    wall_y: 1.3,
    slots: [slot("ding", "Button pressed", "Klingel gedrückt", ["binary_sensor", "event", "sensor"])],
    parts: [box(0, 0, 1, 1, 0, 1, "dark", { edges: "faint" }), cyl(0, 0.45, 0.5, 0.1, 0.62, 0.22, "dark", { axis: "z" }), cyl(0, 0.45, 0.5, 0.1, 0.15, 0.22, "#37e0ff", { axis: "z", ...bind("ding", "glow") })],
  },
  {
    id: "garage_opener",
    en: "Garage door opener",
    de: "Garagentorantrieb",
    size: [0.35, 0.6, 0.15],
    group: "tech",
    room: ["garage"],
    tags: ["garage", "opener", "drive", "motor"],
    mount: "ceiling",
    electric: true,
    slots: [slot("door", "Garage door", "Garagentor", ["cover", "binary_sensor"])],
    parts: [box(0, -0.25, 1, 0.5, 0.08, 0.92, "dark", { edges: true }), box(0, 0.25, 0.15, 0.5, 0.6, 0.3, "metal"), box(0, -0.25, 0.6, 0.4, 0, 0.1, "#ffd25a", bind("door", "glow"))],
  },
  {
    id: "lawn_mower",
    en: "Robot lawn mower with dock",
    de: "Mähroboter mit Ladestation",
    size: [0.6, 0.9, 0.3],
    group: "outdoor",
    room: ["garden"],
    tags: ["mower", "robot", "lawn", "automower"],
    electric: true,
    slots: [slot("mower", "Lawn mower", "Mähroboter", ["lawn_mower", "vacuum", "sensor", "binary_sensor"])],
    parts: [
      box(0, -0.4, 1, 0.2, 0, 0.1, "dark"),
      box(0, -0.45, 0.4, 0.1, 0.1, 0.5, "dark", { edges: true }),
      loft(0, 0.1, 0.85, 0.65, 0.05, 0.6, "#2f9e5b", { tw: 0.6, td: 0.4 }, { edges: true }),
      ...[-1, 1].map((sx) => cyl(sx * 0.42, -0.05, 0.12, 0.25, 0, 0.45, "dark", { axis: "x" })),
      box(0, 0.12, 0.12, 0.06, 0.65, 0.05, "#3dff8a", bind("mower", "blink")),
    ],
  },
  {
    id: "irrigation_valve",
    en: "Irrigation valve",
    de: "Bewässerungsventil",
    size: [0.15, 0.1, 0.15],
    group: "outdoor",
    room: ["garden"],
    tags: ["irrigation", "sprinkler", "water", "valve", "gardena"],
    slots: [slot("valve", "Valve or switch", "Ventil oder Schalter", ["valve", "switch"])],
    parts: [cyl(0, 0, 0.3, 1, 0.3, 0.3, "dark", { axis: "x" }), box(0, 0, 0.7, 0.8, 0.2, 0.7, "#2f9e5b", { edges: "faint" }), box(0, 0, 0.4, 0.4, 0.9, 0.1, "#37a5ff", bind("valve", "glow"))],
  },
  {
    id: "weather_station",
    en: "Weather station",
    de: "Wetterstation",
    size: [0.4, 0.4, 1.8],
    group: "outdoor",
    room: ["garden"],
    tags: ["weather", "rain", "wind", "temperature", "sensor"],
    family: "sensor",
    parts: [
      cyl(0, 0, 0.1, 0.1, 0, 0.85, "metal"),
      box(0, 0, 0.6, 0.6, 0.85, 0.08, "white", { edges: "faint" }),
      cyl(0, 0, 0.3, 0.3, 0.93, 0.04, "white"),
      ...[0, 1, 2].map((k) => box(0, 0, 0.9, 0.06, 0.98, 0.02, "dark", { rot: k * 60 })),
    ],
  },
  {
    id: "soundbar",
    en: "Soundbar",
    de: "Soundbar",
    size: [0.95, 0.12, 0.07],
    group: "media",
    room: ["living"],
    tags: ["soundbar", "sonos", "speaker", "tv"],
    mount: "surface",
    electric: true,
    slots: [slot("player", "Media player", "Mediaplayer", ["media_player"])],
    parts: [box(0, 0, 1, 1, 0, 1, "dark", { edges: "faint" }), box(0, 0.49, 0.1, 0.02, 0.4, 0.2, "#37e0ff", bind("player", "glow"))],
  },
  {
    id: "game_console",
    en: "Game console",
    de: "Spielkonsole",
    size: [0.1, 0.27, 0.35],
    group: "media",
    room: ["living", "kids", "hobby"],
    tags: ["playstation", "xbox", "console", "gaming"],
    mount: "surface",
    electric: true,
    slots: [slot("power", "Power or media player", "Strom oder Mediaplayer", ["media_player", "switch", "binary_sensor", "sensor"])],
    parts: [box(0, 0, 1, 1, 0, 1, "white", { edges: true }), box(0.15, 0, 0.4, 1, 0.08, 0.84, "dark"), box(-0.45, 0.4, 0.1, 0.05, 0.6, 0.25, "#37a5ff", bind("power", "glow"))],
  },
  {
    id: "coffee_machine",
    en: "Coffee machine",
    de: "Kaffeevollautomat",
    size: [0.25, 0.42, 0.36],
    group: "kitchen",
    room: ["kitchen"],
    tags: ["coffee", "espresso", "barista"],
    mount: "surface",
    electric: true,
    slots: [slot("power", "Power (switch or power sensor)", "Strom (Schalter oder Leistungssensor)", ["switch", "sensor", "binary_sensor"])],
    parts: [box(0, -0.1, 1, 0.8, 0, 1, "dark", { edges: true }), box(0, 0.36, 0.5, 0.25, 0.25, 0.35, "dark"), box(0, 0.35, 0.3, 0.3, 0.05, 0.03, "metal"), box(0, 0.3, 0.6, 0.02, 0.8, 0.08, "#ffd25a", bind("power", "glow"))],
  },
  {
    id: "microwave",
    en: "Microwave (door opens)",
    de: "Mikrowelle (Tür öffnet)",
    size: [0.48, 0.38, 0.28],
    group: "kitchen",
    room: ["kitchen"],
    tags: ["microwave", "oven"],
    mount: "surface",
    electric: true,
    slots: [slot("door", "Door sensor", "Türsensor", ["binary_sensor"]), slot("power", "Running (switch or power)", "Läuft (Schalter oder Leistung)", ["switch", "sensor", "binary_sensor"])],
    parts: [box(0, 0, 1, 0.96, 0, 1, "white", { edges: true }), box(-0.12, 0.485, 0.74, 0.03, 0.06, 0.88, "dark", { edges: "faint", ...bind("door", "open", { hinge: "left" }) }), box(0.38, 0.49, 0.2, 0.02, 0.15, 0.7, "#ffd25a", bind("power", "glow"))],
  },
  {
    id: "ev_bike_charger",
    en: "E-bike / scooter charger",
    de: "E-Bike-/Roller-Ladegerät",
    size: [0.2, 0.1, 0.12],
    group: "vehicle",
    room: ["garage", "hall", "utility"],
    tags: ["ebike", "scooter", "charger", "battery"],
    mount: "wall",
    wall_y: 0.8,
    electric: true,
    slots: [slot("charging", "Charging", "Lädt", ["switch", "binary_sensor", "sensor"])],
    parts: [box(0, 0, 1, 1, 0, 1, "dark", { edges: "faint" }), box(0, 0.48, 0.5, 0.04, 0.4, 0.2, "#3dff8a", bind("charging", "glow"))],
  },  // built-in wardrobes, floor to ceiling
  ...[2, 3, 4].map((n) => builtInWardrobe(n, false)),
  ...[2, 3, 4].map((n) => builtInWardrobe(n, true)),
  // glass sliding doors and Sonoff devices (fork-extra.ts)
  ...GLASS_DOORS,
  ...SONOFF,
  ...CAMERAS,
  // plants (fork-plants.ts)
  ...PLANTS,
];

/** The library as a pack (always installed in the fork). */
export const FORK_LIBRARY: FurniturePack = {
  id: FORK_PACK_ID,
  name: "NeonPlan Fork Library",
  publisher: "NeonPlan Fork",
  licensee: null,
  items: ITEMS.map(({ en, de, ...it }) => ({ ...it, name: { en, de } })),
};
