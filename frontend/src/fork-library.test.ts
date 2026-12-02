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
  assert.ok(FORK_LIBRARY.items.length >= 45);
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
      assert.ok(Math.abs(p.x) <= 0.5 && Math.abs(p.z) <= 0.5, `${it.id}: part place`);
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
