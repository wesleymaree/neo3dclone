<div align="center">

# NeonPlan 3D – fork

**A 3D floor plan for Home Assistant: draw your home right inside Home Assistant and live in it as a glowing neon house, or in any style you like.**<br>
Lights glow in their colours, blinds move, doors open, cameras watch and energy flows through the walls.

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=wesleymaree&repository=neo3dclone&category=integration)

[![Latest release](https://img.shields.io/github/v/release/wesleymaree/neo3dclone?label=release&color=00e5ff)](https://github.com/wesleymaree/neo3dclone/releases)
[![MIT licence](https://img.shields.io/badge/licence-MIT-2ea44f)](LICENSE)
[![Home Assistant 2025.1+](https://img.shields.io/badge/Home%20Assistant-2025.1%2B-41BDF5?logo=homeassistant&logoColor=white)](https://www.home-assistant.io/)

[![The same house in Neon, Synthwave, Homely, Architect's model and Winter evening](https://raw.githubusercontent.com/wesleymaree/neo3dclone/main/docs/images/styles-hero-en.jpg)](#-features)

</div>

---

This is a fork of [NeonPlan 3D by Mastershort](https://github.com/Mastershort/neonplan3d) (MIT). It is based on version 4.0.3.

## 🔀 What is different in this fork

- **No account needed for the fun packs.** *Winter & Christmas* (fairy lights, snow, Christmas tree, Advent wreath, New Year's Eve firework), *Pets* (cats, dogs and rabbits walking through your house) and *Halloween* are always on. The "🎁 Free: winter and pets" sign-up popup no longer appears.
  Furniture that only comes from the shop's packs (such as a cat bed) is not included.
- **Your own 3D models as furniture.** Import a `.glb`/`.gltf` file, an `.obj` file (with its `.mtl` for colours) or a `.step`/`.stp`/`.iges` CAD file. It appears in the furniture library and can be placed, moved, turned and resized like any other piece. [How to use it](#-your-own-3d-models)
- **Colours for door and window frames.** Select a door or window in the editor and open **🎨 Colours**: a frame colour (and for doors a door leaf colour) from white, cream, grey, anthracite, black, light oak, oak and walnut, or any colour you pick. **Use for all doors / windows** applies it everywhere at once. The colours show in the homely styles; the neon looks keep their own.
- **A built-in library of 166 extra models** ("NeonPlan Fork Library" in the furniture library):
  - **Sofas and seating:** two- and three-seaters, Chesterfield, loveseat, sofa with chaise, sofa bed, recliner (its footrest moves out with a switch), beanbag, pouf, lounge chair.
  - **Beds:** double, king-size, single, four-poster, daybed, baby crib, bed with under-bed light.
  - **Sliding doors that open and close with their sensor:** barn door, frameless glass sliding door, double glass sliding door (opens to both sides), black-framed loft glass door, sliding glass shower door, wardrobe with two sliding doors (one sensor each), sliding glass partition, patio sliding door, shoji screen. Link a contact sensor or cover to the door's slot; closed it covers the opening, open it slides to the side.
  - **Built-in wardrobes, floor to ceiling:** with 2, 3 or 4 hinged doors, or 2, 3 or 4 sliding doors. Each door has its own sensor slot and opens or slides with it. They are 2.5 m high; set the height to your ceiling when you place one.
  - **Windows:** motorised curtains, sheer curtains and roller blinds that follow their cover, and a motorised projection screen.
  - **Temperature & humidity displays (5):** wall display, desk display, round wall display, large e-ink display and the Sonoff SNZB-02D. Select the placed sensor and pick the **Temperature sensor** and the **Humidity sensor** at the top of its panel (sensors set in its other fields, like "Extra value at the symbol", are used too). The device shows both readings on its own display, and a small bubble above it shows "21.4 °C · 48 %".
  - **Cameras (15):** ceiling and wall domes, bullet, ceiling and wall turrets, PTZ, camera on a wall arm, corner camera, indoor wall camera, indoor cube and pan-tilt, floodlight, solar battery camera, doorbell camera, baby monitor. Link the placed camera to a `camera.*` entity: it gets a bubble (pin) that is easy to tap, a tap shows its live picture and "Details …" opens the full stream. Pick a **motion sensor** for it under ⚡ Live parts: its red light glows while motion is detected, and a new detection pops up a small picture of the camera for 20 seconds (tap it to look through the camera). A camera model can also be the look of a camera pin (select the pin → "Show as furniture"); a tap on the model then opens that camera too.
  - **Sonoff devices (19):** Basic, MINI, S26/S40 plug, TX Ultimate, M5 (one slot per button), NSPanel, NSPanel Pro, iHost, Zigbee Bridge Pro, Zigbee dongle, SNZB-01 button, SNZB-02D, SNZB-03, SNZB-04, SNZB-05P, SNZB-06P, TRVZB, POWR320D, Cam Pan-Tilt.
  - **Variegated and more natural plants (30):** arching leaves with a second colour – variegated monstera, Marble Queen pothos, spider plant, snake plant 'Laurentii', calathea, croton, caladium, dragon tree, dieffenbachia, aglaonema, tradescantia, nerve plant, arrowhead plant, ficus 'Tineke', Pilea, string of pearls, Song of India, polka dot begonia, coleus, philodendron 'Pink Princess', alocasia, banana plant, majesty palm, lucky bamboo, staghorn fern, air plants, and for outside hosta, Japanese maple, hydrangea and rose bush.
  - **Plants (31):** monstera, snake plant, fiddle leaf fig, olive and lemon trees, areca and kentia palms, bird of paradise, rubber plant, peace lily, ZZ plant, yucca, weeping fig, philodendron on a moss pole, bamboo, tall cactus, succulent bowl, aloe vera, orchid, bonsai, kitchen herb box, hanging pothos, pampas grass, tulips, Boston fern, and for outside lavender, boxwood ball, raised bed, hedge planter, hanging flower basket – plus a living green wall. Each works with the household watering alert (a moisture sensor).
  - **Smart home:** speakers, smart display, wall tablet, thermostat, radiator valve, motion, presence, contact, smoke, leak and climate sensors, smart plug, hub, Home Assistant server, mesh router, NAS, server rack, air purifier, fan, dehumidifier (tank level), video doorbell, garage door opener, robot lawn mower, irrigation valve, weather station, soundbar, game console, coffee machine, microwave (door opens with its sensor), e-bike charger.

  Each device has named slots (e.g. "Door sensor", "Media player", "Climate"): pick the entity for each under the placed item's ⚡ live parts. The item remembers it, and its parts light up, blink or move with the entity.
  Doors and windows in walls (the "Lift-and-slide door", "Sliding window" and other types) already open and close with their contact sensor.
- **Installs from this repository.** Updates come from the releases here, not from the original project.
- Paid Pro add-ons and shop furniture packs are not part of this repository, just as in the original.

## ✨ Features

- 🏘️ **Your whole property:** the house, the garage, the garden house, each on its own floor plan, all of them together in 3D.
- ✏️ **Draw it yourself:** walls, rooms, doors, windows, stairs, roofs and furniture. No CAD or Blender needed. You can also import a plan.
- 💡 **Live 3D and control:** lights glow in their real colours, blinds and doors move, and you tap a device to switch it.
- 🎨 **Every style:** Neon, Synthwave, Homely, Architect's model, Winter evening, or your own style.
- ⚡ **Energy:** solar fields, inverters, batteries and wallboxes with live values.
- 📱 **Dashboard card:** the whole house or single rooms, made for old wall tablets too.
- 🔒 **Local:** everything is stored in your Home Assistant.

The original project's [README](https://github.com/Mastershort/neonplan3d#readme) and [manual](https://mastershort.de/en/neonplan3d/manual/?lang=en) describe every feature in detail.

## 📦 Installation

Requires Home Assistant 2025.1 or newer.

### Marketplace (Home Assistant 2026.11 and newer)

1. Click the **Open in Marketplace** button at the top, or open **Settings → Marketplace**, choose to add a repository from a GitHub link and paste `https://github.com/wesleymaree/neo3dclone`.
2. Install **NeonPlan 3D** and restart Home Assistant.

### HACS (older Home Assistant)

1. **HACS → ⋮ → Custom repositories**: add `https://github.com/wesleymaree/neo3dclone` with the type **Integration**.
2. Search for **NeonPlan 3D (fork)**, download it and restart Home Assistant.

### Manual

Copy `custom_components/neonplan3d` into `/config/custom_components/` on your Home Assistant and restart.

### Setting it up

1. **Settings → Devices & services → Add integration → NeonPlan 3D**, or use this button: [![Open your Home Assistant instance and start setting up NeonPlan 3D.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=neonplan3d)
2. Open **NeonPlan 3D** in the sidebar, switch to **Editor** and draw your first floor, or import a plan.
3. To set up the fun packs, go to the editor's **⚙ Settings → Fun packs**. There you can add pets and switch the winter effects on or off.
4. To put it on a dashboard, use **Add card** and search for "NeonPlan". For a single room, select it in the editor and use **🖥 Card for this room**.

> The integration's domain is `neonplan3d`, the same as the original. Remove the original NeonPlan 3D before you install this fork.

## 📦 Your own 3D models

1. Open **Editor → Furniture**. At the bottom of the library, under **Your own 3D models**, click **Import 3D model**.
2. Choose the file:
   - **GLB:** one file with everything in it. Colours come from its materials, vertex colours and textures. Compressed files (Draco, meshopt) are not supported: export without compression.
   - **glTF:** select the `.gltf` together with its `.bin` and texture pictures.
   - **OBJ:** select the `.obj` and its `.mtl` together to keep the colours. Without the `.mtl` the model takes the furniture colour of the current look.
   - **STEP / STP / IGES:** CAD files are converted in the browser with [OpenCascade](https://dev.opencascade.org/) (about 8 MB, loaded only while you import).
3. Pick **What is it?** This decides what a linked entity does with the model:
   - **Furniture or decoration:** it glows while the linked entity is on.
   - **Ceiling, pendant, floor, table or wall light, or LED strip:** it shines in the colour and brightness of the linked light, and its lightest parts glow.
   - **TV or screen:** its front shows the colour and picture of the linked media player.
   - **Electric appliance:** it takes a switch and a power sensor.
   - **Washing machine, dryer, dishwasher or oven:** with a time-left sensor it shows the time left and "Done!" until the door is opened (Household).
   - **Fridge:** with a door sensor it warns when the door stands open too long (Household).
   - **Plant:** with a moisture sensor it shows when it needs water (Household).
   - **Sensor:** it follows its own sensor (motion, contact, temperature …).
4. Check the name, the category (where it appears in the library), the unit of the file, whether the Z axis points up, and whether its edges are drawn as glowing lines. The size it will get is shown underneath.
5. Click **Add to the library**. The model now appears in its category and is placed like any other piece of furniture.

- Models with more than 50,000 triangles are simplified automatically.
- The models are stored in Home Assistant (`.storage/neonplan3d.models`) and show on every dashboard.
- To change what an imported model is, pick it again in the list in the same box. Furniture already placed with it follows at once.
- To delete a model, use ✕ next to it in the same box. Furniture already placed with it becomes a plain box.

## 🧩 Dashboard card

All options can be set in the card's visual editor. The most used ones in YAML:

```yaml
type: custom:neonplan3d-card
template: kitchen_fire  # a card template made in the editor (then only it counts)
plan: pab12cd34ef       # another floor plan (id under ⚙ → Floor plans); site = the whole property
rooms: [room_ab12cd34]  # only these rooms; rooms_lock: false lets the viewer leave them
floor: floor_ab12cd34   # a single floor; room: opens a room
height: 420             # height in pixels, or fill: true for the whole screen
quality: auto           # auto | low | high – "auto" picks the tablet level on weak devices
theme: neon             # neon | blueprint | day, with accent: "#00e5ff"
voice: false            # 🎙️ microphone button; voice_area: the room this tablet hangs in
idle_return: 0          # kiosk: seconds without a touch until the start view returns
night: "off"            # kiosk: dim at night – off | sun | "22:00-06:00"
```

## 🔒 Privacy

Plans, pictures and packs are stored in Home Assistant's `.storage`. The integration only contacts the original shop (mastershort.de) if you enter a licence key under **Extensions**. Anonymous usage and error reports are off unless you switch them on under **⚙ Settings → 🛟 Help improve**.

## 🛠️ Development

```bash
cd frontend
npm install
npm test            # unit tests
npm run typecheck
npm run build       # writes the bundles to custom_components/neonplan3d/frontend (committed) and checks the size budgets
npm run screenshot  # renders preview/index.html (invented demo data) with a local Chrome or Edge
```

- Run `npm run build` before every commit. The built bundles are committed, and CI fails when they are out of date.
- To ship an update, raise `version` in `custom_components/neonplan3d/manifest.json`, push, and publish a GitHub release tagged `v<version>`. The release workflow checks that the tag matches.
- To deploy to a test instance, create `deploy.local.json` in the repository root with `{"target": "<config>/custom_components/neonplan3d"}` and run `npm run deploy` in `frontend/`.

## 🐞 Bugs and ideas

[Open an issue](https://github.com/wesleymaree/neo3dclone/issues) in this repository. Please don't report problems with this fork to the original project.

## 📄 Licence and credits

MIT – see [LICENSE](LICENSE). NeonPlan 3D was created by [Mastershort](https://github.com/Mastershort/neonplan3d); "NeonPlan 3D" is the name of the original project. If you like it, consider supporting the original author: https://mastershort.de/en/neonplan3d/?lang=en
