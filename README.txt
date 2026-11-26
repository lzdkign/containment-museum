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
