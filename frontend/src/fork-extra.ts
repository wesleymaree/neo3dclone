// Fork: more items of the built-in library (fork-library.ts) – glass sliding doors and Sonoff smart home devices.
// Devices name their slots; a placed item keeps the entity linked to each and its parts glow, blink or move with it.

import type { PackSlot, PartBind } from "./live-parts.ts";
import type { PackItem, PackPart } from "./packs.ts";

type Extra = Partial<PackPart>;
const box = (x: number, z: number, w: number, d: number, y: number, h: number, color: string, extra: Extra = {}): PackPart => ({ shape: "box", x, z, w, d, y, h, color, ...extra });
const cyl = (x: number, z: number, w: number, d: number, y: number, h: number, color: string, extra: Extra = {}): PackPart => ({ shape: "cyl", x, z, w, d, y, h, color, ...extra });
const loft = (x: number, z: number, w: number, d: number, y: number, h: number, color: string, top: { tx?: number; tz?: number; tw?: number; td?: number }, extra: Extra = {}): PackPart => ({ shape: "loft", x, z, w, d, y, h, color, ...top, ...extra });
const bind = (slot: string, kind: PartBind["kind"], more: Partial<PartBind> = {}): { bind: PartBind } => ({ bind: { slot, kind, ...more } });
const slot = (id: string, en: string, de: string, domains?: string[]): PackSlot => ({ id, name: { en, de }, ...(domains ? { domains } : {}) });

type Item = Omit<PackItem, "name"> & { en: string; de: string };

const DOOR_SLOT = slot("door", "Door sensor or drive", "Türsensor oder Antrieb", ["binary_sensor", "cover", "switch", "input_boolean"]);
const SONOFF_WHITE = "#f2f2ef";
const SONOFF_DARK = "#1c1e22";
const LED_BLUE = "#37a5ff";
const LED_GREEN = "#3dff8a";
const LED_RED = "#ff3b4f";

// ---------------------------------------------------------------- temperature & humidity sensors with a display
// Both readings come from their own slots (the item's entity stands in for the temperature); the view draws them on
// the screen part and in a small pin (view3d, climateDisplayItem). The thermometer and the drop glow with their sensor.
const TEMP_SLOT = slot("temperature", "Temperature", "Temperatur", ["sensor", "climate"]);
const HUM_SLOT = slot("humidity", "Humidity", "Luftfeuchte", ["sensor"]);
function climateDisplay(it: Omit<Item, "group"> & { screen: PackPart; icons: [number, number] }): Item {
  const { screen, icons, ...rest } = it;
  // the thermometer left and the drop right, under the screen
  const [y, s] = icons;
  const z = Math.min(0.5 - 0.03, screen.z + screen.d / 2 - 0.03);
  return {
    ...rest,
    group: "tech",
    family: "climate_display",
    tags: ["temperature", "humidity", "thermometer", "hygrometer", "temperatur", "luftfeuchte", "climate", "sensor", ...(rest.tags ?? [])],
    slots: [TEMP_SLOT, HUM_SLOT],
    parts: [...rest.parts, screen, box(-0.3, z, s, 0.06, y - s, s, "#ff6a4a", bind("temperature", "glow")), box(0.3, z, s, 0.06, y - s, s, "#37a5ff", bind("humidity", "glow"))],
  };
}

// ---------------------------------------------------------------- glass sliding doors (open and shut with their sensor)
export const GLASS_DOORS: Item[] = [
  {
    id: "glass_slide_single",
    en: "Glass sliding door (frameless)",
    de: "Glas-Schiebetür (rahmenlos)",
    size: [2.0, 0.08, 2.25],
    group: "architecture",
    room: [],
    tags: ["sliding door", "glass", "schiebetür", "glastür"],
    slots: [DOOR_SLOT],
    // closed: the pane covers the opening on the right half; open: it slides to the left half
    parts: [
      box(0, -0.3, 1, 0.3, 0.96, 0.03, "metal", { edges: true }),
      box(0.25, 0.2, 0.5, 0.2, 0.01, 0.94, "glass", { edges: "glow", ...bind("door", "slide", { axis: "x", amount: -0.5 }) }),
      ...[0.06, 0.44].map((x) => box(x, 0.0, 0.03, 0.4, 0.94, 0.04, "metal", bind("door", "slide", { axis: "x", amount: -0.5 }))),
      box(0.03, 0.35, 0.01, 0.15, 0.3, 0.3, "metal", bind("door", "slide", { axis: "x", amount: -0.5 })),
    ],
  },
  {
    id: "glass_slide_double",
    en: "Double glass sliding door (opens to both sides)",
    de: "Doppelte Glas-Schiebetür (öffnet zu beiden Seiten)",
    size: [3.0, 0.08, 2.25],
    group: "architecture",
    room: [],
    tags: ["sliding door", "glass", "bi-parting", "schiebetür", "glastür"],
    slots: [DOOR_SLOT],
    // two panes meet in the middle and part to the sides
    parts: [
      box(0, -0.3, 1, 0.3, 0.96, 0.03, "metal", { edges: true }),
      box(-0.125, 0.2, 0.25, 0.2, 0.01, 0.94, "glass", { edges: "glow", ...bind("door", "slide", { axis: "x", amount: -0.25 }) }),
      box(0.125, 0.2, 0.25, 0.2, 0.01, 0.94, "glass", { edges: "glow", ...bind("door", "slide", { axis: "x", amount: 0.25 }) }),
      box(-0.015, 0.35, 0.006, 0.15, 0.3, 0.3, "metal", bind("door", "slide", { axis: "x", amount: -0.25 })),
      box(0.015, 0.35, 0.006, 0.15, 0.3, 0.3, "metal", bind("door", "slide", { axis: "x", amount: 0.25 })),
    ],
  },
  {
    id: "glass_slide_black",
    en: "Black-framed glass sliding door (loft style)",
    de: "Glas-Schiebetür mit schwarzem Rahmen (Loft-Stil)",
    size: [2.0, 0.08, 2.25],
    group: "architecture",
    room: [],
    tags: ["sliding door", "glass", "loft", "crittall", "industrial", "schiebetür"],
    slots: [DOOR_SLOT],
    parts: [
      box(0, -0.3, 1, 0.3, 0.96, 0.03, "dark", { edges: true }),
      ...(() => {
        const b = bind("door", "slide", { axis: "x", amount: -0.5 });
        const frame = "#1a1a1c";
        return [
          box(0.25, 0.2, 0.48, 0.12, 0.02, 0.92, "glass", { edges: "faint", ...b }),
          ...[0.01, 0.49].map((x) => box(x, 0.2, 0.02, 0.3, 0.01, 0.94, frame, b)),
          ...[0.01, 0.33, 0.64, 0.93].map((y) => box(0.25, 0.2, 0.5, 0.3, y, 0.02, frame, b)),
          box(0.25, 0.2, 0.01, 0.3, 0.01, 0.94, frame, b),
        ];
      })(),
    ],
  },
  {
    id: "glass_shower_slide",
    en: "Sliding glass shower door",
    de: "Duschschiebetür aus Glas",
    size: [1.2, 0.08, 2.0],
    group: "bath",
    room: ["bath"],
    tags: ["shower", "glass", "sliding door", "dusche"],
    slots: [slot("door", "Door sensor", "Türsensor", ["binary_sensor"])],
    parts: [
      box(0, 0, 1, 0.3, 0.97, 0.03, "metal"),
      box(-0.25, -0.2, 0.5, 0.15, 0.01, 0.95, "glass", { edges: "glow" }),
      box(0.25, 0.2, 0.5, 0.15, 0.01, 0.95, "glass", { edges: "glow", ...bind("door", "slide", { axis: "x", amount: -0.45 }) }),
      box(0.04, 0.37, 0.01, 0.2, 0.45, 0.15, "metal", bind("door", "slide", { axis: "x", amount: -0.45 })),
    ],
  },
];

// ---------------------------------------------------------------- Sonoff devices
const sonoff = (it: Item): Item => ({ ...it, tags: ["sonoff", "ewelink", ...(it.tags ?? [])] });

export const SONOFF: Item[] = [
  sonoff({
    id: "sonoff_basic",
    en: "Sonoff Basic (inline switch)",
    de: "Sonoff Basic (Zwischenschalter)",
    size: [0.09, 0.04, 0.03],
    group: "tech",
    room: [],
    tags: ["basicr4", "relay", "switch"],
    mount: "surface",
    electric: true,
    slots: [slot("switch", "Switch", "Schalter", ["switch", "light", "fan"])],
    parts: [box(0, 0, 0.8, 1, 0, 1, SONOFF_WHITE, { edges: "faint" }), ...[-1, 1].map((sx) => box(sx * 0.45, 0, 0.1, 0.5, 0.2, 0.6, SONOFF_DARK)), cyl(0.15, 0.1, 0.06, 0.15, 0.95, 0.05, LED_BLUE, bind("switch", "glow"))],
  }),
  sonoff({
    id: "sonoff_mini",
    en: "Sonoff MINI (in-wall relay)",
    de: "Sonoff MINI (Unterputz-Relais)",
    size: [0.04, 0.04, 0.02],
    group: "tech",
    room: [],
    tags: ["mini r4", "minir4", "relay", "in-wall"],
    mount: "wall",
    wall_y: 1.1,
    electric: true,
    slots: [slot("switch", "Switch", "Schalter", ["switch", "light", "fan"])],
    parts: [box(0, 0, 1, 1, 0, 1, SONOFF_WHITE, { edges: "faint" }), cyl(0.25, 0.45, 0.15, 0.1, 0.7, 0.15, LED_BLUE, { axis: "z", ...bind("switch", "glow") })],
  }),
  sonoff({
    id: "sonoff_s26",
    en: "Sonoff S26 / S40 smart plug",
    de: "Sonoff S26 / S40 Zwischenstecker",
    size: [0.06, 0.07, 0.07],
    group: "tech",
    room: [],
    tags: ["s26", "s40", "plug", "socket", "power"],
    mount: "wall",
    wall_y: 0.3,
    electric: true,
    slots: [slot("switch", "Switch", "Schalter", ["switch", "light"])],
    parts: [box(0, 0, 1, 1, 0, 1, SONOFF_WHITE, { edges: "faint" }), cyl(0, 0.45, 0.5, 0.1, 0.25, 0.5, SONOFF_WHITE, { axis: "z" }), box(0, 0.48, 0.25, 0.04, 0.82, 0.06, LED_BLUE, bind("switch", "glow"))],
  }),
  sonoff({
    id: "sonoff_tx_ultimate",
    en: "Sonoff TX Ultimate (touch wall switch)",
    de: "Sonoff TX Ultimate (Touch-Wandschalter)",
    size: [0.086, 0.035, 0.086],
    group: "tech",
    room: [],
    tags: ["tx ultimate", "t5", "touch", "wall switch", "light switch"],
    mount: "wall",
    wall_y: 1.05,
    electric: true,
    slots: [slot("light", "Switch or light", "Schalter oder Licht", ["switch", "light"])],
    parts: [box(0, 0, 1, 1, 0, 1, SONOFF_DARK, { edges: "faint" }), box(0, 0.45, 0.8, 0.1, 0.06, 0.06, "#37e0ff", bind("light", "glow")), ...[-0.25, 0, 0.25].map((x) => box(x, 0.47, 0.12, 0.06, 0.45, 0.1, "#3a3e46"))],
  }),
  sonoff({
    id: "sonoff_m5",
    en: "Sonoff M5 wall switch (3 buttons)",
    de: "Sonoff M5 Wandschalter (3 Tasten)",
    size: [0.086, 0.035, 0.086],
    group: "tech",
    room: [],
    tags: ["m5", "switchman", "wall switch", "light switch"],
    mount: "wall",
    wall_y: 1.05,
    electric: true,
    slots: [slot("one", "Left button", "Linke Taste", ["switch", "light"]), slot("two", "Middle button", "Mittlere Taste", ["switch", "light"]), slot("three", "Right button", "Rechte Taste", ["switch", "light"])],
    parts: [
      box(0, 0, 1, 1, 0, 1, SONOFF_WHITE, { edges: "faint" }),
      ...(["one", "two", "three"] as const).flatMap((id, k) => {
        const x = -0.3 + k * 0.3;
        return [box(x, 0.42, 0.28, 0.16, 0.08, 0.84, SONOFF_WHITE, { edges: "faint" }), box(x, 0.49, 0.1, 0.02, 0.85, 0.04, LED_BLUE, bind(id, "glow"))];
      }),
    ],
  }),
  sonoff({
    id: "sonoff_nspanel",
    en: "Sonoff NSPanel (smart scene wall switch)",
    de: "Sonoff NSPanel (Szenen-Wandschalter)",
    size: [0.086, 0.036, 0.086],
    group: "tech",
    room: [],
    tags: ["nspanel", "panel", "display", "wall switch", "thermostat"],
    mount: "wall",
    wall_y: 1.1,
    electric: true,
    slots: [slot("one", "Left relay", "Linkes Relais", ["switch", "light"]), slot("two", "Right relay", "Rechtes Relais", ["switch", "light"])],
    parts: [
      box(0, 0, 1, 1, 0, 1, SONOFF_DARK, { edges: "faint" }),
      box(0, 0.45, 0.8, 0.1, 0.32, 0.6, SONOFF_DARK, { screen: true }),
      box(-0.2, 0.47, 0.3, 0.06, 0.08, 0.06, LED_BLUE, bind("one", "glow")),
      box(0.2, 0.47, 0.3, 0.06, 0.08, 0.06, LED_BLUE, bind("two", "glow")),
    ],
  }),
  sonoff({
    id: "sonoff_nspanel_pro",
    en: "Sonoff NSPanel Pro (smart home control panel)",
    de: "Sonoff NSPanel Pro (Smart-Home-Bedienfeld)",
    size: [0.086, 0.04, 0.12],
    group: "tech",
    room: ["hall", "living", "kitchen"],
    tags: ["nspanel pro", "panel", "display", "dashboard", "touchscreen"],
    mount: "wall",
    wall_y: 1.1,
    electric: true,
    parts: [box(0, 0, 1, 1, 0, 1, SONOFF_DARK, { edges: "faint" }), box(0, 0.45, 0.88, 0.1, 0.08, 0.84, SONOFF_DARK, { screen: true })],
  }),
  sonoff({
    id: "sonoff_ihost",
    en: "Sonoff iHost (smart home hub)",
    de: "Sonoff iHost (Smart-Home-Zentrale)",
    size: [0.13, 0.1, 0.13],
    group: "tech",
    room: ["living", "office", "hall", "utility"],
    tags: ["ihost", "hub", "zigbee", "matter", "gateway"],
    mount: "surface",
    electric: true,
    slots: [slot("status", "Status", "Status", ["binary_sensor", "sensor", "update"])],
    parts: [box(0, 0, 1, 1, 0, 1, SONOFF_WHITE, { edges: true }), box(0, 0.48, 0.5, 0.04, 0.15, 0.03, LED_GREEN, bind("status", "blink"))],
  }),
  sonoff({
    id: "sonoff_zbbridge",
    en: "Sonoff Zigbee Bridge Pro",
    de: "Sonoff Zigbee Bridge Pro",
    size: [0.09, 0.09, 0.025],
    group: "tech",
    room: [],
    tags: ["zbbridge", "zigbee", "bridge", "gateway"],
    mount: "surface",
    electric: true,
    slots: [slot("status", "Status", "Status", ["binary_sensor", "sensor"])],
    parts: [cyl(0, 0, 1, 1, 0, 1, SONOFF_WHITE, { edges: "faint" }), cyl(0, 0, 0.12, 0.12, 0.95, 0.05, LED_BLUE, bind("status", "blink"))],
  }),
  sonoff({
    id: "sonoff_dongle",
    en: "Sonoff Zigbee USB dongle",
    de: "Sonoff Zigbee-USB-Stick",
    size: [0.03, 0.12, 0.015],
    group: "tech",
    room: [],
    tags: ["zbdongle", "dongle-e", "dongle-p", "zigbee", "usb", "coordinator"],
    mount: "surface",
    parts: [box(0, 0.05, 1, 0.75, 0, 1, SONOFF_WHITE, { edges: "faint" }), box(0, -0.4, 0.6, 0.2, 0.25, 0.5, "metal"), cyl(0, 0.35, 0.35, 0.1, 0.9, 0.1, LED_GREEN)],
  }),
  sonoff({
    id: "sonoff_snzb01",
    en: "Sonoff SNZB-01 button",
    de: "Sonoff SNZB-01 Taster",
    size: [0.045, 0.045, 0.015],
    group: "tech",
    room: [],
    tags: ["snzb-01", "button", "wireless switch", "zigbee"],
    mount: "surface",
    family: "sensor",
    parts: [cyl(0, 0, 1, 1, 0, 0.7, SONOFF_WHITE, { edges: "faint" }), cyl(0, 0, 0.75, 0.75, 0.7, 0.3, SONOFF_WHITE)],
  }),
  sonoff(
    climateDisplay({
      id: "sonoff_snzb02d",
      en: "Sonoff SNZB-02D temperature & humidity (display)",
      de: "Sonoff SNZB-02D Temperatur & Feuchte (Display)",
      size: [0.065, 0.02, 0.065],
      room: [],
      tags: ["snzb-02d", "snzb-02p", "lcd", "zigbee"],
      mount: "wall",
      wall_y: 1.5,
      parts: [box(0, -0.1, 1, 0.8, 0, 1, SONOFF_WHITE, { edges: "faint" }), box(0, 0.4, 0.84, 0.15, 0.08, 0.84, "#c9d3c4", { edges: "faint" })],
      screen: box(0, 0.46, 0.76, 0.06, 0.2, 0.7, "dark", { screen: true }),
      icons: [0.12, 0.09],
    }),
  ),
  sonoff({
    id: "sonoff_snzb03",
    en: "Sonoff SNZB-03 motion sensor",
    de: "Sonoff SNZB-03 Bewegungsmelder",
    size: [0.045, 0.04, 0.045],
    group: "tech",
    room: [],
    tags: ["snzb-03", "snzb-03p", "motion", "pir", "zigbee"],
    mount: "wall",
    wall_y: 2.1,
    family: "sensor",
    slots: [slot("motion", "Motion", "Bewegung", ["binary_sensor"])],
    parts: [box(0, -0.2, 1, 0.6, 0, 1, SONOFF_WHITE, { edges: "faint" }), cyl(0, 0.3, 0.7, 0.4, 0.15, 0.7, "#e8e8e4", { axis: "z" }), cyl(0, 0.45, 0.15, 0.1, 0.75, 0.15, LED_RED, { axis: "z", ...bind("motion", "glow") })],
  }),
  sonoff({
    id: "sonoff_snzb04",
    en: "Sonoff SNZB-04 door/window sensor",
    de: "Sonoff SNZB-04 Tür-/Fensterkontakt",
    size: [0.06, 0.02, 0.05],
    group: "tech",
    room: [],
    tags: ["snzb-04", "snzb-04p", "contact", "door", "window", "zigbee"],
    mount: "wall",
    wall_y: 1.9,
    family: "sensor",
    slots: [slot("contact", "Contact", "Kontakt", ["binary_sensor"])],
    parts: [box(-0.15, 0, 0.65, 1, 0, 1, SONOFF_WHITE, { edges: "faint" }), box(0.38, 0, 0.24, 1, 0.25, 0.5, SONOFF_WHITE), box(-0.15, 0.45, 0.12, 0.1, 0.7, 0.12, LED_BLUE, bind("contact", "glow"))],
  }),
  sonoff({
    id: "sonoff_snzb06p",
    en: "Sonoff SNZB-06P presence sensor",
    de: "Sonoff SNZB-06P Präsenzsensor",
    size: [0.08, 0.03, 0.08],
    group: "tech",
    room: [],
    tags: ["snzb-06p", "presence", "mmwave", "occupancy", "zigbee"],
    mount: "wall",
    wall_y: 2.0,
    family: "sensor",
    slots: [slot("presence", "Presence", "Anwesenheit", ["binary_sensor"])],
    parts: [cyl(0, 0, 1, 1, 0, 1, SONOFF_WHITE, { axis: "z", edges: "faint" }), cyl(0, 0.45, 0.2, 0.1, 0.4, 0.2, LED_GREEN, { axis: "z", ...bind("presence", "glow") })],
  }),
  sonoff({
    id: "sonoff_snzb05p",
    en: "Sonoff SNZB-05P water leak sensor",
    de: "Sonoff SNZB-05P Wassermelder",
    size: [0.06, 0.06, 0.025],
    group: "tech",
    room: ["bath", "kitchen", "utility"],
    tags: ["snzb-05p", "leak", "water", "zigbee"],
    family: "sensor",
    slots: [slot("leak", "Leak", "Wasser", ["binary_sensor"])],
    parts: [box(0, 0, 1, 1, 0, 0.85, SONOFF_WHITE, { edges: "faint" }), box(0, 0, 0.4, 0.4, 0.85, 0.15, LED_BLUE, bind("leak", "glow"))],
  }),
  sonoff({
    id: "sonoff_trvzb",
    en: "Sonoff TRVZB radiator valve",
    de: "Sonoff TRVZB Heizkörperthermostat",
    size: [0.055, 0.1, 0.055],
    group: "heating",
    room: ["living", "bedroom", "office", "bath", "kids"],
    tags: ["trvzb", "trv", "radiator", "thermostat", "climate", "zigbee"],
    mount: "wall",
    wall_y: 0.5,
    slots: [slot("climate", "Climate", "Klima", ["climate"])],
    parts: [cyl(0, 0, 1, 1, 0, 1, SONOFF_WHITE, { axis: "z", edges: "faint" }), box(0, 0.47, 0.5, 0.06, 0.55, 0.25, SONOFF_DARK), box(0, 0.49, 0.3, 0.02, 0.6, 0.15, "#ff8a3d", bind("climate", "glow"))],
  }),
  sonoff({
    id: "sonoff_powr320d",
    en: "Sonoff POWR320D power meter switch (DIN rail)",
    de: "Sonoff POWR320D Energiemess-Schalter (Hutschiene)",
    size: [0.036, 0.07, 0.09],
    group: "energy",
    room: ["utility", "garage", "hall"],
    tags: ["powr320d", "pow elite", "power meter", "din", "energy"],
    mount: "wall",
    wall_y: 1.6,
    electric: true,
    slots: [slot("switch", "Switch", "Schalter", ["switch"]), slot("power", "Power (sensor)", "Leistung (Sensor)", ["sensor"])],
    parts: [box(0, -0.1, 1, 0.8, 0, 1, SONOFF_WHITE, { edges: true }), box(0, 0.4, 0.8, 0.2, 0.3, 0.4, SONOFF_WHITE), box(0, 0.49, 0.7, 0.02, 0.55, 0.12, "#37e0ff", bind("power", "glow")), box(0, 0.49, 0.3, 0.02, 0.35, 0.08, LED_GREEN, bind("switch", "glow"))],
  }),
  sonoff({
    id: "sonoff_cam_pt",
    en: "Sonoff Cam Pan-Tilt (indoor camera)",
    de: "Sonoff Cam Pan-Tilt (Innenkamera)",
    size: [0.08, 0.08, 0.12],
    group: "tech",
    room: ["living", "hall", "kids"],
    tags: ["camera", "cam", "pan tilt", "security"],
    mount: "surface",
    electric: true,
    slots: [slot("camera", "Camera or motion", "Kamera oder Bewegung", ["camera", "binary_sensor"])],
    parts: [cyl(0, 0, 1, 1, 0, 0.35, SONOFF_WHITE, { edges: "faint" }), cyl(0, 0, 0.9, 0.9, 0.35, 0.6, SONOFF_WHITE, { edges: "faint" }), cyl(0, 0.4, 0.45, 0.2, 0.5, 0.35, SONOFF_DARK, { axis: "z" }), cyl(0, 0.45, 0.1, 0.1, 0.8, 0.06, LED_BLUE, { axis: "z", ...bind("camera", "glow") })],
  }),
];

export const CLIMATE_SENSORS: Item[] = [
  climateDisplay({
    id: "climate_sensor",
    en: "Temperature & humidity sensor (display, wall)",
    de: "Temperatur- & Feuchtesensor (Display, Wand)",
    size: [0.07, 0.025, 0.07],
    room: [],
    mount: "wall",
    wall_y: 1.5,
    parts: [box(0, -0.1, 1, 0.8, 0, 1, "white", { edges: "faint" })],
    screen: box(0, 0.4, 0.84, 0.2, 0.22, 0.7, "dark", { screen: true }),
    icons: [0.14, 0.1],
  }),
  climateDisplay({
    id: "climate_display_desk",
    en: "Thermo-hygrometer (desk display)",
    de: "Thermo-Hygrometer (Tischdisplay)",
    size: [0.1, 0.05, 0.08],
    room: ["living", "bedroom", "office", "kids", "kitchen"],
    tags: ["desk", "table"],
    mount: "surface",
    // an upright display on a small foot
    parts: [box(0, 0, 1, 1, 0, 0.08, "white", { edges: "faint" }), box(0, -0.1, 1, 0.5, 0.06, 0.94, "white", { edges: "faint" })],
    screen: box(0, 0.19, 0.82, 0.08, 0.24, 0.66, "dark", { screen: true }),
    icons: [0.16, 0.1],
  }),
  climateDisplay({
    id: "climate_display_round",
    en: "Round temperature & humidity display (wall)",
    de: "Rundes Temperatur- & Feuchte-Display (Wand)",
    size: [0.08, 0.025, 0.08],
    room: [],
    mount: "wall",
    wall_y: 1.5,
    parts: [cyl(0, -0.1, 1, 0.8, 0, 1, "white", { axis: "z", edges: "faint" })],
    screen: box(0, 0.4, 0.6, 0.2, 0.25, 0.55, "dark", { screen: true }),
    icons: [0.2, 0.08],
  }),
  climateDisplay({
    id: "climate_display_large",
    en: "Large climate display (e-ink, wall)",
    de: "Großes Klima-Display (E-Ink, Wand)",
    size: [0.14, 0.02, 0.1],
    room: ["living", "hall", "kitchen", "office"],
    tags: ["e-ink", "e-paper", "large"],
    mount: "wall",
    wall_y: 1.5,
    parts: [box(0, -0.1, 1, 0.8, 0, 1, "#2a2d33", { edges: "faint" })],
    screen: box(0, 0.4, 0.9, 0.2, 0.18, 0.76, "dark", { screen: true }),
    icons: [0.14, 0.07],
  }),
];

// ---------------------------------------------------------------- cameras: linked to a camera entity, a tap shows its picture
// Every camera model has a "motion" slot: its little red light glows while the sensor detects something, and a new
// detection pops up the camera's picture (view3d).
const MOTION_SLOT = slot("motion", "Motion sensor (pops up the picture)", "Bewegungsmelder (zeigt das Bild)", ["binary_sensor"]);
/** The motion light: a small red dot at (x, z), `y` up, `s` wide (shares of the item). */
const led = (x: number, z: number, y: number, s = 0.08): PackPart => box(x, z, s, Math.min(s, 0.06), y, s, LED_RED, bind("motion", "glow"));
const cam = (it: Item, light: PackPart): Item => ({
  ...it,
  group: "tech",
  family: "camera",
  electric: true,
  tags: ["camera", "kamera", "cctv", "security", ...(it.tags ?? [])],
  slots: [MOTION_SLOT],
  parts: [...it.parts, light],
});
const LENS = "#0b111f";
const HOUSING = "#e9e9e6";
const DOME = "#2a3040";

export const CAMERAS: Item[] = [
  cam(
    {
      id: "camera_dome",
      en: "Dome camera (ceiling)",
      de: "Dome-Kamera (Decke)",
      size: [0.14, 0.14, 0.1],
      room: [],
      tags: ["dome", "ceiling"],
      mount: "ceiling",
      parts: [cyl(0, 0, 1, 1, 0.7, 0.3, HOUSING, { edges: "faint" }), loft(0, 0, 0.55, 0.55, 0.15, 0.55, DOME, { tw: 0.85, td: 0.85 }), cyl(0, 0, 0.4, 0.4, 0, 0.15, DOME), cyl(0.1, 0.1, 0.18, 0.18, 0.05, 0.12, LENS)],
    },
    led(0.3, 0.3, 0.72),
  ),
  cam(
    {
      id: "camera_dome_wall",
      en: "Dome camera (wall)",
      de: "Dome-Kamera (Wand)",
      size: [0.14, 0.16, 0.16],
      room: [],
      tags: ["dome", "wall", "outdoor"],
      mount: "wall",
      wall_y: 2.4,
      parts: [box(0, -0.45, 0.6, 0.1, 0.1, 0.8, HOUSING, { edges: "faint" }), box(0, -0.25, 0.25, 0.35, 0.55, 0.2, HOUSING), cyl(0, 0.1, 0.9, 0.8, 0.55, 0.25, HOUSING, { edges: "faint" }), loft(0, 0.1, 0.45, 0.4, 0.05, 0.5, DOME, { tw: 0.8, td: 0.7 }), cyl(0, 0.22, 0.2, 0.15, 0.12, 0.15, LENS, { axis: "z" })],
    },
    led(0.25, 0.4, 0.62),
  ),
  cam(
    {
      id: "camera_bullet",
      en: "Bullet camera (wall, outdoor)",
      de: "Bullet-Kamera (Wand, außen)",
      size: [0.09, 0.3, 0.12],
      room: ["garden", "garage"],
      tags: ["bullet", "outdoor", "wall"],
      mount: "wall",
      wall_y: 2.4,
      parts: [box(0, -0.42, 0.9, 0.16, 0.1, 0.8, HOUSING, { edges: "faint" }), box(0, -0.25, 0.3, 0.25, 0.4, 0.15, HOUSING), cyl(0, 0.12, 0.9, 0.7, 0.3, 0.55, HOUSING, { axis: "z", edges: "faint" }), box(0, 0.12, 1, 0.75, 0.82, 0.08, HOUSING), cyl(0, 0.48, 0.5, 0.04, 0.4, 0.38, LENS, { axis: "z" })],
    },
    led(0.3, 0.47, 0.32),
  ),
  cam(
    {
      id: "camera_turret",
      en: "Turret camera (ceiling)",
      de: "Turret-Kamera (Decke)",
      size: [0.12, 0.12, 0.11],
      room: [],
      tags: ["turret", "eyeball", "ceiling"],
      mount: "ceiling",
      parts: [cyl(0, 0, 1, 1, 0.8, 0.2, HOUSING, { edges: "faint" }), cyl(0, 0, 0.75, 0.75, 0.15, 0.65, HOUSING, { edges: "faint" }), cyl(0, 0.2, 0.3, 0.4, 0.2, 0.3, LENS, { axis: "z" })],
    },
    led(0, 0.4, 0.55),
  ),
  cam(
    {
      id: "camera_turret_wall",
      en: "Turret camera (wall)",
      de: "Turret-Kamera (Wand)",
      size: [0.12, 0.15, 0.13],
      room: [],
      tags: ["turret", "eyeball", "wall", "outdoor"],
      mount: "wall",
      wall_y: 2.4,
      parts: [cyl(0, -0.42, 0.9, 0.16, 0.05, 0.9, HOUSING, { axis: "z", edges: "faint" }), cyl(0, 0.05, 0.8, 0.8, 0.1, 0.75, HOUSING, { edges: "faint" }), cyl(0, 0.4, 0.3, 0.2, 0.35, 0.3, LENS, { axis: "z" })],
    },
    led(0, 0.47, 0.7),
  ),
  cam(
    {
      id: "camera_ptz",
      en: "PTZ camera (pan-tilt-zoom, wall)",
      de: "PTZ-Kamera (schwenk-, neig- und zoombar, Wand)",
      size: [0.22, 0.3, 0.32],
      room: ["garden", "garage"],
      tags: ["ptz", "pan tilt zoom", "outdoor", "wall"],
      mount: "wall",
      wall_y: 2.6,
      parts: [box(0, -0.45, 0.5, 0.1, 0.5, 0.45, HOUSING, { edges: "faint" }), box(0, -0.2, 0.25, 0.45, 0.82, 0.12, HOUSING), cyl(0, 0.15, 0.6, 0.6, 0.62, 0.32, HOUSING, { edges: "faint" }), loft(0, 0.15, 0.3, 0.3, 0.12, 0.5, DOME, { tw: 0.6, td: 0.6 }), cyl(0, 0.15, 0.3, 0.3, 0.02, 0.1, DOME), cyl(0, 0.28, 0.2, 0.06, 0.18, 0.2, LENS, { axis: "z" })],
    },
    led(0.2, 0.4, 0.75, 0.06),
  ),
  cam(
    {
      id: "camera_arm_wall",
      en: "Camera on wall arm",
      de: "Kamera am Wandarm",
      size: [0.12, 0.4, 0.2],
      room: ["garden", "garage", "hall"],
      tags: ["wall", "arm", "bracket", "outdoor"],
      mount: "wall",
      wall_y: 2.5,
      parts: [box(0, -0.46, 0.6, 0.08, 0.2, 0.6, HOUSING, { edges: "faint" }), box(0, -0.15, 0.15, 0.55, 0.45, 0.1, "metal"), cyl(0, 0.2, 0.85, 0.6, 0.25, 0.5, HOUSING, { axis: "z", edges: "faint" }), box(0, 0.2, 1, 0.6, 0.75, 0.06, HOUSING), cyl(0, 0.48, 0.45, 0.04, 0.33, 0.35, LENS, { axis: "z" })],
    },
    led(0.3, 0.47, 0.3),
  ),
  cam(
    {
      id: "camera_corner",
      en: "Corner camera",
      de: "Eckkamera",
      size: [0.14, 0.14, 0.12],
      room: [],
      tags: ["corner", "wall", "indoor"],
      mount: "wall",
      wall_y: 2.3,
      parts: [loft(0, -0.2, 1, 0.6, 0, 1, HOUSING, { tz: -0.3, tw: 0.2, td: 0.4 }, { edges: "faint" }), cyl(0, 0.25, 0.4, 0.3, 0.3, 0.35, LENS, { axis: "z" })],
    },
    led(0.25, 0.3, 0.75),
  ),
  cam(
    {
      id: "camera_indoor_wall",
      en: "Indoor camera (wall-mounted)",
      de: "Innenkamera (an der Wand)",
      size: [0.07, 0.12, 0.1],
      room: ["living", "hall", "kids", "office"],
      tags: ["indoor", "wall"],
      mount: "wall",
      wall_y: 2.1,
      parts: [box(0, -0.45, 0.8, 0.1, 0.1, 0.6, HOUSING, { edges: "faint" }), box(0, -0.2, 0.2, 0.4, 0.35, 0.12, HOUSING), box(0, 0.15, 1, 0.6, 0.2, 0.8, HOUSING, { edges: "faint" }), cyl(0, 0.44, 0.55, 0.06, 0.4, 0.4, LENS, { axis: "z" })],
    },
    led(0.3, 0.46, 0.84),
  ),
  cam(
    {
      id: "camera_indoor_cube",
      en: "Indoor camera (cube)",
      de: "Innenkamera (Würfel)",
      size: [0.06, 0.06, 0.1],
      room: ["living", "hall", "kids", "office"],
      tags: ["indoor", "wyze", "cube"],
      mount: "surface",
      parts: [box(0, 0, 0.8, 0.8, 0, 0.15, HOUSING, { edges: "faint" }), box(0, 0, 0.2, 0.2, 0.15, 0.25, HOUSING), box(0, 0, 1, 1, 0.4, 0.6, HOUSING, { edges: "faint" }), cyl(0, 0.48, 0.55, 0.04, 0.5, 0.35, LENS, { axis: "z" })],
    },
    led(0.35, 0.47, 0.88),
  ),
  cam(
    {
      id: "camera_indoor_pan",
      en: "Indoor pan-tilt camera",
      de: "Schwenkbare Innenkamera",
      size: [0.09, 0.09, 0.12],
      room: ["living", "hall", "kids", "office"],
      tags: ["indoor", "pan tilt", "tapo", "ezviz"],
      mount: "surface",
      parts: [cyl(0, 0, 1, 1, 0, 0.45, HOUSING, { edges: "faint" }), cyl(0, 0, 0.9, 0.9, 0.45, 0.55, HOUSING, { edges: "faint" }), cyl(0, 0.36, 0.45, 0.25, 0.55, 0.3, LENS, { axis: "z" })],
    },
    led(0, 0.45, 0.3),
  ),
  cam(
    {
      id: "camera_floodlight",
      en: "Floodlight camera",
      de: "Flutlicht-Kamera",
      size: [0.36, 0.18, 0.2],
      room: ["garden", "garage"],
      tags: ["floodlight", "outdoor", "light", "ring", "wall"],
      mount: "wall",
      wall_y: 2.6,
      parts: [box(0, -0.42, 0.25, 0.16, 0.4, 0.6, DOME, { edges: "faint" }), ...[-1, 1].map((sx) => loft(sx * 0.3, 0.1, 0.35, 0.6, 0.45, 0.5, DOME, { tx: sx * 0.31, tz: 0.15, tw: 0.38, td: 0.6 }, { edges: "faint" })), ...[-1, 1].map((sx) => box(sx * 0.32, 0.43, 0.34, 0.1, 0.5, 0.4, "#ffe8a0")), cyl(0, 0.25, 0.25, 0.5, 0.05, 0.3, DOME, { axis: "z" })],
    },
    led(0.12, 0.46, 0.15, 0.05),
  ),
  cam(
    {
      id: "camera_battery_solar",
      en: "Battery camera with solar panel",
      de: "Akku-Kamera mit Solarpanel",
      size: [0.14, 0.2, 0.3],
      room: ["garden", "garage"],
      tags: ["battery", "solar", "wireless", "outdoor", "eufy", "blink", "wall"],
      mount: "wall",
      wall_y: 2.4,
      parts: [box(0, -0.45, 0.6, 0.1, 0.1, 0.3, HOUSING), box(0, 0.1, 0.9, 0.55, 0.05, 0.35, HOUSING, { edges: "faint" }), cyl(0, 0.38, 0.35, 0.05, 0.13, 0.2, LENS, { axis: "z" }), loft(0, -0.2, 0.15, 0.15, 0.4, 0.2, "metal", { tz: -0.1, tw: 0.1, td: 0.1 }), loft(0, -0.05, 1, 0.5, 0.6, 0.4, "#1d2b4a", { tz: 0.15, tw: 1, td: 0.3 }, { edges: true })],
    },
    led(0.3, 0.38, 0.3, 0.06),
  ),
  cam(
    {
      id: "camera_doorbell",
      en: "Doorbell camera",
      de: "Türklingel-Kamera",
      size: [0.06, 0.03, 0.14],
      room: ["hall", "garden"],
      tags: ["doorbell", "ring", "video doorbell", "bell", "wall"],
      mount: "wall",
      wall_y: 1.3,
      parts: [box(0, 0, 1, 1, 0, 1, "#1d1f24", { edges: "faint" }), cyl(0, 0.45, 0.55, 0.1, 0.65, 0.22, LENS, { axis: "z" }), cyl(0, 0.45, 0.5, 0.1, 0.15, 0.22, "#37e0ff", { axis: "z" })],
    },
    led(0, 0.47, 0.88, 0.1),
  ),
  cam(
    {
      id: "camera_baby_monitor",
      en: "Baby monitor camera",
      de: "Babyphone-Kamera",
      size: [0.1, 0.1, 0.18],
      room: ["kids", "bedroom"],
      tags: ["baby", "monitor", "nursery", "babyphone"],
      mount: "surface",
      parts: [cyl(0, 0, 1, 1, 0, 0.12, HOUSING, { edges: "faint" }), cyl(0, 0, 0.18, 0.18, 0.12, 0.4, HOUSING), cyl(0, 0, 0.8, 0.8, 0.52, 0.48, HOUSING, { edges: "faint" }), cyl(0, 0.35, 0.4, 0.3, 0.62, 0.25, LENS, { axis: "z" })],
    },
    led(0, 0.4, 0.88, 0.06),
  ),
];
