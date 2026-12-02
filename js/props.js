/* Hospital Escape 3D · furniture and object library. Every model faces +z, its back sits at local z = 0 (the wall). */

// ---------- textures ----------
const kisTex = () => canvasTex(256, 160, (g, w, h) => {
  g.fillStyle = "#c9d3e0"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f3f8a"; g.fillRect(0, 0, w, 22);
  g.fillStyle = "#fff"; g.font = `700 13px ${SF}`; g.fillText("KIS 2003 · Station 5B · Benutzer: Sie", 6, 15);
  g.fillStyle = "#1d2622"; g.font = `600 12px ${SF}`;
  ["Offene Arztbriefe: 23", "Ungelesene Befunde: 41", "Dienstplan: 6 neue Einträge", "Passwort läuft ab in: 0 Tagen"].forEach((t, i) => g.fillText(t, 8, 44 + i * 18));
  g.fillStyle = "#c0322a"; g.fillRect(8, 120, 110, 24); g.fillStyle = "#fff"; g.font = `800 12px ${SF}`; g.fillText("Keine Rückmeldung", 14, 136);
  g.fillStyle = "#555"; g.fillText("⌛", 228, 140);
}, "kis");
const solitaireTex = () => canvasTex(256, 160, (g, w, h) => {
  g.fillStyle = "#1e7a3a"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) for (let j = 0; j <= i; j++) { g.fillStyle = j === i ? "#fff" : "#2b4fa0"; g.fillRect(10 + i * 34, 30 + j * 10, 28, 38); g.strokeStyle = "#111"; g.strokeRect(10 + i * 34, 30 + j * 10, 28, 38); }
  g.fillStyle = "#c0322a"; g.font = `800 14px ${SF}`; g.fillText("♥ 7", 16 + 6 * 34, 30 + 6 * 10 + 18);
}, "sol");
const mailTex = () => canvasTex(256, 160, (g, w, h) => {
  g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, w, h); g.fillStyle = "#2b7bb9"; g.fillRect(0, 0, w, 22);
  g.fillStyle = "#fff"; g.font = `700 13px ${SF}`; g.fillText("Posteingang (1.384)", 6, 15);
  g.font = `600 11px ${SF}`;
  [["Controlling", "Kugelschreiberverbrauch Q3"], ["Chefarzt", "WG: WG: WG: Dienstplan"], ["IT", "Passwort ändern!!!"], ["QM", "Pflichtschulung Händewaschen"], ["Personal", "Überstunden verfallen"], ["Kantine", "Heute: Suppe (gestern)"]]
    .forEach(([a, b], i) => { g.fillStyle = i < 3 ? "#1d2622" : "#61706a"; g.fillText(a, 6, 40 + i * 19); g.fillText(b, 86, 40 + i * 19); });
}, "mail");
const rosterTex = () => canvasTex(256, 160, (g, w, h) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#1d2622"; g.font = `800 13px ${SF}`; g.fillText("DIENSTPLAN · NÄCHSTER MONAT", 6, 16);
  for (let i = 0; i < 35; i++) { const x = 6 + (i % 7) * 35, y = 24 + Math.floor(i / 7) * 26; g.strokeStyle = "#ccc"; g.strokeRect(x, y, 33, 24); if (i % 3 !== 1) { g.fillStyle = i % 7 > 4 ? "#c0322a" : "#2d3f8f"; g.fillRect(x + 3, y + 12, 27, 9); } }
}, "roster");
const binderTex = () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = "#4a3a2a"; g.fillRect(0, 0, w, h);
  const labels = ["QM", "SOP", "DRG", "2009", "HYG", "MPG", "BTM", "?", "ALT", "DIENST", "QM²", "AKTEN"];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) {
    const x = 4 + i * 21, y = 6 + r * 62; g.fillStyle = ["#c0322a", "#2d3f8f", "#1f9d55", "#f2c300", "#7a1fa2", "#e8e4d0"][(i + r * 3) % 6]; g.fillRect(x, y, 18, 54);
    g.fillStyle = "#fff"; g.fillRect(x + 3, y + 30, 12, 9); g.fillStyle = "#111"; g.beginPath(); g.arc(x + 9, y + 47, 3, 0, 7); g.fill();
    g.save(); g.translate(x + 12, y + 26); g.rotate(-Math.PI / 2); g.font = `700 9px ${SF}`; g.fillStyle = "#fff"; g.fillText(labels[(i + r * 5) % labels.length], 0, 0); g.restore();
  }
}, "binders");
const corkTex = () => canvasTex(256, 192, (g, w, h) => {
  g.fillStyle = "#b98a55"; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(80,50,20,${Math.random() * .25})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  const notes = [["#fff59a", "Feierabend", "= Mythos"], ["#ffffff", "Wer hat meinen", "Joghurt?!"], ["#9fe0ff", "Dr. Kurz", "schuldet 40€"], ["#ffb3c7", "Kaffeekasse", "leer (wieder)"], ["#ffffff", "DIENSTTAUSCH", "suche Sa → biete alles"], ["#c8f7a0", "M&M Mo 6:30", "Pflicht!!"]];
  notes.forEach(([c, a, b], i) => { const x = 10 + (i % 3) * 82, y = 12 + Math.floor(i / 3) * 90; g.save(); g.translate(x + 36, y + 36); g.rotate((Math.random() - .5) * .2); g.fillStyle = c; g.fillRect(-36, -34, 72, 70); g.fillStyle = "#c0322a"; g.beginPath(); g.arc(0, -28, 4, 0, 7); g.fill(); g.fillStyle = "#222"; g.font = `700 10px ${SF}`; g.textAlign = "center"; g.fillText(a, 0, -4); g.fillText(b, 0, 12); g.restore(); });
}, "cork");
const calendarTex = () => canvasTex(128, 160, (g, w, h) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#c0322a"; g.fillRect(0, 0, w, 34); g.fillStyle = "#fff"; g.font = `800 15px ${SF}`; g.textAlign = "center"; g.fillText("DIENSTE", w / 2, 22);
  g.fillStyle = "#1d2622"; g.font = `600 9px ${SF}`;
  for (let i = 0; i < 30; i++) { const x = 6 + (i % 6) * 20, y = 46 + Math.floor(i / 6) * 22; g.fillText(String(i + 1), x + 8, y); if (i % 4 !== 2) { g.strokeStyle = "#c0322a"; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 16, y + 4); g.stroke(); } }
}, "cal");
const stickyTex = (text, color) => canvasTex(64, 64, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.font = `700 10px ${SF}`; g.textAlign = "center"; text.split("|").forEach((t, i) => g.fillText(t, w / 2, 22 + i * 13)); }, "st" + text + color);
const mugTex = text => canvasTex(128, 64, (g, w, h) => { g.fillStyle = "#f6f6f2"; g.fillRect(0, 0, w, h); g.fillStyle = "#c0322a"; g.font = `800 12px ${SF}`; g.textAlign = "center"; text.split("|").forEach((t, i) => g.fillText(t, w / 2, 26 + i * 15)); }, "mug" + text);
const pizzaTex = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#d8c29a"; g.fillRect(0, 0, w, h); g.fillStyle = "#c0322a"; g.font = `900 22px ${SF}`; g.textAlign = "center"; g.fillText("PIZZA", w / 2, 52); g.font = `700 13px ${SF}`; g.fillText("Nachtdienst-", w / 2, 76); g.fillText("Edition", w / 2, 92); }, "pizza");
const flatTex = (lines, bg, fg, w = 256, h = 128, size = 26) => textTex(lines, bg, fg, w, h, size);
const keyboardTex = () => canvasTex(128, 48, (g, w, h) => { g.fillStyle = "#2b2b2b"; g.fillRect(0, 0, w, h); g.fillStyle = "#5a5a5a"; for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) g.fillRect(3 + i * 9, 4 + r * 11, 7, 8); }, "kbd");
const paintingTex = () => canvasTex(128, 96, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9fc8e8"); gr.addColorStop(.6, "#e8d8a8"); gr.addColorStop(.61, "#6a9a5a"); gr.addColorStop(1, "#4a7a3a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#f2c300"; g.beginPath(); g.arc(96, 22, 10, 0, 7); g.fill(); g.fillStyle = "#3a5a2a"; g.beginPath(); g.moveTo(10, 60); g.lineTo(40, 30); g.lineTo(70, 62); g.fill(); }, "paint");
const aedTex = () => canvasTex(96, 96, (g, w, h) => { g.fillStyle = "#1f9d55"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `900 22px ${SF}`; g.textAlign = "center"; g.fillText("AED", w / 2, 40); g.font = `700 10px ${SF}`; g.fillText("Batterie leer", w / 2, 62); g.fillText("seit 2020", w / 2, 76); }, "aed");
const liftTex = n => canvasTex(64, 32, (g, w, h) => { g.fillStyle = "#111"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff3a2a"; g.font = `800 22px monospace`; g.textAlign = "center"; g.fillText(n, w / 2, 24); }, "lift" + n);

// ---------- small helpers ----------
const grp = (...kids) => { const g = new THREE.Group(); for (const k of kids) g.add(k); return g; };
const plate = (map, w, h, transparent) => { const m = new THREE.Mesh(GEO.plane, transparent ? new THREE.MeshStandardMaterial({ roughness: .8, map, transparent: true }) : lambert(0xffffff, map)); m.scale.set(w, h, 1); return m; };
const glowMat = color => { const k = "glow" + color; if (!matCache.has(k)) matCache.set(k, new THREE.MeshBasicMaterial({ color })); return matCache.get(k); };
const metal = c => phong(c, 70);

// ---------- office ----------
function monitorModel(map, w = .55) { return modernMonitor(map, w); }
function phoneModel() {
  const g = new THREE.Group();
  const base = boxMesh(.2, .06, .22, 0xd8d4c8); base.rotation.x = -.15; base.position.y = .04; g.add(base);
  g.add(at(boxMesh(.12, .015, .08, 0x9a9688), 0, .08, .04));
  const hs = boxMesh(.05, .045, .24, 0xd8d4c8); hs.position.set(-.06, .1, 0); g.add(hs);
  for (const z of [-.11, .11]) g.add(at(boxMesh(.07, .05, .06, 0xc8c4b8), -.06, .1, z));
  for (let i = 0; i < 5; i++) { const t = mesh(GEO.torus, lambert(0x2a2a2a), .025); t.rotation.y = Math.PI / 2; t.position.set(-.12 - i * .015, .07, .05 - i * .02); g.add(t); }
  g.userData.ring = base;
  return g;
}
function deskLamp(on = true) {
  const g = new THREE.Group();
  g.add(at(mesh(GEO.cyl, lambert(0x2a2a2a), .08, .02, .08), 0, .01, 0));
  const a1 = mesh(GEO.cyl, lambert(0x2a2a2a), .012, .32, .012); a1.position.set(0, .16, -.03); a1.rotation.x = -.25; g.add(a1);
  const a2 = mesh(GEO.cyl, lambert(0x2a2a2a), .012, .3, .012); a2.position.set(0, .36, .08); a2.rotation.x = 1.0; g.add(a2);
  const shade = mesh(GEO.cyl, lambert(0x1f9d55), .07, .1, .07); shade.geometry = GEO.taper; shade.position.set(0, .44, .22); shade.rotation.x = .5; g.add(shade);
  g.add(at(mesh(GEO.ball, glowMat(on ? 0xfff2c0 : 0x555555), .035), 0, .4, .24));
  return g;
}
function mugModel(text, coffee = true, mold = false) {
  const g = new THREE.Group(), m = new THREE.Mesh(GEO.cyl, lambert(0xffffff, mugTex(text || "WORLD'S|OKAYEST DOC"))); m.scale.set(.045, .1, .045); m.position.y = .05; g.add(m);
  const h = mesh(GEO.torus, lambert(0xf6f6f2), .03); h.position.set(.05, .05, 0); g.add(h);
  if (coffee) g.add(at(mesh(GEO.cyl, lambert(mold ? 0x6a8a4a : 0x3a2414), .04, .005, .04), 0, .095, 0));
  return g;
}
function paperStack(n = 6, rnd = Math.random) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const p = boxMesh(.24, .012, .32, i % 4 ? 0xfbfaf4 : 0xf2e8b8); p.position.set((rnd() - .5) * .03, .006 + i * .013, (rnd() - .5) * .03); p.rotation.y = (rnd() - .5) * .35; g.add(p); }
  return g;
}
function sticky(text, color = "#fff59a") { return plate(stickyTex(text, color), .08, .08); }
function penCup() {
  const g = grp(at(mesh(GEO.cyl, lambert(0x2d3f8f), .035, .1, .035), 0, .05, 0));
  for (let i = 0; i < 5; i++) { const p = mesh(GEO.cyl, lambert([0x2b7bb9, 0xc0322a, 0x111111, 0x1f9d55, 0xf2c300][i]), .006, .14, .006); p.position.set((i - 2) * .012, .13, (i % 2 - .5) * .02); p.rotation.z = (i - 2) * .12; g.add(p); }
  return g;
}
/* desk against the wall: back edge at z = 0 */
function deskModel(opt = {}) { return modernDesk(opt); }
function keyboardModel() { const k = new THREE.Mesh(GEO.box, [lambert(0x2b2b2b), lambert(0x2b2b2b), lambert(0xffffff, keyboardTex()), lambert(0x2b2b2b), lambert(0x2b2b2b), lambert(0x2b2b2b)]); k.scale.set(.44, .02, .15); return k; }
function workstation(screens, opt = {}) {
  const g = deskModel(opt), top = .78;
  screens.forEach((map, i) => { const m = monitorModel(map); m.position.set((i - (screens.length - 1) / 2) * .6 - (opt.shift || 0), top, .22); m.rotation.y = (i - (screens.length - 1) / 2) * -.25; g.add(m); });
  const kb = keyboardModel(); kb.position.set(-(opt.shift || 0), top + .01, .5); g.add(kb);
  g.add(at(boxMesh(.06, .025, .1, 0x2b2b2b), .32 - (opt.shift || 0), top + .012, .52));
  return g;
}
function officeChair(broken, color = 0x2b2f3a) {
  const g = new THREE.Group(), seat = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, leg = boxMesh(.3, .03, .04, 0x333333); leg.position.set(Math.cos(a) * .15, .07, Math.sin(a) * .15); leg.rotation.y = -a; g.add(leg);
    if (!(broken && i === 2)) { const w = mesh(GEO.ball, lambert(0x111111), .035); w.position.set(Math.cos(a) * .29, .035, Math.sin(a) * .29); g.add(w); }
  }
  g.add(at(mesh(GEO.cyl, lambert(0x555555), .03, .32, .03), 0, .24, 0));
  seat.add(at(boxMesh(.48, .08, .46, color), 0, 0, 0));
  const back = boxMesh(.46, .52, .07, color); back.position.set(0, .3, -.22); if (broken) { back.rotation.x = -.6; back.position.set(0, .22, -.32); } seat.add(back);
  for (const s of [-1, 1]) seat.add(at(boxMesh(.04, .16, .3, 0x333333), s * .26, .1, 0));
  if (broken) { const tape = boxMesh(.5, .085, .08, 0xc8c8c8); tape.rotation.y = .5; seat.add(tape); }
  seat.position.y = .44; g.add(seat);
  if (broken) { g.rotation.z = .12; g.add(at(mesh(GEO.ball, lambert(0x111111), .035), .55, .035, .3)); }
  return g;
}
function plasticChair(color = 0x2b7bb9) {
  const g = new THREE.Group();
  g.add(at(boxMesh(.44, .04, .42, color), 0, .45, 0)); const b = boxMesh(.44, .42, .04, color); b.position.set(0, .68, -.2); b.rotation.x = -.12; g.add(b);
  for (const [x, z] of [[-.19, -.18], [.19, -.18], [-.19, .18], [.19, .18]]) g.add(at(boxMesh(.025, .45, .025, 0x8a8f8a), x, .22, z));
  return g;
}
function chairRow(n, color) { const g = new THREE.Group(); g.add(at(boxMesh(n * .5, .04, .06, 0x6a6f6a), 0, .32, 0)); for (let i = 0; i < n; i++) g.add(at(plasticChair(color), (i - (n - 1) / 2) * .5, 0, 0)); return g; }
function binderShelf(w = 1.4, h = 2) {
  const g = new THREE.Group(); g.add(at(boxMesh(w, h, .4, 0x8a6a4a), 0, h / 2, .2));
  for (let i = 0; i < 2; i++) { const p = plate(binderTex(), w - .08, h * .4); p.position.set(0, h * (.27 + i * .45), .41); g.add(p); }
  return g;
}
function coatRack() {
  const g = new THREE.Group(); g.add(at(mesh(GEO.cyl, lambert(0x5a4a3a), .025, 1.8, .025), 0, .9, 0)); g.add(at(mesh(GEO.cyl, lambert(0x3a2a1a), .2, .03, .2), 0, .015, 0));
  for (let i = 0; i < 2; i++) {
    const c = mesh(GEO.coat, lambert(0xf6f8f7), .17, .95, .13); c.position.set(i ? .14 : -.12, 1.15, i ? .06 : -.04); c.rotation.z = i ? -.08 : .1; g.add(c);
    g.add(at(mesh(GEO.ball, lambert(0xf6f8f7), .12, .06, .1), c.position.x, 1.66, c.position.z));
  }
  const st = mesh(GEO.steth, lambert(0x222222), 1); st.position.set(.14, 1.45, .2); g.add(st);
  return g;
}
function deadPlant() {
  const g = grp(at(mesh(GEO.pot, lambert(0xb5653a), 1), 0, .2, 0), at(mesh(GEO.cyl, lambert(0x3a2a1a), .2, .02, .2), 0, .39, 0));
  for (let i = 0; i < 6; i++) { const l = mesh(GEO.cyl, lambert(i % 2 ? 0x8a6a2a : 0x6a5a2a), .012, .4, .012); const a = i / 6 * Math.PI * 2; l.position.set(Math.cos(a) * .1, .5, Math.sin(a) * .1); l.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); g.add(l); }
  return g;
}
/* a potted plant: a glazed pot with a rim and soil, and one of three plants. Peace lily with white flowers, a flowering bush, a rubber tree.
   Leaves are long ellipsoids on little arms that arch outwards; everything stands on the floor. */
function livePlant(big) {
  const k = big ? 1.35 : 1, g = new THREE.Group(), R = Math.random;
  const potC = [0xb8643c, 0xeeeae2, 0x8aa88a, 0x3a5a8a, 0xd8cfc0][(R() * 5) | 0], dark = new THREE.Color(potC).multiplyScalar(.78).getHex();
  g.add(at(mesh(GEO.pot, lambert(potC), .8 * k, .8 * k, .8 * k), 0, .16 * k, 0));
  g.add(at(mesh(GEO.cyl, lambert(dark), .19 * k, .035 * k, .19 * k), 0, .32 * k, 0)); // rim
  g.add(at(mesh(GEO.cyl, lambert(0x3a2a1c), .165 * k, .02, .165 * k), 0, .335 * k, 0)); // soil
  const top = .34 * k, greens = [0x3d7f45, 0x4f9a55, 0x2f6a3a, 0x5aa860];
  const leaf = (len, wid, yaw, tilt, y0, col, out = .02) => { // one leaf on an arm, arching out from the middle
    const arm = new THREE.Group(); arm.position.set(Math.sin(yaw) * out, y0, Math.cos(yaw) * out); arm.rotation.set(0, yaw, 0, "YXZ"); g.add(arm);
    const pitch = new THREE.Group(); pitch.rotation.x = tilt; arm.add(pitch);
    const l = mesh(GEO.ball, lambert(col), wid, .012 * k, len); l.position.z = len * .9; pitch.add(l);
    const st = mesh(GEO.cyl, lambert(0x3f6a35), .007 * k, len * .9, .007 * k); st.rotation.x = Math.PI / 2; st.position.z = len * .4; pitch.add(st);
  };
  const kind = big ? (R() < .5 ? "rubber" : "lily") : ["lily", "bloom", "lily", "bloom", "rubber"][(R() * 5) | 0];
  if (kind === "lily") { // long arching blades, two or three white flowers on thin stems
    const n = 9 + ((R() * 4) | 0); for (let i = 0; i < n; i++) leaf((.15 + R() * .07) * k, .042 * k, i / n * 6.28 + R() * .4, -(.35 + R() * .7), top + .02, greens[i % 4]);
    for (let i = 0; i < 2 + ((R() * 2) | 0); i++) { const a = R() * 6.28, h = (.32 + R() * .14) * k, x = Math.sin(a) * .05, z = Math.cos(a) * .05;
      g.add(at(mesh(GEO.cyl, lambert(0x4a7a3a), .006 * k, h, .006 * k), x, top + h / 2, z));
      const fl = mesh(GEO.ball, lambert(0xf6f4ec), .028 * k, .05 * k, .012 * k); fl.position.set(x, top + h + .02 * k, z); fl.rotation.y = a; g.add(fl);
      g.add(at(mesh(GEO.cyl, lambert(0xe8d070), .007 * k, .035 * k, .007 * k), x + Math.sin(a) * .012, top + h + .02 * k, z + Math.cos(a) * .012)); }
  } else if (kind === "bloom") { // a round bush with flowers on top
    const fc = [0xe04a5a, 0xf08aa8, 0xf2c94c, 0xb070d0, 0xf4f0f0][(R() * 5) | 0];
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, r = i ? .08 * k : 0; g.add(at(mesh(GEO.ball, lambert(greens[i % 4]), .085 * k, .07 * k, .085 * k), Math.sin(a) * r, top + .08 * k + (i ? 0 : .04 * k), Math.cos(a) * r)); }
    for (let i = 0; i < 16; i++) { const a = i * 2.4 + R() * .5, r = (.03 + R() * .14) * k, y = top + .08 * k + Math.sqrt(Math.max(0, 1 - (r / (.19 * k)) ** 2)) * .11 * k; // on the surface of the bush
      g.add(at(mesh(GEO.ball, lambert(fc), .032 * k, .024 * k, .032 * k), Math.sin(a) * r, y + .015 * k, Math.cos(a) * r));
      if (i % 2 === 0) g.add(at(mesh(GEO.ball, lambert(0xf2d04a), .009 * k), Math.sin(a) * r, y + .035 * k, Math.cos(a) * r)); }
  } else { // rubber tree: a stem with broad glossy leaves, alternating, getting smaller to the top
    const h = (.75 + R() * .25) * k; g.add(at(mesh(GEO.cyl, lambert(0x5a4630), .014 * k, h, .014 * k), 0, top + h / 2, 0));
    const n = 10 + ((R() * 4) | 0); for (let i = 0; i < n; i++) { const y = top + .1 * k + i / n * (h - .06 * k), s = 1 - i / n * .4; leaf(.16 * k * s, .08 * k * s, i * 2.4, -(.2 + R() * .45), y, i % 2 ? 0x2a5a32 : 0x3a7040, .01); }
    leaf(.07 * k, .04 * k, 0, -1.3, top + h, 0x4f8a50, 0); // the new leaf, rolled up at the tip
  }
  return g;
}
function trashBin(full) {
  const g = grp(at(mesh(GEO.bucket, lambert(0x6a6f6a), 1.1, 1.6, 1.1), 0, .26, 0));
  if (full) { for (let i = 0; i < 6; i++) g.add(at(mesh(GEO.ball, lambert(0xfbfaf4), .07), (Math.random() - .5) * .25, .52 + Math.random() * .12, (Math.random() - .5) * .25)); const pz = new THREE.Mesh(GEO.box, [lambert(0xd8c29a), lambert(0xd8c29a), lambert(0xffffff, pizzaTex()), lambert(0xd8c29a), lambert(0xd8c29a), lambert(0xd8c29a)]); pz.scale.set(.42, .05, .42); pz.position.set(.05, .66, 0); pz.rotation.set(.15, .4, .1); g.add(pz); }
  return g;
}
function coffeeMachine() {
  const g = new THREE.Group();
  g.add(at(boxMesh(.36, .46, .32, 0x222222), 0, .23, .16)); g.add(at(boxMesh(.3, .08, .26, 0x333333), 0, .5, .14));
  const pot = new THREE.Mesh(GEO.cyl, glossy(0x9fb8c4, .05, 0, { transparent: true, opacity: .55 })); pot.scale.set(.08, .14, .08); pot.position.set(0, .1, .27); g.add(pot);
  g.add(at(mesh(GEO.cyl, lambert(0x2a1a0a), .07, .02, .07), 0, .04, .27));
  const sign = plate(flatTex(["DEFEKT", "eingespart 03/24"], "#c0322a", "#fff", 256, 110, 34), .32, .14); sign.position.set(0, .34, .33); g.add(sign);
  return g;
}
function microwave() { const g = grp(at(boxMesh(.48, .28, .34, 0xe8e8e4), 0, .14, .17)); const d = plate(flatTex(["0:00"], "#1a1a1a", "#3cff8a", 128, 80, 22), .3, .2); d.position.set(-.05, .14, .345); g.add(d); return g; }
function sideboard(w = 1.4) { const g = grp(at(boxMesh(w, .86, .55, 0xe8e2d8), 0, .43, .28), at(boxMesh(w + .04, .04, .58, 0x9aa3a0), 0, .88, .29)); for (let i = -1; i <= 1; i += 2) g.add(at(boxMesh(.12, .02, .01, 0x666666), i * w / 4, .7, .56)); return g; }
// the on-call bed: a real metal bed, 1.2 m x 2.25 m, sagging stained mattress, a crumpled duvet, a flat pillow, a sock
const mattressTex = () => canvasTex(256, 512, (g, w, h) => { const r = rng(44);
  g.fillStyle = "#b9c3c8"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(90,105,115,.35)"; g.lineWidth = 3; for (let x = 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = r() * w, y = r() * h, rad = 20 + r() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${120 + r() * 40},${95 + r() * 20},50,.45)`); gr.addColorStop(.7, "rgba(140,110,60,.18)"); gr.addColorStop(1, "rgba(140,110,60,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad, rad * .7, r() * 3, 0, 7); g.fill(); }
}, "mattress1");
function onCallBed() {
  const g = new THREE.Group(), metal = phong(0x8a9196, 60), W = 1.2, L = 2.25;
  for (const [x, z] of [[-W / 2, -L / 2], [W / 2, -L / 2], [-W / 2, L / 2], [W / 2, L / 2]]) g.add(at(mesh(GEO.cyl, metal, .025, .42, .025), x, .21, z));
  for (const sx of [-1, 1]) g.add(at(boxMesh(.04, .06, L, 0x7a8186), sx * W / 2, .38, 0));
  for (const sz of [-1, 1]) g.add(at(boxMesh(W, .06, .04, 0x7a8186), 0, .38, sz * L / 2));
  // headboard: tubes, one bent
  g.add(at(mesh(GEO.cyl, metal, .022, 1.0, .022), -W / 2, .5, -L / 2)); g.add(at(mesh(GEO.cyl, metal, .022, 1.0, .022), W / 2, .5, -L / 2));
  const top = mesh(GEO.cyl, metal, .022, W, .022); top.rotation.z = Math.PI / 2; top.position.set(0, .98, -L / 2); g.add(top);
  for (let i = -2; i <= 2; i++) { const t = mesh(GEO.cyl, metal, .012, .5, .012); t.position.set(i * .2, .7, -L / 2); if (i === 1) t.rotation.z = .25; g.add(t); }
  // the mattress sags in the middle (two halves tilted towards the centre)
  const mt = lambert(0xffffff, mattressTex());
  for (const s of [-1, 1]) { const m = rmesh(W - .06, .17, L / 2, .05, mt); m.position.set(0, .49, s * L / 4); m.rotation.x = s * .045; g.add(m); }
  // pillow, flat and grey, with a dent
  const pil = rmesh(.62, .1, .38, .05, 0xdcdcd4); pil.position.set(-.1, .62, -L / 2 + .3); pil.rotation.set(.12, .15, .03); g.add(pil);
  // crumpled duvet: a few tilted lumps, kicked to the foot end, one corner over the edge
  const duv = lambert(0x7d8fa8);
  [[.1, .64, .25, .9, .14, .7, .2], [-.15, .66, .6, .7, .16, .55, -.3], [.2, .62, .85, .8, .12, .5, .5], [.55, .45, .7, .1, .45, .7, .1]].forEach(([x, y, z, w, h, d, ry]) => { const b = rmesh(w, h, d, .05, duv); b.position.set(x, y, z); b.rotation.set(.15, ry, x > .5 ? 0 : .1); g.add(b); });
  // a sock, a phone with a cracked screen, an energy drink can under the bed
  const sock = rmesh(.09, .04, .22, .02, 0x2a2a2a); sock.position.set(.35, .6, -.25); sock.rotation.y = .9; g.add(sock);
  const ph = rmesh(.08, .012, .16, .01, 0x111111); ph.position.set(-.3, .59, -.35); ph.rotation.y = -.4; g.add(ph);
  const can = mesh(GEO.cyl, lambert(0x2fb3a0), .033, .12, .033); can.rotation.z = Math.PI / 2; can.position.set(.2, .035, .4); g.add(can);
  // bunk bed: tall corner posts, an upper bed with a thin mattress and a ladder; a label says who sleeps up there
  for (const [x, z] of [[-W / 2, -L / 2], [W / 2, -L / 2], [-W / 2, L / 2], [W / 2, L / 2]]) g.add(at(mesh(GEO.cyl, metal, .025, 2.0, .025), x, 1.0, z));
  for (const sx of [-1, 1]) g.add(at(boxMesh(.04, .06, L, 0x7a8186), sx * W / 2, 1.5, 0));
  for (const sz of [-1, 1]) g.add(at(boxMesh(W, .06, .04, 0x7a8186), 0, 1.5, sz * L / 2));
  g.add(at(rmesh(W - .06, .12, L - .06, .04, lambert(0xffffff, mattressTex())), 0, 1.6, 0));
  const up = rmesh(.9, .1, .9, .05, lambert(0xa83a3a)); up.position.set(.05, 1.72, .5); up.rotation.set(.1, .4, .05); g.add(up);
  g.add(at(rmesh(.55, .09, .34, .04, 0xdcdcd4), .1, 1.71, -L / 2 + .28));
  for (const sx of [-1, 1]) g.add(at(boxMesh(.03, 1.0, .03, 0x7a8186), W / 2 + .02, .95, L / 2 - .25 + sx * .2));
  for (let i = 0; i < 4; i++) g.add(at(boxMesh(.03, .03, .42, 0x7a8186), W / 2 + .02, .6 + i * .25, L / 2 - .25));
  g.add(at(plate(textTex(["OBEN: DR. KURZ", "UNTEN: DU", "(theoretisch)"], "#fff59a", "#1d2622", 256, 150, 30), .4, .24), 0, 1.25, L / 2 + .03));
  return g;
}
function corkBoard() { const g = new THREE.Group(); g.add(at(boxMesh(1.25, .95, .04, 0x5a4a3a), 0, 0, .02)); const p = plate(corkTex(), 1.15, .86); p.position.z = .045; g.add(p); return g; }
function whiteboard(map, w = 2.2, h = 1.25) { const g = new THREE.Group(); g.add(at(boxMesh(w + .08, h + .08, .04, 0x9aa3a0), 0, 0, .02)); const p = plate(map, w, h); p.position.z = .045; g.add(p); g.add(at(boxMesh(w * .7, .04, .08, 0x9aa3a0), 0, -h / 2 - .03, .06)); return g; }
function framed(map, w, h, frame = 0x3a3a3a) { const g = grp(at(boxMesh(w + .06, h + .06, .03, frame), 0, 0, .015)); const p = plate(map, w, h); p.position.z = .035; g.add(p); return g; }

// ---------- patient rooms ----------
function medRail(n = 1) {
  const g = new THREE.Group(); g.add(at(boxMesh(1.6, .2, .08, 0xe8ecef), 0, 0, .04));
  const cols = [0x1f9d55, 0xf2f2f2, 0xf2c300, 0x2b7bb9];
  for (let i = 0; i < 4; i++) g.add(at(mesh(GEO.cyl, lambert(cols[i]), .025, .05, .025), -.5 + i * .33, -.02, .1).rotateX(Math.PI / 2));
  g.add(at(boxMesh(.12, .06, .04, 0xc0322a), .62, .03, .09));
  return g;
}
function bedsideTable() {
  const g = grp(at(boxMesh(.45, .75, .45, 0xe8e2d8), 0, .375, .23), at(boxMesh(.36, .01, .01, 0x888888), 0, .55, .46));
  g.add(at(mesh(GEO.cyl, glossy(0xcfe8ff, .05, 0, { transparent: true, opacity: .6 }), .035, .1, .035), .1, .8, .25));
  g.add(at(boxMesh(.12, .02, .06, 0x333333), -.08, .76, .2));
  return g;
}
function wallTV() { const g = new THREE.Group(); g.add(at(boxMesh(.08, .08, .4, 0x333333), 0, 0, .2)); const tv = monitorMesh(flatTex(["Wetter: Regen", "Morgen: Regen", "Feierabend: nie"], "#123", "#9fd8ff", 256, 150, 24)); tv.scale.set(.7, .42, .05); tv.position.set(0, -.05, .42); tv.rotation.x = .15; g.add(tv); return g; }
function sinkModel() {
  const g = new THREE.Group(); g.add(at(boxMesh(.55, .14, .42, 0xf4f4f0), 0, .82, .21)); g.add(at(mesh(GEO.cyl, metal(0xc8ccd0), .015, .18, .015), 0, .96, .05)); g.add(at(boxMesh(.02, .02, .12, 0xc8ccd0), 0, 1.04, .1));
  const mir = new THREE.Mesh(GEO.plane, glossy(0xd8e0e4, .03, 1)); mir.scale.set(.5, .6, 1); mir.position.set(0, 1.45, .015); g.add(mir);
  g.add(at(boxMesh(.1, .2, .08, 0xf4f4f4), .4, 1.2, .04));
  return g;
}
function visitorChair() { const g = plasticChair(0x8a6a4a); return g; }
function curtainWindow(windowMat) {
  const g = new THREE.Group(), w = new THREE.Mesh(GEO.plane, windowMat); w.scale.set(1.5, 1.1, 1); w.position.set(0, 0, .01); g.add(w);
  g.add(at(boxMesh(1.62, .07, .12, 0xdfe4e1), 0, -.58, .05)); g.add(at(boxMesh(.05, 1.1, .05, 0xdfe4e1), 0, 0, .03));
  for (const s of [-1, 1]) { const c = boxMesh(.35, 1.45, .05, 0xb8c8e0); c.position.set(s * .85, -.05, .1); g.add(c); }
  g.add(at(boxMesh(2.1, .04, .04, 0x9aa3a0), 0, .72, .12));
  return g;
}
function ivPole() { return grp(at(mesh(GEO.pole, lambert(0xb9c1bc), 1), 0, .95, 0), at(boxMesh(.18, .28, .06, 0xd8eef8), .1, 1.75, 0), at(mesh(GEO.ball, lambert(0x444444), .1, .03, .1), 0, .03, 0)); }
// wheelchair: tube frame, fabric seat and back, push handles, armrests, footrests, big spoked wheels with hand rims, front casters
const WC_GEO = { tyre: new THREE.TorusGeometry(.3, .022, 8, 28), rim: new THREE.TorusGeometry(.265, .008, 6, 28), caster: new THREE.CylinderGeometry(.06, .06, .03, 14) };
function wheelchair() {
  const g = new THREE.Group(), tube = phong(0xa8b0b6, 80), fabric = lambert(0x23272c), black = lambert(0x151515);
  const T = (len, x, y, z, rx = 0, rz = 0) => { const m = mesh(GEO.cyl, tube, .014, len, .014); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); return m; };
  g.add(at(rmesh(.44, .045, .42, .02, fabric), 0, .5, 0));
  const back = rmesh(.44, .44, .035, .02, fabric); back.position.set(0, .76, -.23); back.rotation.x = -.1; g.add(back);
  for (const s of [-1, 1]) {
    T(.66, s * .235, .73, -.25, -.1); T(.13, s * .235, 1.04, -.33, Math.PI / 2 - .3);                      // back post + push handle
    g.add(at(mesh(GEO.cyl, black, .02, .1, .02), s * .235, 1.05, -.37).rotateX(Math.PI / 2 - .3));
    T(.48, s * .235, .48, 0, Math.PI / 2);                                                              // seat rail
    T(.36, s * .2, .3, .26, .35); g.add(at(rmesh(.13, .02, .12, .01, black), s * .1, .1, .38));        // front leg + footrest
    g.add(at(rmesh(.05, .035, .34, .015, black), s * .25, .7, -.02)); T(.2, s * .25, .6, .12);           // armrest
    const wheel = new THREE.Group(); wheel.add(new THREE.Mesh(WC_GEO.tyre, black)); const rim = new THREE.Mesh(WC_GEO.rim, tube); rim.position.z = s * .035; wheel.add(rim);
    for (let k = 0; k < 6; k++) { const sp = mesh(GEO.cyl, tube, .004, .54, .004); sp.rotation.z = k * Math.PI / 6; wheel.add(sp); }
    wheel.add(mesh(GEO.cyl, tube, .03, .06, .03).rotateX(Math.PI / 2));
    wheel.rotation.y = Math.PI / 2; wheel.position.set(s * .29, .31, -.08); g.add(wheel);
    const c = new THREE.Mesh(WC_GEO.caster, black); c.rotation.z = Math.PI / 2; c.position.set(s * .2, .06, .27); g.add(c);
  }
  return g;
}
/* the laundry cart: a tube frame on four swivel casters, a fabric bag with the laundry bulging out, a push bar */
function laundryCart() {
  const g = new THREE.Group(), tube = phong(0xb8c0c6, 80), black = lambert(0x1b1b1b), bag = lambert(0xffffff, laundryTex());
  const W = 1.1, L = 1.56, H = 1.06;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(at(mesh(GEO.cyl, tube, .018, H - .14, .018), sx * W / 2, .13 + (H - .14) / 2, sz * L / 2));
    const fork = at(boxMesh(.05, .08, .04, 0x5a5f63), sx * W / 2, .1, sz * L / 2); g.add(fork);
    const wh = mesh(GEO.wheel, black, .22, .14, .22); wh.rotation.z = Math.PI / 2; wh.position.set(sx * W / 2, .066, sz * L / 2 + .03); g.add(wh); // a caster
    g.add(at(mesh(GEO.cyl, tube, .012, .045, .012).rotateZ(Math.PI / 2), sx * W / 2, .066, sz * L / 2 + .03));
  }
  for (const y of [.15, H]) { for (const sz of [-1, 1]) g.add(at(boxMesh(W, .03, .03, 0xb8c0c6), 0, y, sz * L / 2)); for (const sx of [-1, 1]) g.add(at(boxMesh(.03, .03, L, 0xb8c0c6), sx * W / 2, y, 0)); }
  g.add(at(boxMesh(W - .06, H - .24, L - .06, 0xffffff, laundryTex()), 0, .17 + (H - .24) / 2, 0)); // the bag
  const sheets = [0xf4f4f0, 0xdfe9f2, 0xb9d3e6, 0xf4f4f0, 0xe8e2d4];
  for (let i = 0; i < 9; i++) { const b = mesh(GEO.ball, lambert(sheets[i % 5]), .22 + (i % 3) * .05, .1 + (i % 2) * .04, .24); b.position.set((i % 3 - 1) * .3 + (Math.random() - .5) * .08, H + .02, (Math.floor(i / 3) - 1) * .45); b.rotation.y = Math.random() * 3; g.add(b); }
  const sl = mesh(GEO.box, lambert(0xdfe9f2), .35, .02, .5); sl.position.set(.5, H - .15, .2); sl.rotation.z = -1.2; g.add(sl); // a sheet hanging over the edge
  g.add(at(mesh(GEO.cyl, phong(0x2d3f8f, 30), .025, W + .1, .025).rotateZ(Math.PI / 2), 0, H + .05, -L / 2 - .08)); // push bar
  for (const sx of [-1, 1]) g.add(at(boxMesh(.03, .1, .1, 0xb8c0c6), sx * W / 2, H + .02, -L / 2 - .04));
  return g;
}
/* a bedside monitor on a wheeled pole: the screen is a live canvas (ECG, pleth, numbers) */
function bedMonitor() {
  const g = new THREE.Group(), tube = phong(0xc8ccd0, 70), dark = lambert(0x2a2d31);
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; const leg = boxMesh(.28, .03, .04, 0x8a9096); leg.position.set(Math.cos(a) * .13, .06, Math.sin(a) * .13); leg.rotation.y = -a; g.add(leg); g.add(at(mesh(GEO.ball, lambert(0x1b1b1b), .03), Math.cos(a) * .26, .03, Math.sin(a) * .26)); }
  g.add(at(mesh(GEO.cyl, tube, .02, 1.4, .02), 0, .74, 0));
  const head = new THREE.Group(); head.position.set(0, 1.5, .04); head.rotation.x = -.12; g.add(head);
  head.add(at(rmesh(.64, .48, .1, .03, 0x3a3e44), 0, 0, 0)); head.add(at(rmesh(.14, .05, .06, .02, 0x3a3e44), 0, .27, -.02)); // housing, handle
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 180; const tex = new THREE.CanvasTexture(cv);
  const scr = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.scale.set(.57, .4, 1); scr.position.z = .052; head.add(scr);
  head.add(at(mesh(GEO.ball, basic(0x22e07a), .012), .2, -.16, .055)); // power light
  const glow = sprite(glowTex("rgba(80,255,160,1)"), .9, .7); glow.material = glow.material.clone(); glow.material.blending = THREE.AdditiveBlending; glow.material.depthWrite = false; glow.material.opacity = .3; glow.position.z = .1; head.add(glow);
  g.userData.dyn = true; // the screen changes: keep it out of the merge
  return { g, cv, ctx: cv.getContext("2d"), tex, glow };
}
/* the ECG trace: a PQRST complex per beat, and the pleth wave; numbers on the right. Flatline when it goes flat. */
function drawMonitor(m, now) {
  const g = m.ctx, w = m.cv.width, h = m.cv.height; g.fillStyle = "#020806"; g.fillRect(0, 0, w, h);
  const flat = m.flat > 0, hr = flat ? 0 : Math.round(m.hr), period = 60 / m.hr, span = 3; // seconds across the screen
  const ecg = t => { if (flat) return 0; const ph = ((t % period) + period) % period / period; const b = (c, wd, a) => a * Math.exp(-(((ph - c) / wd) ** 2)); return b(.1, .025, .12) - b(.18, .008, .15) + b(.2, .01, 1) - b(.225, .01, .3) + b(.42, .05, .25); };
  const pl = t => { if (flat) return 0; const ph = ((t % period) + period) % period / period; return Math.max(0, Math.sin(Math.PI * Math.min(1, ph / .35))) * .8 + Math.exp(-(((ph - .45) / .06) ** 2)) * .2; };
  g.lineWidth = 2; g.strokeStyle = flat ? "#ff4a3a" : "#3cff8a"; g.beginPath();
  for (let i = 0; i <= 160; i++) { const t = now - span + i / 160 * span, y = 48 - ecg(t - m.phase0) * 36; i ? g.lineTo(i, y) : g.moveTo(i, y); } g.stroke();
  g.strokeStyle = "#5ad8ff"; g.beginPath(); for (let i = 0; i <= 160; i++) { const t = now - span + i / 160 * span, y = 118 - pl(t - m.phase0 - .15) * 26; i ? g.lineTo(i, y) : g.moveTo(i, y); } g.stroke();
  g.fillStyle = "rgba(0,0,0,1)"; g.fillRect((now % span) / span * 160, 0, 6, 150); // the sweep gap
  g.fillStyle = flat ? "#ff4a3a" : "#3cff8a"; g.font = "700 12px monospace"; g.fillText("HF", 170, 18); g.font = "900 40px monospace"; g.fillText(String(hr), 170, 56);
  g.fillStyle = "#5ad8ff"; g.font = "700 12px monospace"; g.fillText("SpO2", 170, 84); g.font = "900 30px monospace"; g.fillText(flat ? "--" : String(m.spo2), 170, 114);
  g.fillStyle = "#e8eef0"; g.font = "700 12px monospace"; g.fillText("NIBP 118/76", 8, 168); g.fillText("AF 16", 170, 140);
  if (flat && Math.sin(now * 8) > 0) { g.fillStyle = "#ff4a3a"; g.font = "900 16px monospace"; g.fillText("ASYSTOLIE ?", 100, 168); }
  m.tex.needsUpdate = true;
}
/* the resus room gets a crash cart (red, drawers, a defibrillator on top) and an ultrasound machine */
function crashCart() {
  const g = new THREE.Group();
  g.add(at(rmesh(.7, .9, .5, .03, 0xc0322a), 0, .53, 0));
  for (let i = 0; i < 5; i++) { g.add(at(boxMesh(.62, .01, .02, 0x8a1a14), 0, .2 + i * .16, .255)); g.add(at(boxMesh(.12, .025, .02, 0xd8d8d8), 0, .28 + i * .16, .262)); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(mesh(GEO.wheel, lambert(0x1b1b1b), .12, .1, .12).rotateZ(Math.PI / 2), sx * .3, .04, sz * .2));
  const defi = new THREE.Group(); defi.position.set(0, 1.0, 0); g.add(defi);
  defi.add(at(rmesh(.42, .14, .32, .03, 0xf2c300), 0, .07, 0)); defi.add(at(plate(textTex(["DEFI", "♥ 200 J"], "#062014", "#3cff8a", 256, 128, 44), .18, .09), -.05, .1, .162));
  for (const sx of [-1, 1]) { defi.add(at(rmesh(.08, .05, .14, .02, 0x2a2a2a), .16, .15, sx * .07)); }
  g.add(at(boxMesh(.02, .6, .02, 0xc8ccd0), .37, 1.25, -.2)); g.add(at(boxMesh(.12, .18, .06, 0xeeeeee), .37, 1.6, -.2)); // an IV hook with a bag
  return g;
}
function ultrasoundCart() {
  const g = new THREE.Group(), tube = phong(0xc8ccd0, 70);
  g.add(at(rmesh(.5, .12, .5, .03, 0xe8eaec), 0, .1, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(mesh(GEO.ball, lambert(0x1b1b1b), .04), sx * .2, .03, sz * .2));
  g.add(at(mesh(GEO.cyl, tube, .04, .7, .04), 0, .5, -.1)); g.add(at(rmesh(.6, .06, .4, .02, 0xe8eaec), 0, .88, 0)); // console
  g.add(at(boxMesh(.5, .02, .25, 0x2a2d31), 0, .92, .03)); for (let i = 0; i < 3; i++) g.add(at(mesh(GEO.ball, lambert([0x2d6fd8, 0x1f9d55, 0xc0322a][i]), .02), -.15 + i * .1, .94, .1));
  const scr = monitorMesh(textTex(["◜ ◝", "Herz · 4-Kammer", "„Ist das ein Baby?“"], "#05070a", "#c8d8e8", 256, 180, 24)); scr.scale.set(.5, .36, .04); scr.position.set(0, 1.25, -.12); scr.rotation.x = -.15; g.add(scr);
  g.add(at(rmesh(.05, .14, .05, .02, 0xd8d8d8), .26, 1.0, .12)); // the probe in its holder
  return g;
}
function aedBox() { const g = grp(at(boxMesh(.4, .4, .14, 0xf2f2f2), 0, 0, .07)); const p = plate(aedTex(), .34, .34); p.position.z = .145; g.add(p); return g; }
function sanitizer() { return grp(at(boxMesh(.14, .26, .1, 0xf4f4f4), 0, 0, .05), at(boxMesh(.08, .05, .06, 0x3f8fb3), 0, -.17, .07)); }
// the fire extinguisher: red bottle, valve with lever and gauge, hose, label
function fireExtinguisher() {
  const g = new THREE.Group(), red = phong(0xc8231a, 85), black = lambert(0x151515), steel = phong(0xb8bec4, 90);
  g.add(at(boxMesh(.16, .05, .05, 0x2a2a2a), 0, .66, .025));
  g.add(at(mesh(GEO.cyl, red, .085, .48, .085), 0, .3, .11)); g.add(at(mesh(GEO.cap, red, .085, .07, .085), 0, .54, .11));
  g.add(at(mesh(GEO.cyl, lambert(0x7a1410), .087, .025, .087), 0, .07, .11));
  g.add(at(mesh(GEO.cyl, steel, .025, .07, .025), 0, .63, .11));
  const lever = boxMesh(.15, .015, .035, 0x1a1a1a); lever.position.set(.04, .68, .11); lever.rotation.z = -.25; g.add(lever); g.add(at(boxMesh(.13, .012, .03, 0x1a1a1a), .03, .65, .11));
  const gauge = mesh(GEO.cyl, lambert(0xf4f4ef), .022, .012, .022); gauge.rotation.x = Math.PI / 2; gauge.position.set(-.035, .64, .14); g.add(gauge);
  const hose = mesh(GEO.cyl, black, .013, .42, .013); hose.position.set(.1, .42, .14); hose.rotation.z = .12; g.add(hose); g.add(at(mesh(GEO.cyl, black, .022, .07, .022), .125, .2, .14));
  const lab = plate(flatTex(["FEUERLÖSCHER", "ABC · 6 kg", "geprüft: 2019"], "#f4f4ef", "#c0322a", 128, 160, 18), .12, .16); lab.position.set(0, .3, .197); g.add(lab);
  return g;
}
// the sign above it: the red square with the white extinguisher, and the word underneath
const fireSignTex = () => canvasTex(128, 176, (g, w, h) => {
  g.fillStyle = "#f4f4ef"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#c8231a"; g.fillRect(4, 4, w - 8, 120); g.strokeStyle = "#fff"; g.lineWidth = 3; g.strokeRect(9, 9, w - 18, 110);
  g.fillStyle = "#fff"; // the pictogram: bottle, valve, hose with nozzle, and a flame
  g.beginPath(); g.moveTo(44, 104); g.lineTo(44, 54); g.quadraticCurveTo(44, 40, 58, 40); g.quadraticCurveTo(72, 40, 72, 54); g.lineTo(72, 104); g.closePath(); g.fill();
  g.fillRect(53, 28, 10, 12); g.fillRect(48, 24, 26, 6); g.lineWidth = 5; g.strokeStyle = "#fff"; g.beginPath(); g.moveTo(66, 30); g.quadraticCurveTo(92, 30, 88, 62); g.stroke();
  g.beginPath(); g.moveTo(84, 60); g.lineTo(93, 60); g.lineTo(96, 74); g.lineTo(81, 74); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(98, 108); g.quadraticCurveTo(84, 98, 94, 84); g.quadraticCurveTo(96, 92, 100, 92); g.quadraticCurveTo(100, 82, 106, 76); g.quadraticCurveTo(116, 94, 108, 108); g.closePath(); g.fill();
  g.fillStyle = "#c8231a"; g.font = `800 17px ${SF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Feuerlöscher", w / 2, 142, w - 10);
  g.fillStyle = "#555"; g.font = `600 11px ${SF}`; g.fillText("Brandklasse A B C", w / 2, 162, w - 10);
}, "firesign");
/* a fire point, always the same: the detailed extinguisher on its bracket below the handrail, the sign above it */
function fireStation() {
  const g = new THREE.Group();
  const ex = fireExtinguisher(); ex.position.y = .2; g.add(ex);
  const s = plate(fireSignTex(), .26, .36); s.position.set(0, 1.55, .012); g.add(s);
  g.userData.kind = "firepoint"; return g;
}
function noticeBoard(lines, bg = "#fff", fg = "#1d2622") { return framed(flatTex(lines, bg, fg, 256, 180, 22), .6, .42, 0x6a6f6a); }
function boxStack(n = 3) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const b = boxMesh(.5 + Math.random() * .2, .35, .4, pick([0xa8885a, 0x9a7a4a, 0xb89868])); b.position.set((Math.random() - .5) * .3, .18 + i * .35, .25); b.rotation.y = (Math.random() - .5) * .4; g.add(b); } return g; }
function filingCabinet() { const g = grp(at(boxMesh(.45, 1.3, .55, 0x8a948f), 0, .65, .28)); for (let i = 0; i < 4; i++) g.add(at(boxMesh(.16, .03, .02, 0x444444), 0, .25 + i * .3, .56)); return g; }
function leadApron() { const g = new THREE.Group(); g.add(at(boxMesh(.06, .06, .1, 0x555555), 0, 0, .05)); const a = mesh(GEO.coat, lambert(0x2d3f8f), .2, .8, .07); a.position.set(0, -.45, .1); g.add(a); return g; }
function towelRack() { const g = new THREE.Group(); g.add(at(boxMesh(.7, .03, .06, 0xc8ccd0), 0, 0, .05)); for (let i = 0; i < 3; i++) g.add(at(boxMesh(.2, .5, .04, [0xffffff, 0xf6c1d4, 0xc8f0e0][i]), -.22 + i * .22, -.25, .08)); return g; }
function candles() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { g.add(at(mesh(GEO.cyl, lambert(0xfff6e8), .04, .1 + i * .05, .04), -.1 + i * .1, .05 + i * .025, .15)); g.add(at(mesh(GEO.ball, glowMat(0xffc860), .015), -.1 + i * .1, .12 + i * .05, .15)); } return g; }
function stethoscopeFlat() { const s = mesh(GEO.steth, lambert(0x222222), 1.4); s.rotation.x = -Math.PI / 2; return s; }

// ---------- static geometry merging (big draw-call saver) ----------
function mergeStatic(root, perGeo) {
  root.updateMatrixWorld(true);
  const buckets = new Map();
  const walk = o => {
    if (o.userData.dyn || !o.visible) return;
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && o.geometry.index && o.geometry.attributes.uv && o.geometry.attributes.normal) {
      const k = o.material.uuid; if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(o);
    }
    for (const c of o.children.slice()) walk(c);
  };
  walk(root);
  const nm = new THREE.Matrix3(), v = new THREE.Vector3();
  let merged = 0;
  for (const list of buckets.values()) {
    if (list.length < 2) continue;
    let nv = 0, ni = 0; for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65000 ? new Uint32Array(ni) : new Uint16Array(ni);
    let vo = 0, io = 0;
    for (const o of list) {
      const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, I = g.index, m = o.matrixWorld;
      nm.getNormalMatrix(m);
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m); pos[(vo + i) * 3] = v.x; pos[(vo + i) * 3 + 1] = v.y; pos[(vo + i) * 3 + 2] = v.z;
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[(vo + i) * 3] = v.x; nor[(vo + i) * 3 + 1] = v.y; nor[(vo + i) * 3 + 2] = v.z;
        uv[(vo + i) * 2] = U.getX(i); uv[(vo + i) * 2 + 1] = U.getY(i);
      }
      const flip = m.determinant() < 0;
      for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); idx[io++] = vo + a; idx[io++] = vo + (flip ? c : b); idx[io++] = vo + (flip ? b : c); }
      vo += P.count;
      o.parent.remove(o); merged++;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
    const mm = new THREE.Mesh(geo, list[0].material); mm.castShadow = true; mm.receiveShadow = true; mm.userData.merged = true;
    root.add(mm); perGeo.push(geo);
  }
  return merged;
}

// ---------- framed art with titles ----------
const ART = [
  ["Mitarbeiter des Monats", "Die Kaffeemaschine (†)", "machine"], ["Unser Team 2009", "(alle gekündigt)", "team"], ["Burnout in Blau", "Öl auf Leinwand, 2019", "swirl"],
  ["Sonnenuntergang", "Symbolbild · Fenster eingespart", "sunset"], ["Leitbild", "Der Patient steht im Mittelpunkt. Des Flurs.", "text"], ["Qualitätszertifikat", "2011 · abgelaufen", "cert"],
  ["Spender des Jahres 1997", "Pharmazeutika AG", "cert"], ["Chefarzt mit Golfpokal", "Öl auf Leinwand, privat finanziert", "portrait"], ["Stillleben", "mit Klemmbrett und Tränen", "still"],
  ["Ehrenmitglied", "Dr. Ewig (seit 2009)", "portrait"], ["Work-Life-Balance", "Kunstwerk, rein fiktiv", "swirl"], ["Tag der offenen Tür 2015", "Die Tür war zu.", "team"],
  ["Die Station vor dem Sparprogramm", "(Archivfoto, nachkoloriert)", "sunset"], ["Kunst am Bau", "Wasserfleck, 2014–heute", "stain"],
];
const artTex = a => canvasTex(256, 320, (g, w, h) => {
  const [title, sub, kind] = a, r = rng(title.length * 31);
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, w, h);
  const ix = 18, iy = 16, iw = w - 36, ih = 200;
  if (kind === "sunset") { const gr = g.createLinearGradient(0, iy, 0, iy + ih); gr.addColorStop(0, "#f2a65a"); gr.addColorStop(.6, "#e05a47"); gr.addColorStop(.61, "#2d3f5f"); gr.addColorStop(1, "#1d2a3f"); g.fillStyle = gr; g.fillRect(ix, iy, iw, ih); g.fillStyle = "#ffd27a"; g.beginPath(); g.arc(w / 2, iy + ih * .6, 30, Math.PI, 0); g.fill(); }
  else if (kind === "swirl") { g.fillStyle = "#1f3f8a"; g.fillRect(ix, iy, iw, ih); for (let i = 0; i < 14; i++) { g.strokeStyle = `hsla(${200 + r() * 40},70%,${40 + r() * 30}%,.8)`; g.lineWidth = 3 + r() * 6; g.beginPath(); g.arc(ix + r() * iw, iy + r() * ih, 10 + r() * 50, r() * 6, r() * 6 + 3); g.stroke(); } }
  else if (kind === "team") { g.fillStyle = "#cfd8d4"; g.fillRect(ix, iy, iw, ih); for (let i = 0; i < 6; i++) { const x = ix + 22 + i * 34, y = iy + 90 + (i % 2) * 18; g.fillStyle = "#6a7a74"; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillRect(x - 15, y + 13, 30, 50); g.strokeStyle = "#c0322a"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 14, y - 12); g.lineTo(x + 14, y + 14); g.moveTo(x + 14, y - 12); g.lineTo(x - 14, y + 14); g.stroke(); } }
  else if (kind === "cert") { g.fillStyle = "#fffaf0"; g.fillRect(ix, iy, iw, ih); g.strokeStyle = "#b8955a"; g.lineWidth = 6; g.strokeRect(ix + 8, iy + 8, iw - 16, ih - 16); g.fillStyle = "#1d2622"; g.font = `800 20px ${SF}`; g.textAlign = "center"; g.fillText("URKUNDE", w / 2, iy + 50); g.fillStyle = "#c0322a"; g.beginPath(); g.arc(w / 2, iy + 130, 28, 0, 7); g.fill(); g.fillStyle = "#f2c300"; g.font = `800 12px ${SF}`; g.fillText("ISO", w / 2, iy + 134); }
  else if (kind === "portrait") { g.fillStyle = "#3a2a1a"; g.fillRect(ix, iy, iw, ih); g.fillStyle = "#f1c9a5"; g.beginPath(); g.ellipse(w / 2, iy + 80, 38, 46, 0, 0, 7); g.fill(); g.fillStyle = "#ddd"; g.fillRect(w / 2 - 55, iy + 128, 110, 72); g.fillStyle = "#d4af37"; g.fillRect(w / 2 + 40, iy + 120, 14, 50); g.fillStyle = "#222"; g.fillRect(w / 2 - 22, iy + 72, 12, 6); g.fillRect(w / 2 + 10, iy + 72, 12, 6); }
  else if (kind === "still") { g.fillStyle = "#e8dcc0"; g.fillRect(ix, iy, iw, ih); g.fillStyle = "#8a6a4a"; g.fillRect(ix, iy + 150, iw, 50); g.fillStyle = "#9aa3a0"; g.fillRect(70, iy + 60, 70, 95); g.fillStyle = "#fff"; g.fillRect(78, iy + 75, 54, 70); g.fillStyle = "#c0322a"; g.beginPath(); g.arc(170, iy + 140, 16, 0, 7); g.fill(); g.fillStyle = "#6fb3e0"; g.beginPath(); g.ellipse(190, iy + 160, 6, 9, 0, 0, 7); g.fill(); }
  else if (kind === "machine") { g.fillStyle = "#e6e0d0"; g.fillRect(ix, iy, iw, ih); g.fillStyle = "#222"; g.fillRect(85, iy + 40, 90, 120); g.fillStyle = "#c0322a"; g.fillRect(100, iy + 60, 60, 18); g.fillStyle = "#1d2622"; g.font = `800 40px ${SF}`; g.textAlign = "center"; g.fillText("†", 200, iy + 60); }
  else if (kind === "stain") { g.fillStyle = "#f2efe6"; g.fillRect(ix, iy, iw, ih); g.fillStyle = "rgba(150,120,70,.45)"; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, rr = 50 + r() * 40; g.lineTo(w / 2 + Math.cos(a) * rr, iy + ih / 2 + Math.sin(a) * rr * .8); } g.fill(); }
  else { g.fillStyle = "#2d3f8f"; g.fillRect(ix, iy, iw, ih); g.fillStyle = "#fff"; g.font = `800 22px ${SF}`; g.textAlign = "center"; g.fillText("LEITBILD", w / 2, iy + 60); g.font = `600 15px ${SF}`; g.fillText("Menschlich. Kompetent.", w / 2, iy + 100); g.fillText("Kostenoptimiert.", w / 2, iy + 124); }
  g.fillStyle = "#c9a14a"; g.fillRect(60, 232, w - 120, 70); g.fillStyle = "#2a1c00"; g.textAlign = "center";
  g.font = `800 15px ${SF}`; g.fillText(title, w / 2, 258, w - 130); g.font = `600 11px ${SF}`; g.fillText(sub, w / 2, 280, w - 130);
}, "art" + a[0]);
const funnyArt = (i, frame = 0x6a4a2a) => framed(artTex(ART[i % ART.length]), .62, .78, frame);
