import assert from "node:assert/strict";
import { test } from "node:test";
import { FORK_LIBRARY, FORK_PACK_ID } from "./fork-library.ts";
import { buildIndex, basicTypes, KINDS, ROOMS } from "./library-index.ts";
import { liveGroups } from "./live-parts.ts";
import type { Furniture } from "./model.ts";
import { packMotion, packType, setPacks } from "./packs.ts";
import { pushFurniture, pushPackLive } from "./viewer/furniture.ts";
import { GeoBuffer, LineBuffer } from "./viewer/geo.ts";

test("every library item is well formed: parts inside its box, known categories, slots for its live parts", () => {
  assert.ok(FORK_LIBRARY.items.length >= 85);
  const ids = new Set<string>();
  for (const it of FORK_LIBRARY.items) {
    assert.ok(!ids.has(it.id), `duplicate ${it.id}`);
    ids.add(it.id);
    assert.ok(it.name.en && it.name.de, it.id);
    assert.ok(it.size.every((m) => m > 0 && m < 5), it.id);
    assert.ok(!it.group || (KINDS as readonly string[]).includes(it.group), `${it.id}: group ${it.group}`);
    for (const r of it.room ?? []) assert.ok((ROOMS as readonly string[]).includes(r), `${it.id}: room ${r}`);
    for (const p of it.parts) {
      assert.ok(p.w > 0 && p.w <= 1 && p.d > 0 && p.d <= 1 && p.h > 0 && p.h <= 1, `${it.id}: part size`);
      assert.ok(p.y >= 0 && p.y + p.h <= 1.0001, `${it.id}: part height ${p.y}+${p.h}`);
      // the part stays inside the item's box (a loft's top as well)
      assert.ok(Math.abs(p.x) + p.w / 2 <= 0.5001 && Math.abs(p.z) + p.d / 2 <= 0.5001, `${it.id}: part outside ${p.x},${p.z}`);
      if (p.shape === "loft") assert.ok(Math.abs(p.tx ?? p.x) + (p.tw ?? p.w) / 2 <= 0.5001 && Math.abs(p.tz ?? p.z) + (p.td ?? p.d) / 2 <= 0.5001, `${it.id}: loft top outside`);
    }
    // every slot a live part uses is named, and every named slot is used (or the item follows one entity)
    const used = new Set(it.parts.flatMap((p) => (p.bind ? [p.bind.slot] : [])));
    const named = new Set((it.slots ?? []).map((s) => s.id));
    for (const s of used) assert.ok(named.has(s), `${it.id}: slot ${s} has no name`);
    for (const s of named) assert.ok(used.has(s), `${it.id}: slot ${s} is not used`);
  }
});

test("the library shows in the furniture library and every item draws", () => {
  setPacks([FORK_LIBRARY]);
  const entries = buildIndex({ packs: [FORK_LIBRARY], basics: basicTypes([]), language: "en", basicName: (t) => t, basicNameEn: (t) => t, kindName: (k) => k, size: () => [1, 1, 1], previews: null });
  const own = entries.filter((e) => e.pack === FORK_PACK_ID);
  assert.equal(own.length, FORK_LIBRARY.items.length);
  for (const it of FORK_LIBRARY.items) {
    const buf = new GeoBuffer();
    const f: Furniture = { id: "f", type: packType(FORK_PACK_ID, it.id), x: 0, z: 0, rotation: 0, w: it.size[0], d: it.size[1], h: it.size[2], variant: null, entity: null, power: null };
    pushFurniture(buf, new LineBuffer(), new GeoBuffer(), f);
    assert.ok(buf.p.every(Number.isFinite), it.id);
    for (const key of liveGroups(it.parts).keys()) assert.ok(pushPackLive(new GeoBuffer(), it, ...it.size, key), `${it.id}: live ${key}`);
  }
  setPacks([]);
});

test("sliding doors slide sideways with their slot; curtains and blinds follow a cover", () => {
  const barn = FORK_LIBRARY.items.find((it) => it.id === "barn_door")!;
  const [key, group] = [...liveGroups(barn.parts)][0];
  assert.deepEqual([group.bind.kind, group.bind.axis, group.bind.amount], ["slide", "x", -0.5]);
  const made = pushPackLive(new GeoBuffer(), barn, ...barn.size, key)!;
  // the width the door slides along: open, it travels half of it to the left
  assert.equal(made.width, barn.size[0]);
  const wardrobe = FORK_LIBRARY.items.find((it) => it.id === "sliding_wardrobe")!;
  assert.deepEqual([...liveGroups(wardrobe.parts).values()].map((g) => g.bind.slot).sort(), ["left", "right"]);
  assert.equal(packMotion(packType(FORK_PACK_ID, "curtains_curtain_motor")), "curtain");
  assert.equal(packMotion(packType(FORK_PACK_ID, "sheer_curtain_motor")), "curtain");
  assert.equal(packMotion(packType(FORK_PACK_ID, "blind_screen_roll")), "screen");
  assert.equal(packMotion("pack:mastershort.living:curtain_motor"), "curtain");
  assert.equal(packMotion("pack:x:not_a_curtain_motorx"), null);
});

test("the library's plants are plants: the watering alert works on each", async () => {
  const { isPackPlant } = await import("./household.ts");
  setPacks([FORK_LIBRARY]);
  const plants = FORK_LIBRARY.items.filter((it) => it.group === "plant");
  assert.ok(plants.length >= 30);
  for (const it of plants) assert.ok(isPackPlant(packType(FORK_PACK_ID, it.id)), it.id);
  // a sofa is not
  assert.ok(!isPackPlant(packType(FORK_PACK_ID, "sofa_two")));
  setPacks([]);
});

test("the double glass door's panes part to both sides with one sensor; Sonoff devices are tagged", () => {
  const door = FORK_LIBRARY.items.find((it) => it.id === "glass_slide_double")!;
  const groups = [...liveGroups(door.parts).values()];
  assert.deepEqual(groups.map((g) => g.bind.slot), ["door", "door"]);
  assert.deepEqual(groups.map((g) => Math.sign(g.bind.amount ?? 0)).sort(), [-1, 1]);
  const sonoff = FORK_LIBRARY.items.filter((it) => it.tags?.includes("sonoff"));
  assert.ok(sonoff.length >= 18);
  assert.ok(sonoff.every((it) => it.name.en.startsWith("Sonoff")));
});

test("camera models are cameras: they take a camera entity and a tap shows its picture", async () => {
  const { isPackCamera } = await import("./packs.ts");
  setPacks([FORK_LIBRARY]);
  const cams = FORK_LIBRARY.items.filter((it) => it.family === "camera");
  assert.ok(cams.length >= 15);
  for (const it of cams) assert.ok(isPackCamera(packType(FORK_PACK_ID, it.id)) && it.electric, it.id);
  // every camera has a motion slot whose light glows, and there are wall-mounted ones
  for (const it of cams) {
    assert.deepEqual(it.slots?.map((x) => x.id), ["motion"], it.id);
    assert.ok(it.parts.some((p) => p.bind?.slot === "motion" && p.bind.kind === "glow"), it.id);
  }
  assert.ok(cams.filter((it) => it.mount === "wall").length >= 9);
  assert.ok(!isPackCamera(packType(FORK_PACK_ID, "smart_speaker")));
  assert.ok(!isPackCamera("camera_wall"));
  setPacks([]);
});

test("temperature & humidity displays take both sensors apart and have a screen for the readings", async () => {
  const { isPackClimateDisplay, packScreen } = await import("./packs.ts");
  setPacks([FORK_LIBRARY]);
  const displays = FORK_LIBRARY.items.filter((it) => it.family === "climate_display");
  assert.ok(displays.length >= 5);
  for (const it of displays) {
    const type = packType(FORK_PACK_ID, it.id);
    assert.ok(isPackClimateDisplay(type), it.id);
    assert.deepEqual(it.slots?.map((x) => x.id), ["temperature", "humidity"], it.id);
    assert.ok(packScreen(type), `${it.id}: a screen`);
    // the screen stands in front of the body, so the whole picture shows
    const screen = it.parts.find((p) => p.screen)!;
    const front = screen.z + screen.d / 2;
    for (const p of it.parts.filter((x) => !x.screen && !x.bind && x.y < screen.y + screen.h && x.y + x.h > screen.y && Math.abs(x.x) - x.w / 2 < Math.abs(screen.x) + screen.w / 2))
      assert.ok(p.z + p.d / 2 <= front + 1e-6 && (p.shape !== "loft" || (p.tz ?? p.z) + (p.td ?? p.d) / 2 <= front + 1e-6), `${it.id}: body in front of the screen`);
  }
  assert.ok(displays.some((it) => it.id === "sonoff_snzb02d"));
  setPacks([]);
});
