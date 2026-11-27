CONTAINMENT — A Museum of Nuclear Disaster & Protective Equipment
A walkable 3D virtual museum for Safari on iPhone / iPad (also desktop browsers).

Run locally:   cd hazmat-museum && python3 -m http.server 8000   then open http://<computer-ip>:8000
               (must be served over http(s); opening index.html directly from disk will not load ES modules)
Single file:   hazmat-museum-single/index.html is the same museum with everything (code, fonts, narration) inlined
               into one ~9 MB HTML file, for hosts that accept a single file.

Controls:  joystick lower-left = walk · drag elsewhere = look · tap an object, label or round speaker plate = info + narration
           top-right house button = map, gallery list, guided tour (glides between exhibits and narrates each one)
           desktop: WASD / arrow keys + mouse drag, click to select.

Structure: js/layout.js (floor plan + doors), js/rooms/*.js (one file per gallery; remove a gallery by deleting its
           line in js/rooms/index.js plus its LAYOUT/DOORS entries), js/data.js (all text + narration scripts),
           audio/*.mp3 (ElevenLabs narration, voice "George"), vendor/ (three.js r170, MIT).

v2 (Nov 2026) — realism pass + new west wing
  Realism:   sculpted suit/figure parts (offline SDF sculpting -> meshopt GLB, assets/fig), CC0 Poly Haven props
             (assets/props), CC0 ambientCG PBR texture sets (assets/tex: colour/normal/ORM), CC0 Poly Haven HDRI for
             reflections (assets/env, desaturated at load), soft spot lighting with range cut-off, clearcoat visors.
  Controls:  analog joystick (small push = stroll, full push = brisk walk, eased); drag-look speeds up with fast drags.
  Narration: every placard narrated in full (kid line first, then the full sign text); big room-overview button
             top-right (pulses on entering a room).
  Map:       map button -> floor plan with room icons, exhibit dots and "you are here"; tap a room or dot to glide there.
  New:       Gallery 6 Alerts & Warnings (tap any hazard symbol to hear its name + meaning; Emergency Monitoring
             Station: 8 big buttons play synthesised sirens/alarms — tap again or another to stop),
             Gallery 7 Gas Mask Station (turntable with big arrows + wall grid of 16 masks, WWI to today),
             Gallery 8 Vintage Suits (6 historic suits).
  Credits:   house menu -> "Credits & licences" (all third-party assets are CC0).
  Sirens are generated in code (js/sirens.js) — no recordings are used.

v6 (Nov 27 2026) — Chemical Store always open
  The store hatch in Chemistry Class no longer has a closed metal shutter: it shows a green "OPEN · TAP TO ORDER" sign.
  Tap the hatch, or the big yellow STORE button (Chemistry Class menu, and next to the ear button while finding bottles),
  to open a picture menu of every supply (glue first). Spell the word (letters shown faintly) and it is delivered.
  Ordering a bottle the current experiment needs ticks it off the recipe. Test: museum-tools/func6.mjs.

v7 (Nov 27 2026) — re-ordering made obvious
  Yellow bag button on the lab's top bar opens the store from anywhere. Store has a big "ORDER MORE / ORDER AGAIN /
  ORDER ANOTHER <item>" button on top (last item ordered, glue by default) that goes straight to spelling.
  When an experiment's supply is missing: red item name + ORDER pill on the recipe card and a big pulsing
  "ALL GONE! ORDER GLUE" button at the bottom. Win card and Chemistry Class menu have "ORDER MORE <item>" buttons.
  Last ordered item saved as "last" in containment.lab.v5 (old saves still load). Test: museum-tools/func7.mjs.

v8 (Nov 27 2026) — orders go back on the shelf
  Every delivery (any store entry point, or the automatic label-maker order) pops onto the counter, then shrinks away
  and pops onto the reagent shelf with a green glow ring and a "<ITEM> is back on the shelf!" banner. Ordered items
  are remembered (save.stock in containment.lab.v5) and stocked on the shelf in every experiment and after reload,
  until an experiment that needs them is finished (then they are used up and can be ordered again). During an
  experiment the kid is walked back to the shelf with the new bottle glowing and taps it like any other bottle.
  Tapping a shelf bottle outside an experiment says its name. Regression: museum-tools/func8.mjs (+ func5/6/7).
