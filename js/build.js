/* Hospital Escape 3D · doors, stairwell, elevators, rooms and the doctors' room. Runs inside buildLevel(). */

// the whiteboard in the doctors' room shows TODAY's plan: the job, the pick-up, the exit list, the warning about the boss
const escapeBoardTex = () => {
  const R = run && run.mode === "mission" ? ROUTES[run.route] : null, key = "escapeboard:" + (R ? run.route : "-");
  return canvasTex(512, 288, (g, w, h) => {
    g.fillStyle = "#f6f6f2"; g.fillRect(0, 0, w, h);
    const M = `"Marker Felt","Comic Sans MS",${SF}`, fit = (t, x, y, max) => { let s = 1; while (g.measureText(t).width * s > max && s > .5) s -= .05; g.save(); g.translate(x, y); g.scale(s, 1); g.fillText(t, 0, 0); g.restore(); };
    g.fillStyle = "#c0322a"; g.font = `800 32px ${M}`; g.fillText("MISSION CONTROL", 18, 40);
    if (!R) { g.fillStyle = "#1d2622"; g.font = `600 20px ${M}`; fit("Heute: überleben. Morgen: auch.", 20, 80, 470); return; }
    const home = run.route === "stay", dl = fmtTime(routeDeadline(run.route)), place = floorLabel(R.floors[R.floors.length - 1]);
    g.fillStyle = "#1d2622"; g.font = `700 21px ${M}`;
    fit(home ? "Heute: HEIM! Kim kocht 🍝" : `Neuer Job: ${R.title} 💼`, 20, 74, 300);
    g.fillStyle = "#2d3f8f"; g.font = `700 19px ${M}`; fit(`${home ? "Am Auto" : "Abholung"}: ${dl} · ${place}`, 20, 102, 300);
    g.fillStyle = "#1d2622"; g.font = `700 18px ${M}`; g.fillText("Mitnehmen:", 20, 134);
    g.font = `600 17px ${M}`;
    R.goals.slice(0, 4).forEach((go, k) => fit(`☐ ${go.title} (${floorLabel(go.lvl)})`, 26, 160 + k * 25, 300));
    // the side notes, scribbled
    g.fillStyle = "#c0322a"; g.font = `800 19px ${M}`; fit(`⚠ ${R.boss.name.split(" ").slice(-1)[0]} wartet`, 340, 76, 160); g.font = `600 15px ${M}`; g.fillStyle = "#1d2622"; fit("am Ausgang!", 352, 96, 150);
    g.strokeStyle = "#2d3f8f"; g.lineWidth = 3; g.beginPath(); g.moveTo(330, 150); g.lineTo(470, 112); g.stroke();
    g.fillStyle = "#2d3f8f"; g.font = `700 18px ${M}`; fit("Treppenhaus = Stress", 334, 180, 170); fit("nicht erwischen!", 340, 210, 160);
    g.fillStyle = "#1f9d55"; g.font = `800 21px ${M}`; fit("Leise. Schleichen.", 320, 268, 180);
  }, key);
};
const roomFloorTex = theme => canvasTex(256, 256, (g, w, h) => {
  const base = { radio: "#454a52", cellar: "#7a7c74", derma: "#d8b48c", er: "#d8d2bc", ortho: "#d3dbe2" }[theme] || "#dcd6c4";
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "0,0,0" : "255,255,255"},${Math.random() * .08})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); }
  // linoleum: a fine marbling, a light edge on every lane, scratches where the chairs roll
  const r = rng(29);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${r() < .5 ? "70,60,40" : "255,250,235"},${.05 + r() * .12})`; g.beginPath(); g.ellipse(r() * w, r() * h, .4 + r() * 2.2, .3 + r() * .7, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "rgba(255,255,255,.14)"; for (let i = 0; i <= 4; i++) g.fillRect(i * 64 + 1.4, 0, .8, h);
  g.lineWidth = .5; for (let i = 0; i < 16; i++) { const x = r() * w, y = r() * h, a = r() * 6.28, l = 8 + r() * 30; g.strokeStyle = `rgba(30,26,20,${.08 + r() * .12})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
}, "roomfloor" + theme);

const LOCKED = [
  ["CHEFARZT", "Termine nach Vereinbarung (2031)", "Abgeschlossen. Dahinter hörst du jemanden Golf auf dem Teppich üben."],
  ["CONTROLLING", "Bitte nicht klopfen. Klopfen kostet.", "Abgeschlossen. Ein Zettel: „Jede Klinkenbenutzung wird der Kostenstelle belastet.“"],
  ["QUALITÄTSMANAGEMENT", "nicht besetzt (seit 2016)", "Abgeschlossen. Qualität ist heute nicht im Haus."],
  ["BETTENZENTRALE", "0 freie Betten", "Abgeschlossen. Durchs Schlüsselloch siehst du: ein freies Bett. Du sagst es niemandem."],
  ["SERVERRAUM", "KIS 2003 · bitte nicht atmen", "Es summt. Es riecht nach Lötzinn und Angst. Das KIS hängt. Hörbar."],
  ["PERSONALRAT", "Sprechstunde Do 3:00–3:15", "Abgeschlossen. Die Sprechstunde war vor 14 Stunden."],
  ["PRIVATSTATION", "Nur Privatpatienten (und deren Hunde)", "Abgeschlossen. Drinnen läuft Harfenmusik. Und ein Hund trägt Kittel."],
  ["ARCHIV", "Schlüssel bei Hr. Paragraf (Rente)", "Abgeschlossen. Hr. Paragraf ist seit 2018 in Rente. Der Schlüssel auch."],
];

/* object on the wall of tile (x,y) towards (dx,dy). col = [width along wall, depth into room] in metres adds a player collider. */
/* the same, but only where there really is a wall: behind the tile and along the whole width of the thing.
   Rooms are not always where they used to be; a hole punched into thin air looks silly. */
function wallPlaceSafe(lv, obj, x, y, dx, dy, along = 0, yPos = 0, col) {
  if (col) return wallPlace(lv, obj, x, y, dx, dy, along, yPos, col); // furniture stays where it always stood
  for (const k of [-.45, 0, .45]) { const sh = Math.round((along + k) / S), tx = x + (dy ? sh : 0), ty = y + (dx ? sh : 0);
    if (cell(tx + dx, ty + dy) !== "#" || solidMove(cell(tx, ty))) return obj; } // no wall there: leave it out (not added to the scene)
  return wallPlace(lv, obj, x, y, dx, dy, along, yPos, col);
}
const bicepsPosterTex = () => canvasTex(256, 360, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#1f4f7a"); bg.addColorStop(1, "#2a6a9a"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = "#f2c94c"; g.font = "900 26px sans-serif"; g.textAlign = "center"; g.fillText("BIZEPS", w / 2, 36); g.fillText("DES MONATS", w / 2, 64);
  // a flexed arm: upper arm, bulging biceps, forearm up, fist
  const skin = "#e8b58c", dark = "#b07a52"; g.lineCap = "round"; g.lineJoin = "round";
  g.fillStyle = skin; g.strokeStyle = dark; g.lineWidth = 4;
  g.beginPath(); g.moveTo(30, 240); g.lineTo(150, 240); g.quadraticCurveTo(178, 238, 182, 210); g.lineTo(190, 120); g.quadraticCurveTo(192, 104, 210, 104); g.quadraticCurveTo(228, 106, 226, 126); g.lineTo(214, 236); g.quadraticCurveTo(206, 282, 150, 286); g.lineTo(30, 286); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(100, 236, 62, 40, 0, Math.PI, 0); g.fill(); g.stroke(); // the biceps
  g.beginPath(); g.ellipse(208, 102, 26, 22, 0, 0, 7); g.fill(); g.stroke(); // fist
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 5; g.beginPath(); g.arc(96, 236, 44, Math.PI * 1.2, Math.PI * 1.65); g.stroke(); // shine
  g.strokeStyle = "rgba(120,60,40,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(70, 226); g.quadraticCurveTo(100, 214, 128, 228); g.stroke(); // a vein
  g.fillStyle = "#fff"; g.font = "800 20px sans-serif"; g.fillText("Dr. Kreuzer · 52 cm", w / 2, 318); g.font = "italic 600 15px sans-serif"; g.fillText("„Leg day is a myth.“", w / 2, 344);
}, "bicepsPoster");
/* which wall faces already carry something (a poster, a lightbox, a TV, a shelf): things put up later look for an empty one */
const faceKey = (x, y, dx, dy) => x + "," + y + "," + dx + "," + dy;
const faceUse = (lv, x, y, dx, dy) => (lv.wallUsed || (lv.wallUsed = new Set())).add(faceKey(x, y, dx, dy));
const faceFree = (lv, x, y, dx, dy) => !(lv.wallUsed && lv.wallUsed.has(faceKey(x, y, dx, dy)));
function wallPlace(lv, obj, x, y, dx, dy, along = 0, yPos = 0, col) {
  const fx = (x + .5) * S + dx * S / 2, fz = (y + .5) * S + dy * S / 2;
  obj.position.set(fx + (dy ? along : 0), yPos, fz + (dx ? along : 0)); obj.rotation.y = Math.atan2(-dx, -dy); lv.group.add(obj); faceUse(lv, x, y, dx, dy);
  if (col) {
    const [w, d] = col, lx = dy ? fx + along : fz + along;
    if (dx) { const x0 = dx > 0 ? fx - d : fx, z0 = lx - w / 2; addCollider(lv, x0, z0, x0 + d, z0 + w); }
    else { const z0 = dy > 0 ? fz - d : fz, x0 = lx - w / 2; addCollider(lv, x0, z0, x0 + w, z0 + d); }
  }
  return obj;
}
const addCollider = (lv, x0, z0, x1, z1) => lv.colliders.push({ x0: x0 / S, y0: z0 / S, x1: x1 / S, y1: z1 / S });
/* a row of seats in a waiting area: blocks only as much floor as it really covers (the tile stays walkable as "k"), patients still walk round it */
function benchBlock(lv, row, x, y) { grid[y][x] = "k"; const bb = new THREE.Box3().setFromObject(row); addCollider(lv, bb.min.x + .03, bb.min.z + .03, bb.max.x - .03, bb.max.z - .03); }
const freePlace = (lv, obj, X, Z, rot = 0, col) => { obj.position.set(X, obj.position.y, Z); obj.rotation.y = rot; lv.group.add(obj); if (col) addCollider(lv, X - col / 2, Z - col / 2, X + col / 2, Z + col / 2); return obj; };
const dyn = o => { o.userData.dyn = true; return o; };
const wallFaces = tiles => { const f = []; for (const [x, y] of tiles) for (const [dx, dy] of DIRS) if (cell(x + dx, y + dy) === "#") f.push([x, y, dx, dy]); return f; };
const isBorder = (x, y) => x <= 0 || y <= 0 || x >= GW - 1 || y >= GH - 1;

// ---------- regions: corridor / room / safe ----------
function findRegions(lv, orig) {
  const zone = new Uint8Array(GW * GH), regs = [], wallish = "#.dlH^E~";
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const c = orig[y][x]; if ((c !== ":" && c !== "_") || zone[y * GW + x]) continue;
    const tiles = [], q = [[x, y]], safe = c === "_"; zone[y * GW + x] = safe ? 3 : 2;
    while (q.length) {
      const [cx, cy] = q.pop(); tiles.push([cx, cy]);
      for (const [dx, dy] of DIRS) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || zone[ny * GW + nx]) continue; const ch = orig[ny][nx]; if (wallish.includes(ch) && ch !== "_") continue; if ((ch === ":" && safe) || (ch === "_" && !safe)) continue; zone[ny * GW + nx] = safe ? 3 : 2; q.push([nx, ny]); }
    }
    regs.push({ tiles, safe });
  }
  for (let i = 0; i < zone.length; i++) if (!zone[i] && !"#^l".includes(orig[(i / GW) | 0][i % GW])) zone[i] = 1;
  for (const r of regs) for (const [x, y] of r.tiles) if (grid[y][x] === "." || grid[y][x] === ":") grid[y][x] = r.safe ? "_" : ":";
  lv.zone = zone;
  return regs;
}
const zoneAt = (lv, x, y) => (x < 0 || y < 0 || x >= GW || y >= GH) ? 0 : lv.zone[y * GW + x];

// ---------- floors ----------
function buildFloors(lv, theme) {
  const geo = new THREE.PlaneGeometry(S, S); geo.rotateX(-Math.PI / 2); lv.perGeo.push(geo);
  const sets = { 1: [], 2: [], 3: [] };
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const c = grid[y][x]; if ((c === "#" && !(lv.lateDoor && lv.lateDoor.has(x + "," + y))) || c === "^" || c === "l" || (lv.exit && x === lv.exit[0] && y === lv.exit[1])) continue;
    const z = lv.zone[y * GW + x] || 1; sets[z].push([x, y]);
  }
  const glossy = !["cellar", "park", "derma"].includes(theme);
  const ft = floorTex(theme), rt = roomFloorTex(theme), wt = floorTex("derma");
  const mats = {
    // relief from its own map (joints, grain), gloss from a gloss map: polished lanes shine, joints and scratches stay dull
    1: new THREE.MeshStandardMaterial({ map: ft, bumpMap: floorBumpTex(theme), bumpScale: .018, color: glossy ? 0xd2d8d4 : 0xe4e4e4, roughness: Q.detail ? 1 : glossy ? .3 : .85, roughnessMap: Q.detail ? floorRoughTex(theme) : null, metalness: 0, envMapIntensity: glossy ? 1.25 : .6 }),
    2: new THREE.MeshStandardMaterial({ map: rt, bumpMap: floorBumpTex("room"), bumpScale: .012, roughness: Q.detail ? 1.25 : .5, roughnessMap: Q.detail ? floorRoughTex("room") : null, metalness: 0 }),
    3: new THREE.MeshStandardMaterial({ map: wt, bumpMap: floorBumpTex("derma"), bumpScale: .02, roughness: Q.detail ? 1 : .55, roughnessMap: Q.detail ? floorRoughTex("derma") : null, metalness: 0, envMapIntensity: 1.1 }),
  };
  const m4 = new THREE.Matrix4();
  for (const k of [1, 2, 3]) {
    if (!sets[k].length) continue;
    lv.perMat.push(mats[k]);
    const im = new THREE.InstancedMesh(geo, mats[k], sets[k].length);
    sets[k].forEach(([x, y], i) => im.setMatrixAt(i, m4.makeTranslation((x + .5) * S, 0, (y + .5) * S)));
    im.receiveShadow = true; lv.group.add(im);
  }
}

// ---------- doors ----------
function buildDoor(lv, x, y, theme, num, plateText) {
  const axis = cell(x - 1, y) !== "#" && cell(x + 1, y) !== "#" ? "x" : "y", [ax, ay] = axis === "x" ? [1, 0] : [0, 1];
  const zp = zoneAt(lv, x + ax, y + ay), zn = zoneAt(lv, x - ax, y - ay);
  const cs = zp === 1 ? 1 : zn === 1 ? -1 : 1, inner = cs > 0 ? zn : zp, safe = inner === 3;
  const cx = (x + .5) * S, cz = (y + .5) * S, hw = 1.0, wm = lambert(0xffffff, wallTex(theme === "park" ? "ward" : theme === "cellar" ? "radio" : theme));
  const g = lv.group;
  for (const s of [-1, 1]) { const j = new THREE.Mesh(GEO.box, wm); if (axis === "x") { j.scale.set(S, WALL_H, S / 2 - hw); j.position.set(cx, WALL_H / 2, cz + s * (hw + (S / 2 - hw) / 2)); } else { j.scale.set(S / 2 - hw, WALL_H, S); j.position.set(cx + s * (hw + (S / 2 - hw) / 2), WALL_H / 2, cz); } j.receiveShadow = true; g.add(j); }
  const lin = new THREE.Mesh(GEO.box, wm); lin.scale.set(axis === "x" ? S : hw * 2, WALL_H - 2.32, axis === "x" ? hw * 2 : S); lin.position.set(cx, (2.32 + WALL_H) / 2, cz); g.add(lin);
  const color = safe ? "#b8895a" : theme === "radio" ? "#5a6070" : theme === "derma" ? "#d8b48c" : theme === "cellar" ? "#6e6a60" : pick(["#c9b38f", "#9fb7c4", "#d1c7b3", "#b9c9a8"]);
  const frontT = doorTex(num, safe ? "" : plateText, color), backT = doorTex("", "", color), side = lambert(0x8a8f8a);
  const front = lambert(0xffffff, frontT), back = lambert(0xffffff, backT);
  const mats = axis === "x" ? (cs > 0 ? [front, back, side, side, side, side] : [back, front, side, side, side, side]) : (cs > 0 ? [side, side, side, side, front, back] : [side, side, side, side, back, front]);
  const leaf = new THREE.Mesh(GEO.box, mats); leaf.castShadow = true;
  const pivot = dyn(new THREE.Group());
  if (axis === "x") { pivot.position.set(cx + cs * (S / 2 - .1), 0, cz - hw); leaf.scale.set(.06, 2.26, hw * 2 - .04); leaf.position.set(0, 1.14, hw); }
  else { pivot.position.set(cx - hw, 0, cz + cs * (S / 2 - .1)); leaf.scale.set(hw * 2 - .04, 2.26, .06); leaf.position.set(hw, 1.14, 0); }
  pivot.add(leaf);
  // frame on the corridor side
  const fm = lambert(safe ? 0x6f5a46 : 0x6f7a76);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(GEO.box, fm); if (axis === "x") { p.scale.set(.1, 2.36, .1); p.position.set(cx + cs * (S / 2 + .02), 1.18, cz + s * (hw + .02)); } else { p.scale.set(.1, 2.36, .1); p.position.set(cx + s * (hw + .02), 1.18, cz + cs * (S / 2 + .02)); } g.add(p); }
  const top = new THREE.Mesh(GEO.box, fm); top.scale.set(axis === "x" ? .1 : hw * 2 + .14, .1, axis === "x" ? hw * 2 + .14 : .1); top.position.set(axis === "x" ? cx + cs * (S / 2 + .02) : cx, 2.36, axis === "x" ? cz : cz + cs * (S / 2 + .02)); g.add(top);
  g.add(pivot);
  // patient call light above the door: some patients ring. Always.
  if (!safe && theme !== "cellar") {
    if (!lv.callMat) { lv.callMat = new THREE.MeshBasicMaterial({ color: 0xffb84a, toneMapped: false }); lv.perMat.push(lv.callMat); }
    const ringing = Math.random() < .15, lamp = new THREE.Mesh(GEO.box, ringing ? lv.callMat : lambert(0xe8e4d8)); lamp.scale.set(.16, .1, .16);
    lamp.position.set(axis === "x" ? cx + cs * (S / 2 + .06) : cx + hw + .28, 2.5, axis === "x" ? cz + hw + .28 : cz + cs * (S / 2 + .06)); g.add(lamp);
  }
  const signT = safe ? textTex([lv.nextSafeName ? lv.nextSafeName[0] : "RUHERAUM", lv.nextSafeName ? lv.nextSafeName[1] : ""], "#c9a77a", "#2a1c00", 512, 150, 46) : textTex([num, plateText || ""], "#f6f6ef", "#1d2622", 512, 150, 50);
  const sign = plate(signT, safe ? 1.8 : 1.3, safe ? .52 : .38);
  if (axis === "x") { sign.position.set(cx + cs * (S / 2 + .015), 2.78, cz); sign.rotation.y = cs * Math.PI / 2; } else { sign.position.set(cx, 2.78, cz + cs * (S / 2 + .015)); sign.rotation.y = cs > 0 ? 0 : Math.PI; }
  g.add(sign);
  const d = { x, y, num, plate: plateText, axis, cs, safe, pivot, open: false, ang: 0, target: 0, openAng: axis === "x" ? -cs * Math.PI / 2 * .94 : cs * Math.PI / 2 * .94 };
  lv.doors.push(d); doorMap.set(x + "," + y, d);
  return d;
}
function setDoor(d, open, quiet) {
  if (d.open === open) return;
  d.open = open; d.target = open ? d.openAng : 0; grid[d.y][d.x] = open ? "," : "d"; naviT = 0;
  if (!quiet) sfx.door();
}

// ---------- stairwell (exit) ----------
function buildStairwell(lv, idx, theme) {
  const [x, y] = lv.exit, n = DIRS.find(([dx, dy]) => cell(x + dx, y + dy) !== "#") || [0, 1];
  const g = new THREE.Group(); g.position.set((x + .5) * S, 0, (y + .5) * S); g.rotation.y = Math.atan2(n[0], n[1]);
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x9aa39e, side: THREE.BackSide, roughness: .9 }); lv.perMat.push(shaftMat);
  g.add(at(mesh(GEO.box, shaftMat, S, 3.8, S), 0, -1.9, 0));
  const stepMat = lambert(0x9aa3a0), nose = lambert(0xf2c300), steps = 9, d = S / steps;
  for (let i = 0; i < steps; i++) {
    const top = -(i + 1) * .34, z1 = S / 2 - i * d;
    g.add(at(mesh(GEO.box, stepMat, S - .1, 3.8 + top, d), 0, (top - 3.8) / 2, z1 - d / 2));
    g.add(at(mesh(GEO.box, nose, S - .1, .02, .06), 0, top + .01, z1 - .03));
  }
  const rail = lambert(0x3a6f8a), L = Math.hypot(S, steps * .34);
  for (const s of [-1, 1]) { const r = mesh(GEO.cyl, rail, .03, L, .03); r.position.set(s * 1.38, 1 - steps * .34 / 2, 0); r.rotation.x = Math.atan2(-S, -steps * .34) + Math.PI; g.add(r); for (let i = 0; i <= 3; i++) g.add(at(mesh(GEO.cyl, rail, .02, 1, .02), s * 1.38, .5 - i * steps * .34 / 3, S / 2 - i * S / 3)); }
  g.add(at(mesh(GEO.plane, basic(0x050606), S, S, 1), 0, -3.75, 0).rotateX(-Math.PI / 2));
  const next = LEVELS[idx + 1];
  const back = plate(textTex([next ? next.floor + " ↓" : "↓", next ? next.short : ""], "#1f9d55", "#fff", 512, 200, 64), 1.6, .62); back.position.set(0, -1.2, -S / 2 + .02); g.add(back);
  const sign = plate(textTex(["TREPPENHAUS", next ? "↓ " + next.short : ""], "#14a052", "#fff", 512, 150, 56), 1.8, .52); sign.position.set(0, 2.8, S / 2 - .05); g.add(sign);
  lv.group.add(g);
  // fire door that slides open once the mission is done
  const fd = dyn(new THREE.Group()); fd.position.copy(g.position); fd.rotation.copy(g.rotation);
  const fmat = phong(0x8a908c, 50), ftex = lambert(0xffffff, textTex(["BRANDSCHUTZTÜR", "öffnet nach", "erledigter Mission"], "#8a908c", "#1d2622", 256, 200, 26));
  const leaves = [-1, 1].map(s => { const l = new THREE.Mesh(GEO.box, [fmat, fmat, fmat, fmat, ftex, fmat]); l.scale.set(S / 2 - .02, WALL_H - .05, .08); l.position.set(s * (S / 4), (WALL_H - .05) / 2, S / 2 - .06); l.castShadow = true; fd.add(l); return l; });
  lv.group.add(fd);
  lv.fireDoor = { leaves, open: 0 };
  lv.exitGlow = new THREE.PointLight(0x8affb8, .4, 6); lv.exitGlow.position.set((x + .5 + n[0] * .7) * S, 2.2, (y + .5 + n[1] * .7) * S); lv.group.add(lv.exitGlow);
}

// ---------- elevators & locked doors ----------
function buildElevator(lv, x, y, idx) {
  const n = DIRS.find(([dx, dy]) => !solidMove(cell(x + dx, y + dy)) || cell(x + dx, y + dy) === "d"); if (!n) return;
  const [dx, dy] = n, bx = (x + .5 + dx * .5) * S, bz = (y + .5 + dy * .5) * S;
  const g = new THREE.Group(); g.position.set(bx, 0, bz); g.rotation.y = Math.atan2(dx, dy);
  const steel = phong(0x9aa3a8, 80);
  g.add(at(mesh(GEO.box, basic(0x0b0c0c), 1.3, 2.2, .04), 0, 1.1, .005));
  for (const s of [-1, 1]) g.add(at(mesh(GEO.box, steel, .12, 2.36, .1), s * .7, 1.18, .05));
  g.add(at(mesh(GEO.box, steel, 1.52, .14, .1), 0, 2.3, .05));
  const disp = plate(liftTex(LEVELS[idx].floor.replace(". OG", "").replace("EG", "E")), .34, .17); disp.position.set(0, 2.55, .03); g.add(disp);
  g.add(at(mesh(GEO.box, steel, .14, .3, .04), 1.0, 1.2, .02)); g.add(at(mesh(GEO.ball, glowMat(0xf2b33d), .03), 1.0, 1.25, .05)); g.add(at(mesh(GEO.ball, glowMat(0x777777), .03), 1.0, 1.15, .05));
  const s1 = plate(textTex(["AUFZUG"], "#2d3f8f", "#fff", 256, 80, 40), .7, .22); s1.position.set(0, 2.85, .03); g.add(s1);
  const note = plate(stickyTex("Fährt nur|nach Mission!|(DA 12/2019)", "#fff59a"), .28, .28); note.position.set(-1.02, 1.45, .03); note.rotation.z = .06; g.add(note);
  lv.group.add(g);
  const dg = dyn(new THREE.Group()); dg.position.copy(g.position); dg.rotation.copy(g.rotation);
  const leafMat = phong(0xb8bec4, 90);
  const leaves = [-1, 1].map(s => { const l = mesh(GEO.box, leafMat, .64, 2.18, .04); l.position.set(s * .32, 1.09, .045); dg.add(l); return l; });
  lv.group.add(dg);
  // a lit sign that hangs into the corridor, visible from far away
  const hs = sprite(labelTex("⇅  AUFZUG", "#2d6fd8", "#fff"), 1.5, .28); hs.position.set((x + .5 + dx * 1.1) * S, 2.75, (y + .5 + dy * 1.1) * S); lv.group.add(hs);
  lv.props.push({ kind: "lift", x: x + .5 + dx * .8, y: y + .5 + dy * .8, leaves, open: 0 });
}
function buildLocked(lv, x, y, theme, r) {
  for (const [dx, dy] of DIRS) {
    if (solidMove(cell(x + dx, y + dy))) continue;
    const L = LOCKED[Math.floor(r() * LOCKED.length)];
    const g = new THREE.Group();
    g.add(at(plate(doorTex("", L[0].slice(0, 16), "#7a6a5a"), 1.15, 2.2), 0, 1.11, .03));
    const fc = lambert(0x6f7a76);
    for (const s of [-1, 1]) g.add(at(mesh(GEO.box, fc, .08, 2.28, .1), s * .62, 1.14, .04));
    g.add(at(mesh(GEO.box, fc, 1.32, .08, .1), 0, 2.26, .04));
    g.add(at(plate(textTex([L[0], L[1]], "#c0322a", "#fff", 512, 150, 40), 1.3, .38), 0, 2.62, .02));
    wallPlace(lv, g, x + dx, y + dy, -dx, -dy);
    lv.props.push({ kind: "locked", x: x + .5 + dx * .7, y: y + .5 + dy * .7, text: L[2], name: L[0] });
  }
}

// ---------- room furnishing ----------
function decorateRoom(lv, reg, theme, r) {
  const hasBed = reg.tiles.some(([x, y]) => lv.orig[y][x] === "B");
  const kind = theme === "radio" ? "radio" : theme === "cellar" ? "cellar" : theme === "derma" ? "derma" : hasBed || theme === "er" ? "patient" : "office";
  let sink = false, tv = false, n = 0;
  // the resus room: a crash cart and an ultrasound machine against free walls, an OR lamp from the ceiling
  const doorPlate = (lv.doors.find(d => d.plate && reg.tiles.some(([tx, ty]) => Math.abs(tx - d.x) + Math.abs(ty - d.y) === 1)) || {}).plate;
  if (doorPlate === "Schockraum") {
    let k = 0; for (const [x, y, dx, dy] of wallFaces(reg.tiles)) { if (k >= 2 || solidMove(grid[y][x]) || lv.reserved.has(x + "," + y + "," + dx + "," + dy) || cell(x + dx, y + dy) !== "#") continue;
      const o = wallPlace(lv, k ? ultrasoundCart() : crashCart(), x, y, dx, dy, (r() - .5) * .6, 0, [.75, .55]); o.position.x -= dx * .3; o.position.z -= dy * .3; o.userData.kind = k ? "ultrasound" : "crashcart"; lv.reserved.add(x + "," + y + "," + dx + "," + dy); k++; }
    const [cx, cy] = reg.tiles[Math.floor(reg.tiles.length / 2)], lamp = new THREE.Group();
    lamp.add(at(mesh(GEO.cyl, phong(0xd8dcde, 60), .03, .6, .03), 0, WALL_H - .3, 0)); lamp.add(at(mesh(GEO.cyl, phong(0xe8eaec, 60), .32, .1, .32), 0, WALL_H - .65, 0));
    lamp.add(at(mesh(GEO.cyl, basic(0xfffbe8), .26, .02, .26), 0, WALL_H - .71, 0)); lamp.position.set((cx + .5) * S, 0, (cy + .5) * S); lv.group.add(lamp);
  }
  for (const [x, y, dx, dy] of wallFaces(reg.tiles)) {
    if (solidMove(grid[y][x]) || lv.reserved.has(x + "," + y + "," + dx + "," + dy)) continue;
    const v = r();
    if (isBorder(x + dx, y + dy) && v < .3 && kind !== "cellar" && kind !== "radio") { const w = curtainWindow(lv.windowMat); wallPlace(lv, w, x, y, dx, dy, 0, 1.75); lv.windows.push(w); openWindow(lv, x, y, dx, dy, w, theme); continue; }
    n++;
    if (kind === "patient") {
      if (v < .3) wallPlace(lv, medRail(), x, y, dx, dy, 0, 1.4);
      else if (v < .45) wallPlace(lv, bedsideTable(), x, y, dx, dy, (r() - .5), 0, [.5, .5]);
      else if (v < .55 && !sink) { sink = true; wallPlace(lv, sinkModel(), x, y, dx, dy, 0, 0, [.6, .5]); }
      else if (v < .65 && !tv) { tv = true; wallPlace(lv, wallTV(), x, y, dx, dy, 0, 2.25); }
      else if (v < .75) wallPlace(lv, r() < .6 ? funnyArt(Math.floor(r() * 99)) : framed(paintingTex(), .7, .5, 0x8a6a4a), x, y, dx, dy, 0, 1.6);
      else if (v < .85) { const c = visitorChair(); wallPlace(lv, c, x, y, dx, dy, .6, 0); c.rotation.y += (r() - .5) * .6; }
      else if (v < .92) wallPlace(lv, ivPole(), x, y, dx, dy, -.8, 0);
      else wallPlace(lv, sanitizer(), x, y, dx, dy, 0, 1.3);
    } else if (kind === "office") {
      if (v < .25) wallPlace(lv, binderShelf(1.4, 2), x, y, dx, dy, 0, 0, [1.4, .45]);
      else if (v < .45) wallPlace(lv, workstation([pick([kisTex(), mailTex(), rosterTex(), solitaireTex()])]), x, y, dx, dy, 0, 0, [1.6, .75]);
      else if (v < .55) wallPlace(lv, filingCabinet(), x, y, dx, dy, .6, 0, [.5, .6]);
      else if (v < .63) wallPlace(lv, corkBoard(), x, y, dx, dy, 0, 1.6);
      else if (v < .7) wallPlace(lv, funnyArt(Math.floor(r() * 99)), x, y, dx, dy, 0, 1.65);
      else if (v < .8) { if (lv.r2() < .45) { const o = wallPlace(lv, livePlant(), x, y, dx, dy, -.8, 0); o.position.x -= dx * .28; o.position.z -= dy * .28; } }
      else if (v < .9) wallPlace(lv, chairRow(3, 0x8a6a4a), x, y, dx, dy, 0, 0, [1.5, .45]);
    } else if (kind === "radio") {
      if (v < .35) { const ws = workstation([xrayTex(), xrayTex()]); wallPlace(lv, ws, x, y, dx, dy, 0, 0, [1.6, .75]); }
      else if (v < .55) wallPlace(lv, leadApron(), x, y, dx, dy, 0, 1.75);
      else if (v < .7) wallPlace(lv, filingCabinet(), x, y, dx, dy, 0, 0, [.5, .6]);
      else if (v < .8) { const lb = new THREE.Mesh(GEO.plane, glowMat(0xdfe8f0)); lb.material = new THREE.MeshBasicMaterial({ map: xrayTex() }); lv.perMat.push(lb.material); lb.scale.set(.7, .88, 1); wallPlace(lv, lb, x, y, dx, dy, 0, 1.6); }
    } else if (kind === "cellar") {
      if (v < .35) wallPlace(lv, boxMesh(S * .8, 2.2, .45, 0xffffff, shelfTex()), x, y, dx, dy, 0, 1.1, [S * .8, .45]).position.add(new THREE.Vector3(-dx * .22, 0, -dy * .22));
      else if (v < .55) wallPlace(lv, boxStack(2 + Math.floor(r() * 3)), x, y, dx, dy, (r() - .5), 0, [.7, .6]);
      else if (v < .7) wallPlace(lv, filingCabinet(), x, y, dx, dy, 0, 0, [.5, .6]);
      else if (v < .8) wallPlace(lv, plate(graffitiTex(pick(GRAFFITI)), 2.2, .55, true), x, y, dx, dy, 0, 1.5).position.add(new THREE.Vector3(-dx * .01, 0, -dy * .01));
    } else if (kind === "derma") {
      if (v < .25) { const al = r() - .5; if (lv.r2() < .6) { const o = wallPlace(lv, livePlant(true), x, y, dx, dy, al, 0); o.position.x -= dx * .32; o.position.z -= dy * .32; } }
      else if (v < .45) wallPlace(lv, towelRack(), x, y, dx, dy, 0, 1.4);
      else if (v < .6) { const sb = sideboard(1.2); sb.add(at(candles(), 0, .9, 0)); wallPlace(lv, sb, x, y, dx, dy, 0, 0, [1.2, .6]); }
      else if (v < .75) wallPlace(lv, framed(paintingTex(), .9, .65, 0xc9a77a), x, y, dx, dy, 0, 1.6);
      else if (v < .85) wallPlace(lv, chairRow(2, 0xf6c1d4), x, y, dx, dy, 0, 0, [1, .45]);
    }
  }
}
function decorateSafeRoom(lv, reg, theme, r) {
  // pick a wall face away from the door for the sofa
  const faces = wallFaces(reg.tiles).filter(([x, y, dx, dy]) => !solidMove(grid[y][x]) && !DIRS.some(([a, b]) => cell(x + a, y + b) === "d"));
  const f = faces.length ? faces[Math.floor(r() * faces.length)] : wallFaces(reg.tiles)[0]; if (!f) return;
  const [x, y, dx, dy] = f;
  const sofa = new THREE.Group();
  sofa.add(at(boxMesh(1.9, .42, .8, 0x6a4a7a), 0, .25, .42)); sofa.add(at(boxMesh(1.9, .5, .22, 0x5a3a6a), 0, .6, .12)); sofa.add(at(boxMesh(.2, .35, .8, 0x5a3a6a), -.95, .45, .42)); sofa.add(at(boxMesh(.2, .35, .8, 0x5a3a6a), .95, .45, .42));
  sofa.add(at(boxMesh(.5, .12, .4, 0xf2d38a), -.4, .52, .45));
  wallPlace(lv, sofa, x, y, dx, dy, 0, 0, [2, .85]);
  const tbl = grp(at(boxMesh(.8, .05, .5, 0x8a6a4a), 0, .42, 0), at(boxMesh(.7, .4, .4, 0x6a4a3a), 0, .2, 0)); tbl.add(at(mugModel("CHILL", true), .15, .45, 0)); tbl.add(at(paperStack(3), -.2, .45, 0));
  freePlace(lv, tbl, (x + .5) * S - dx * .4, (y + .5) * S - dy * .4, 0, .7);
  lv.group.add(at(mesh(GEO.ball, basic(0xffd890), .18), (x + .5) * S, WALL_H - .35, (y + .5) * S));
  for (const [fx, fy, fdx, fdy] of wallFaces(reg.tiles)) if (!(fx === x && fy === y && fdx === dx && fdy === dy) && r() < .45) { const pl0 = r() < .5, pl = pl0 && lv.r2() < .56; const o = wallPlace(lv, pl ? livePlant() : framed(paintingTex(), .7, .5, 0x8a6a4a), fx, fy, fdx, fdy, (r() - .5) * 1.2, pl ? 0 : (pl0 ? lv.r2() : r()) < .5 ? 1.45 : 1.6); if (pl) { o.position.x -= fdx * .28; o.position.z -= fdy * .28; } } // plants on the floor, pictures on the wall
  lv.props.push({ kind: "sofa", x: x + .5 - dx * .15, y: y + .5 - dy * .15, room: reg });
}

// ---------- the doctors' room (level 0) ----------
function decorateDoctorsRoom(lv, reg) {
  const X = t => t * S, P = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; lv.group.add(o); return o; };
  // desk 1: KIS + mail, the computer you can use
  const d1 = workstation([kisTex(), mailTex()]); wallPlaceSafe(lv, d1, 1, 3, -1, 0, 0, 0, [1.7, .78]);
  d1.add(at(phoneModel(), .62, .78, .48)); d1.add(at(mugModel("WORLD'S|OKAYEST DOC"), -.66, .78, .52)); d1.add(at(paperStack(9), -.5, .78, .25)); d1.add(at(deskLamp(), .68, .78, .12)); d1.add(at(penCup(), .45, .78, .14));
  [["Feierabend|17:00|(haha)", "#fff59a", -.58], ["PW:|Sommer2019!", "#ff9fd0", .02], ["Dr. Kurz|→ 40 €", "#9fe0ff", .58]].forEach(([t, c, x]) => d1.add(at(plate(stickyTex(t, c), .1, .1), x, 1.3, .26)));
  lv.props.push({ kind: "pc", x: 1.35, y: 3.5 });
  // desk 2: solitaire + roster, the landline
  const d2 = workstation([solitaireTex(), rosterTex()]); wallPlaceSafe(lv, d2, 4, 3, 1, 0, 0, 0, [1.7, .78]);
  d2.add(at(phoneModel(), -.62, .78, .48)); d2.add(at(mugModel("BESTER ARZT|2009", true, true), .66, .78, .5)); d2.add(at(paperStack(14), .5, .78, .24)); d2.add(at(deskLamp(false), -.68, .78, .12));
  const printer = grp(at(boxMesh(.45, .22, .36, 0xe8e8e4), 0, .11, 0), at(boxMesh(.3, .01, .2, 0xffffff), 0, .23, .1)); printer.add(at(plate(stickyTex("PAPIER-|STAU|seit Mo", "#fff59a"), .12, .12), 0, .13, .185)); d2.add(at(printer, .3, .78, .5));
  lv.props.push({ kind: "phone", x: 4.65, y: 3.5 });
  // chairs: one broken, one fine, one knocked over
  P(officeChair(true), X(1.62), 0, X(3.45), -Math.PI / 2); addCollider(lv, X(1.45), X(3.3), X(1.8), X(3.6));
  P(officeChair(false, 0x3f4a6a), X(4.4), 0, X(3.55), Math.PI / 2);
  const tipped = officeChair(false, 0x5a3a3a); tipped.rotation.z = Math.PI / 2 - .1; tipped.position.set(X(3.1), .3, X(2.25)); lv.group.add(tipped);
  // on-call bed against the north wall
  const bed = onCallBed(); wallPlaceSafe(lv, bed, 2, 1, 0, -1, 0, 0, [1.22, 2.28]);
  lv.props.push({ kind: "sofa", x: 2.5, y: 1.95, room: reg, bed: true });
  wallPlaceSafe(lv, corkBoard(), 1, 1, 0, -1, 0, 1.75);
  wallPlaceSafe(lv, binderShelf(1.6, 2.1), 3, 1, 0, -1, 0, 0, [1.6, .45]);
  wallPlaceSafe(lv, whiteboard(escapeBoardTex(), 2.3, 1.3), 4, 1, 0, -1, 0, 1.65);
  wallPlaceSafe(lv, plate(textTex(["FLUCHT-ZENTRALE"], "#c0322a", "#fff", 512, 90, 50), 1.4, .25), 4, 1, 0, -1, 0, 2.55).position.y = 2.55;
  lv.props.push({ kind: "v", x: 4.5, y: 1.55 });
  // kitchenette on the west wall
  const sb = sideboard(1.7); sb.add(at(coffeeMachine(), -.45, .9, 0)); sb.add(at(microwave(), .4, .9, 0)); sb.add(at(mugModel("NUR|KURZ", false), .02, .9, .35));
  wallPlaceSafe(lv, sb, 1, 2, -1, 0, 0, 0, [1.75, .6]);
  lv.props.push({ kind: "brew", x: 1.3, y: 2.35 });
  wallPlaceSafe(lv, framed(posterTex({ bg: "#c0322a", t: "FEIERABEND", b: ["ist ein Gerücht.", "— Ihre Verwaltung"], i: "🕔" }), .6, .82, 0x2a2a2a), 1, 2, -1, 0, 0, 1.95);
  // east wall: window, coat rack
  const win = curtainWindow(lv.windowMat); wallPlaceSafe(lv, win, 4, 2, 1, 0, 0, 1.75); lv.windows.push(win);
  P(coatRack(), X(4.82), 0, X(1.4)); addCollider(lv, X(4.7), X(1.25), X(5), X(1.55));
  // south wall: calendar, bin, plant, clock above the door
  wallPlaceSafe(lv, plate(calendarTex(), .5, .62), 1, 3, 0, 1, .3, 1.6);
  wallPlaceSafe(lv, trashBin(true), 2, 3, 0, 1, -.7, 0, [.55, .55]);
  const plant = deadPlant(); wallPlaceSafe(lv, plant, 2, 3, 0, 1, .55, 0, [.5, .5]);
  plant.add(at(plate(stickyTex("hat|gekündigt", "#ffffff"), .14, .14), 0, .22, .23));
  const c = dyn(new THREE.Group()); const face = mesh(GEO.disc, lambert(0xffffff, clockTex()), .3, 1, .3); face.rotation.x = Math.PI / 2; c.add(face);
  const hp = new THREE.Group(), mp = new THREE.Group(); hp.add(at(mesh(GEO.box, basic(0x111111), .02, .12, .01), 0, .06, 0)); mp.add(at(mesh(GEO.box, basic(0x111111), .014, .19, .01), 0, .095, 0)); hp.position.z = mp.position.z = .03; c.add(hp, mp);
  wallPlaceSafe(lv, c, 3, 3, 0, 1, 0, 2.72); lv.clocks.push({ h: hp, m: mp });
  // more life: fridge with a threat, art, family photo, fan, pizza tower
  const fridge = grp(at(boxMesh(.6, .85, .6, 0xf2f2ee), 0, .43, .3), at(boxMesh(.04, .3, .03, 0x9aa3a0), .24, .55, .61));
  fridge.add(at(plate(stickyTex("MEIN|JOGHURT!|Finger weg", "#ff9fd0"), .16, .16), -.05, .62, .605));
  wallPlaceSafe(lv, fridge, 4, 3, 0, 1, -.95, 0, [.62, .62]);
  wallPlaceSafe(lv, funnyArt(0), 4, 1, 1, 0, .2, 1.7);
  wallPlaceSafe(lv, plate(textTex(["WICHTIGE NUMMERN", "Chef: nie anrufen", "IT: hat Urlaub", "Mama: 0171-…"], "#fffbe6", "#1d2622", 256, 200, 22), .45, .36), 1, 2, -1, 0, -1.05, 1.6);
  d1.add(at(grp(at(boxMesh(.16, .2, .02, 0x3a2a1a), 0, .1, 0), at(plate(paintingTex(), .13, .16), 0, .1, .012)), -.3, .78, .1));
  d1.children[d1.children.length - 1].rotation.x = -.2;
  const fan = grp(at(mesh(GEO.cyl, lambert(0xe8e8e4), .07, .02, .07), 0, .01, 0), at(mesh(GEO.cyl, lambert(0xe8e8e4), .012, .25, .012), 0, .14, 0), at(mesh(GEO.torus, lambert(0xd8d8d4), .12, .12, .2), 0, .32, .02));
  d2.add(at(fan, .05, .78, .15));
  for (let i = 0; i < 4; i++) { const pz = new THREE.Mesh(GEO.box, [lambert(0xd8c29a), lambert(0xd8c29a), lambert(0xffffff, pizzaTex()), lambert(0xd8c29a), lambert(0xd8c29a), lambert(0xd8c29a)]); pz.scale.set(.42, .05, .42); pz.position.set(X(1.18), .03 + i * .05, X(1.15)); pz.rotation.y = i * .25; lv.group.add(pz); }
  // floor clutter
  for (const [px, pz, rot] of [[2.1, 3.1, .4], [2.6, 2.8, 1.2], [3.6, 3.2, 2.2], [2.9, 1.9, .2]]) { const p = mesh(GEO.plane, lambert(0xffffff, paperTex()), .3, .42, 1); p.rotation.set(-Math.PI / 2, 0, rot); p.position.set(X(px), .012, X(pz)); lv.group.add(p); }
  const st = stethoscopeFlat(); st.position.set(X(3.7), .015, X(2.6)); lv.group.add(st);
  lv.group.add(at(mesh(GEO.ball, lambert(0xfbfaf4), .07), X(2.4), .07, X(3.3)));
  roughUpDoctorsRoom(lv, reg);
}
/* the doctors' room is the oldest room in the house: darker (only one lamp still works), stained, cracked, cluttered */
function roughUpDoctorsRoom(lv, reg) {
  lv.dim = new Set(reg.tiles.map(([x, y]) => y * GW + x));
  const r = rng(77), X = t => t * S, inRoom = ([x, y]) => reg.tiles.some(([a, b]) => a === Math.floor(x) && b === Math.floor(y));
  // only one ceiling light still works in here
  const mine = (lv.lampSpots || []).filter(inRoom); lv.lampSpots = (lv.lampSpots || []).filter(p => !inRoom(p)).concat(mine.slice(0, 1));
  for (const [x, y] of mine.slice(1)) { lv.group.add(at(boxMesh(1.42, .052, .72, 0x3a3d3a), x * S, WALL_H - .03, y * S)); }
  // floor: stains everywhere, a coffee spill, cracks, a muddy footprint trail
  for (const [x, y] of reg.tiles) {
    const d = decal(SHABBY_TEX.tiles(), S * (.8 + r() * .3), S * (.8 + r() * .3)); d.rotation.x = -Math.PI / 2; d.rotation.z = r() * 6; d.position.set((x + .5) * S, .013, (y + .5) * S); lv.group.add(d);
    if (r() < .5) { const c = decal(SHABBY_TEX.crack(), 1.2, 1.2); c.rotation.x = -Math.PI / 2; c.rotation.z = r() * 6; c.position.set((x + .2 + r() * .6) * S, .016, (y + .2 + r() * .6) * S); lv.group.add(c); }
  }
  const spill = decal(canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, "rgba(60,35,15,.75)"); gr.addColorStop(.8, "rgba(70,40,18,.5)"); gr.addColorStop(1, "rgba(70,40,18,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(64, 64, 60, 40, .5, 0, 7); g.fill(); }, "coffeeSpill"), .9, .7);
  spill.rotation.x = -Math.PI / 2; spill.position.set(X(1.6), .017, X(2.8)); lv.group.add(spill);
  // walls: damp, mould behind the bed, grime, peeling paint, a hole someone punched, scribbles
  const W = [[1, 1, 0, -1, -.9, WALL_H - .6, "damp"], [2, 1, 0, -1, .9, .5, "mold"], [3, 3, 0, 1, .4, WALL_H - .8, "grime"], [1, 3, -1, 0, .5, 1.7, "peel"], [4, 2, 1, 0, -.9, .7, "mold"], [3, 1, 0, -1, -.9, WALL_H - .7, "grime"], [4, 3, 1, 0, .6, 1.9, "peel"]];
  for (const [x, y, dx, dy, along, h, k] of W) wallPlaceSafe(lv, decal(SHABBY_TEX[k](), k === "mold" ? 1.6 : 1, k === "grime" ? 1.6 : 1.2), x, y, dx, dy, along, h).position.add(new THREE.Vector3(-dx * .013, 0, -dy * .013));
  const hole = decal(canvasTex(128, 128, g => { g.fillStyle = "rgba(25,22,20,.95)"; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, rr = 22 + (i % 3) * 9; g.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } g.fill(); g.strokeStyle = "rgba(30,30,30,.6)"; g.lineWidth = 2; for (let i = 0; i < 7; i++) { const a = i * .9; g.beginPath(); g.moveTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30); g.lineTo(64 + Math.cos(a) * 62, 64 + Math.sin(a) * 58); g.stroke(); } }, "wallHole"), .45, .45);
  wallPlaceSafe(lv, hole, 3, 3, 0, 1, -.6, 1.1).position.add(new THREE.Vector3(0, 0, -.013));
  wallPlaceSafe(lv, decal(scribbleTex("Hier hat Dr. Kurz 2017 geschlafen.\nEr ist nie aufgewacht."), .95, .36), 2, 1, 0, -1, -.95, 1.45).position.add(new THREE.Vector3(0, 0, .013));
  wallPlaceSafe(lv, decal(scribbleTex("Tage bis Feierabend: ∞"), .8, .3), 4, 3, 1, 0, -.3, 1.25).position.add(new THREE.Vector3(-.013, 0, 0));
  // ceiling: a missing panel with a dangling one and a cable
  lv.group.add(at(boxMesh(.62, .02, .62, 0x0b0c0c), X(3.6), WALL_H - .012, X(2.3)));
  const pnl = boxMesh(.6, .02, .6, 0xc8c8bc); pnl.position.set(X(3.6) + .3, WALL_H - .4, X(2.3)); pnl.rotation.z = 1.0; lv.group.add(pnl);
  lv.group.add(at(new THREE.Mesh(GEO.cable, lambert(0x2a2a2a)), X(3.5), WALL_H - .6, X(2.35)));
  // clutter: cans, more paper, an overturned bin, a box of old files, a broken chair leg, takeaway boxes
  for (let i = 0; i < 9; i++) { const c = mesh(GEO.cyl, lambert(pick([0x2fb3a0, 0xc0322a, 0x1d2622, 0xd8c040])), .033, .12, .033); c.rotation.set(Math.PI / 2, 0, r() * 6); c.position.set(X(1.3 + r() * 3.4), .035, X(1.6 + r() * 1.6)); lv.group.add(c); }
  for (let i = 0; i < 10; i++) { const p = mesh(GEO.plane, lambert(0xffffff, paperTex()), .3, .42, 1); p.rotation.set(-Math.PI / 2, 0, r() * 6); p.position.set(X(1.2 + r() * 3.6), .011 + i * .0004, X(1.7 + r() * 1.6)); lv.group.add(p); }
  const box = grp(at(boxMesh(.5, .32, .38, 0x9a7a52), 0, .16, 0), at(boxMesh(.44, .02, .3, 0xfbfaf4), 0, .33, 0)); box.add(at(plate(textTex(["AKTEN 2011", "NICHT WEGWERFEN"], "#d8c29a", "#3a2a1a", 256, 110, 28), .4, .17), 0, .17, .195)); box.position.set(X(3.9), 0, X(2.75)); box.rotation.y = .4; lv.group.add(box);
  const bin = mesh(GEO.cyl, lambert(0x4a4f4c), .17, .4, .17); bin.rotation.z = Math.PI / 2; bin.position.set(X(2.7), .17, X(3.35)); lv.group.add(bin);
  for (let i = 0; i < 3; i++) { const t = boxMesh(.22, .07, .22, 0xf2efe6); t.position.set(X(4.3) + i * .05, .04 + i * .07, X(2.1) + i * .03); t.rotation.y = i * .5; lv.group.add(t); }
  const leg = mesh(GEO.cyl, lambert(0x2a2a2a), .02, .45, .02); leg.rotation.set(Math.PI / 2, 0, .7); leg.position.set(X(2.2), .02, X(2.4)); lv.group.add(leg);
}

// ---------- career routes: props on the way and the ride home ----------
let RING_LIGHT_GEO = null;
function routeModel(obj) {
  const g = new THREE.Group();
  if (obj === "fax") {
    g.add(at(boxMesh(.8, .05, .5, 0x8a6a4a), 0, .78, .3)); for (const [x, z] of [[-.35, .1], [.35, .1], [-.35, .5], [.35, .5]]) g.add(at(boxMesh(.04, .78, .04, 0x5a4a3a), x, .39, z));
    g.add(at(boxMesh(.42, .14, .34, 0xd8d4c8), 0, .88, .3)); g.add(at(boxMesh(.3, .01, .2, 0xffffff), 0, .96, .22)); g.add(at(phoneModel(), .25, .8, .38));
    g.add(at(plate(textTex(["FAX", "Befunde bitte faxen", "(Bj. 1994)"], "#f6f6ef", "#1d2622", 256, 140, 30), .5, .27), 0, 1.45, .02));
  } else if (obj === "board" || obj === "ticketboard") {
    const lines = obj === "board" ? ["WARTEZEIT", "14 Std. 20 Min."] : ["AUFGERUFEN: 12", "IHRE NR.: 999"];
    const d = monitorMesh(textTex(lines, "#0b0c0c", "#ff3a2a", 512, 200, 60)); d.scale.set(1.5, .55, .08); d.position.set(0, 2.25, .06); g.add(d);
  } else if (obj === "stamp") {
    g.add(at(boxMesh(.7, .05, .45, 0x6a6f6a), 0, .8, .25)); g.add(at(boxMesh(.6, .76, .4, 0x8a948f), 0, .39, .25));
    g.add(at(mesh(GEO.cyl, lambert(0x2a2a2a), .05, .07, .05), -.1, .86, .25)); g.add(at(mesh(GEO.ball, lambert(0xc0322a), .045), -.1, .95, .25)); g.add(at(boxMesh(.18, .02, .12, 0x2d3f8f), .15, .83, .25));
    g.add(at(plate(textTex(["STEMPEL", "nur mit Formular"], "#2d3f8f", "#fff", 256, 110, 30), .5, .21), 0, 1.4, .02));
  } else if (obj === "poster") {
    // the poster: a flexed arm, the name, the circumference. Below it, in a lit glass case on a pedestal: the plaster cast of the very arm.
    g.add(at(plate(bicepsPosterTex(), .86, 1.2), -.55, 1.55, .02));
    const ped = grp(at(boxMesh(.5, .9, .5, 0xf0efe8), 0, .45, 0), at(boxMesh(.56, .05, .56, 0xc8c2b4), 0, .92, 0), at(boxMesh(.56, .05, .56, 0xc8c2b4), 0, .025, 0));
    ped.add(at(plate(textTex(["BIZEPS DES MONATS", "Gipsabdruck · Dr. Kreuzer", "52 cm · bitte nicht berühren"], "#c9a227", "#1d2622", 256, 110, 20), .4, .17), 0, .66, .252));
    const plaster = lambert(0xf4f1ea), arm = new THREE.Group();
    arm.add(at(mesh(GEO.cyl, plaster, .055, .3, .055).rotateZ(Math.PI / 2), -.02, 0, 0)); // upper arm
    arm.add(at(mesh(GEO.ball, plaster, .1, .075, .07), -.03, .045, 0)); // the biceps, flexed
    arm.add(at(mesh(GEO.ball, plaster, .06, .06, .06), .13, 0, 0)); // elbow
    arm.add(at(mesh(GEO.cyl, plaster, .045, .26, .045), .15, .13, 0)); // forearm, up
    arm.add(at(mesh(GEO.ball, plaster, .055, .06, .05), .15, .28, 0)); // fist
    arm.add(at(mesh(GEO.ball, plaster, .065, .03, .065), -.17, 0, 0)); // the cut at the shoulder
    arm.scale.setScalar(1.45); arm.position.set(-.02, 1.07, 0); ped.add(arm);
    ped.add(at(boxMesh(.44, .06, .44, 0x1a1418), 0, .98, 0)); // black velvet under the cast
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ped.add(at(boxMesh(.025, .58, .025, 0x3a2a1a), sx * .255, 1.24, sz * .255)); // the frame of the case
    const glass = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0xcfe6ee, transparent: true, opacity: .2, roughness: .05, metalness: .3, depthWrite: false })); glass.scale.set(.52, .58, .52); glass.position.y = 1.24; ped.add(glass);
    ped.add(at(boxMesh(.54, .03, .54, 0x2a2a2a), 0, 1.54, 0));
    const spot = sprite(glowTex("rgba(255,240,190,1)"), .9, .9); spot.material = spot.material.clone(); spot.material.blending = THREE.AdditiveBlending; spot.material.depthWrite = false; spot.material.opacity = .45; spot.position.set(0, 1.25, 0); ped.add(spot);
    ped.position.set(.5, 0, .5); g.add(ped);
  } else if (["binder", "lanyard", "ringlight", "lunchbox", "helmet"].includes(obj)) {
    // a small shelf with the thing on it
    g.add(at(rmesh(.7, .04, .32, .015, 0x8a6a4a), 0, 1.0, .17)); for (const sx of [-1, 1]) g.add(at(boxMesh(.03, .2, .25, 0x5a4a3a), sx * .3, .9, .14));
    if (obj === "binder") { g.add(at(rmesh(.08, .32, .26, .01, 0xc0322a), -.1, 1.18, .17)); g.add(at(rmesh(.08, .32, .26, .01, 0x2d3f8f), .02, 1.18, .17)); }
    if (obj === "lanyard") { const t = new THREE.Mesh(GEO.torus, lambert(0x1f9d55)); t.scale.set(.18, .3, .4); t.position.set(0, 1.35, .05); g.add(t); g.add(at(boxMesh(.12, .16, .01, 0xffffff), 0, 1.08, .06)); }
    if (obj === "ringlight") { // a thin glowing ring on a small tripod, a phone clamped in the middle, the way influencers carry them
      const ringGeo = RING_LIGHT_GEO || (RING_LIGHT_GEO = new THREE.TorusGeometry(.17, .016, 10, 40));
      const ring = new THREE.Mesh(ringGeo, basic(0xfff3d6)); ring.position.set(0, 1.42, .17); g.add(ring);
      const back = new THREE.Mesh(ringGeo, lambert(0x1b1b1b)); back.scale.set(1.08, 1.08, 1.4); back.position.set(0, 1.42, .155); g.add(back);
      const gl = sprite(glowTex("rgba(255,236,190,1)"), .7, .7); gl.material = gl.material.clone(); gl.material.blending = THREE.AdditiveBlending; gl.material.depthWrite = false; gl.material.opacity = .5; gl.position.set(0, 1.42, .2); g.add(gl);
      g.add(at(mesh(GEO.cyl, lambert(0x1b1b1b), .012, .2, .012), 0, 1.14, .17)); g.add(at(rmesh(.07, .13, .012, .008, 0x111418), 0, 1.42, .172)); g.add(at(boxMesh(.05, .1, .002, 0x3a6ad8), 0, 1.42, .18));
      for (let i = 0; i < 3; i++) { const leg = mesh(GEO.cyl, lambert(0x1b1b1b), .008, .12, .008), a = i * 2.094; leg.position.set(Math.sin(a) * .04, 1.06, .17 + Math.cos(a) * .04); leg.rotation.set(Math.cos(a) * .5, 0, -Math.sin(a) * .5); g.add(leg); }
    }
    if (obj === "lunchbox") { g.add(at(rmesh(.3, .12, .2, .03, 0x6fcf97), 0, 1.08, .17)); g.add(at(plate(stickyTex("NICHT|ESSEN!!", "#fff59a"), .14, .14), 0, 1.1, .275)); }
    if (obj === "helmet") { const h = mesh(GEO.cap, lambert(0xe8a33a), .18, .14, .2); h.position.set(0, 1.03, .17); g.add(h); }
  } else if (obj === "suitcase") {
    const c = rmesh(.5, .7, .26, .05, 0x2d6fd8); c.position.set(0, .4, .2); g.add(c);
    g.add(at(boxMesh(.18, .04, .04, 0x222222), 0, .8, .2)); for (const sx of [-.16, .16]) g.add(at(mesh(GEO.wheel, lambert(0x1a1a1a), .07, .05, .07), sx, .04, .2));
    g.add(at(plate(stickyTex("KARIBIK|2023 (abgesagt)", "#f2c300"), .22, .16), .05, .5, .335));
  } else if (obj === "reel") {
    const d = monitorMesh(textTex(["HF 72  SpO2 98 %", "RR 118/76 · BOX 3", "~~~^~~~^~~~^~~"], "#061410", "#3cff8a", 512, 220, 44)); d.scale.set(.9, .45, .08); d.position.set(0, 1.85, .06); g.add(d);
    g.add(at(plate(textTex(["KEINE FOTOS", "Datenschutz! (gilt auch für Reels)"], "#c0322a", "#fff", 256, 110, 26), .55, .24), 0, 1.25, .02));
  } else if (obj === "meds") {
    g.add(at(boxMesh(.8, .7, .3, 0xf4f4f0), 0, 1.4, .15)); g.add(at(plate(textTex(["MEDIKAMENTE", "abgeschlossen (offen)"], "#1f9d55", "#fff", 256, 110, 28), .7, .3), 0, 1.4, .31));
  }
  const tag = sprite(labelTex(obj === "stamp" ? "🖃 STEMPEL" : obj === "meds" ? "💊 REISETABLETTEN" : obj === "poster" || obj === "fax" || obj === "board" || obj === "ticketboard" ? "📸 BEWEISFOTO" : "★ " + ({ binder: "STUDIENORDNER", lanyard: "LANYARD", ringlight: "RINGLICHT", lunchbox: "BROTDOSE", helmet: "FAHRRADHELM" }[obj] || "MITNEHMEN"), "#f2b33d", "#2a1c00"), 1.3, .24); tag.position.set(0, 2.8, .4); g.add(tag);
  return g;
}
function buildRouteProps(lv, idx) {
  if (!run || !run.route) return;
  for (const g of ROUTES[run.route].goals) {
    if (g.lvl !== idx || !g.spot || lv.props.some(p => p.goal === g.id)) continue;
    const [x, y] = g.spot, dir = DIRS.find(([dx, dy]) => cell(x + dx, y + dy) === "#"); if (!dir) continue;
    wallPlace(lv, routeModel(g.obj), x, y, dir[0], dir[1]);
    lv.props.push({ kind: g.kind, goal: g.id, grab: g.grab, x: x + .5 + dir[0] * .2, y: y + .5 + dir[1] * .2 });
  }
}
function vehicleModel(route) {
  const v = ROUTES[route] ? ROUTES[route].vehicle : "car", g = new THREE.Group();
  if (v === "car") g.add(makeCar(0x1f9d55, false, { plate: "KS-DR 1700" }));
  else if (v === "limo") { const c = makeCar(0x111111, true, { plate: "PH-ARMA 1" }); c.scale.set(1.05, 1, 1.45); g.add(c); const p = makePerson({ skin: SKIN[0], hair: 0xd9b26c, hairStyle: "long", shirt: 0x111111, pants: 0x111111, jacket: 0x111111, acc: "phone", glasses: "sun", mood: "smile" }); p.group.position.set(1.4, 0, .5); p.group.rotation.y = -.6; g.add(p.group); }
  else if (v === "cabrio") { const c = makeCar(0xff7ab8, true, { cabrio: true, plate: "GLATT 1" }); g.add(c); g.add(at(boxMesh(1.3, .06, .3, 0xffffff, textTex(["DR. GLATT"], "#ff7ab8", "#fff", 256, 60, 40)), 0, .85, -1.3)); }
  else if (v === "taxi") { g.add(makeCar(0xf2c300, true)); g.add(at(boxMesh(.5, .18, .2, 0xffffff, textTex(["TAXI"], "#111", "#f2c300", 128, 50, 36)), 0, 1.42, -.15)); }
  else if (v === "scooter") {
    g.add(at(boxMesh(.18, .06, .9, 0x111111), 0, .14, 0)); g.add(at(mesh(GEO.cyl, lambert(0x333333), .02, 1, .02), 0, .62, .42)); g.add(at(boxMesh(.5, .03, .03, 0x333333), 0, 1.1, .42));
    for (const z of [-.42, .45]) { const w = mesh(GEO.wheel, lambert(0x1a1a1a), .35, .2, .35); w.rotation.z = Math.PI / 2; w.position.set(0, .1, z); g.add(w); }
    g.add(at(plate(textTex(["DocFlix"], "#ff3fa4", "#fff", 256, 60, 40), .3, .07), .1, .2, 0));
  } else if (v === "bike") {
    for (const z of [-.5, .5]) { const w = mesh(GEO.torus, lambert(0x1a1a1a), .3, .3, .2); w.rotation.y = Math.PI / 2; w.position.set(0, .32, z); g.add(w); }
    const f1 = mesh(GEO.cyl, lambert(0x2d3f8f), .02, 1, .02); f1.rotation.x = Math.PI / 2; f1.position.set(0, .55, 0); g.add(f1);
    g.add(at(mesh(GEO.cyl, lambert(0x2d3f8f), .02, .5, .02), 0, .6, -.2)); g.add(at(boxMesh(.12, .04, .22, 0x111111), 0, .88, -.2)); g.add(at(boxMesh(.45, .03, .03, 0x333333), 0, .98, .45));
    g.add(at(boxMesh(.3, .22, .25, 0x8a6a4a), 0, .85, .62)); g.add(at(plate(textTex(["AMT"], "#2d3f8f", "#fff", 128, 60, 40), .2, .1), 0, .85, .75));
  } else if (v === "stretch") {
    const c = makeCar(0xf2f2f2, true, { plate: "CONSULT 1" }); c.scale.set(1.05, 1, 1.8); g.add(c);
    const p = makePerson({ skin: SKIN[4], hair: 0x9a6b3f, hairStyle: "spiky", shirt: 0xffffff, pants: 0x2a3550, jacket: 0x2a3550, acc: "laptop", glasses: "sunTop", mood: "smile" }); p.group.position.set(1.4, 0, .5); p.group.rotation.y = -.6; g.add(p.group);
  } else if (v === "van") {
    const b = new THREE.Mesh(GEO.box, [lambert(0xffffff, textTex(["GLOWUP TALENTS ✨"], "#c13584", "#fff", 512, 100, 40)), lambert(0xffffff, textTex(["GLOWUP TALENTS ✨"], "#c13584", "#fff", 512, 100, 40)), phong(0xff7ab8), phong(0xff7ab8), phong(0xff7ab8), phong(0xff7ab8)]);
    b.scale.set(2, 2, 4.6); b.position.y = 1.35; g.add(b);
    const ring = new THREE.Mesh(GEO.torus, basic(0xfff6e0)); ring.scale.set(.6, .6, .6); ring.rotation.x = Math.PI / 2; ring.position.set(0, 2.5, .8); g.add(ring);
    for (const [x, z] of [[-.95, -1.5], [.95, -1.5], [-.95, 1.5], [.95, 1.5]]) { const w = mesh(GEO.wheel, lambert(0x1a1a1a), 1.1, .9, 1.1); w.rotation.z = Math.PI / 2; w.position.set(x, .35, z); g.add(w); }
  } else if (v === "bus") {
    const b = new THREE.Mesh(GEO.box, [lambert(0xffffff, textTex(["HAFEN-SHUTTLE · MS SORGENFREI"], "#1f7a8c", "#fff", 512, 100, 34)), lambert(0xffffff, textTex(["HAFEN-SHUTTLE · MS SORGENFREI"], "#1f7a8c", "#fff", 512, 100, 34)), phong(0x1f7a8c), phong(0x1f7a8c), phong(0x1f7a8c), phong(0x1f7a8c)]);
    b.scale.set(2.2, 2.3, 5.4); b.position.y = 1.45; g.add(b);
    for (const [x, z] of [[-1, -1.8], [1, -1.8], [-1, 1.8], [1, 1.8]]) { const w = mesh(GEO.wheel, lambert(0x1a1a1a), 1.2, 1, 1.2); w.rotation.z = Math.PI / 2; w.position.set(x, .35, z); g.add(w); }
  }
  return g;
}

// ---------- wear and tear: a few run-down stretches per ward (not everywhere) ----------
const SHABBY_TEX = {
  peel: () => canvasTex(128, 128, (g, w, h) => { const r = rng(31); g.fillStyle = "rgba(170,165,150,.9)"; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 7, rr = 34 + r() * 26; g.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } g.fill(); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 3; g.stroke(); g.fillStyle = "rgba(120,110,95,.5)"; for (let i = 0; i < 40; i++) g.fillRect(30 + r() * 68, 30 + r() * 68, 2, 2); }, "shabby:peel"),
  damp: () => canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 4; i++) { const gr = g.createRadialGradient(64, 40 + i * 10, 4, 64, 50 + i * 8, 50 - i * 6); gr.addColorStop(0, "rgba(140,110,60,.0)"); gr.addColorStop(.75, "rgba(140,110,60,.22)"); gr.addColorStop(.85, "rgba(110,80,40,.35)"); gr.addColorStop(1, "rgba(110,80,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); } g.fillStyle = "rgba(110,80,40,.25)"; g.fillRect(60, 60, 5, 68); }, "shabby:damp"),
  crack: () => canvasTex(128, 128, (g, w, h) => { const r = rng(7); g.strokeStyle = "rgba(30,30,30,.7)"; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); let x = 64, y = 64; g.moveTo(x, y); for (let i = 0; i < 9; i++) { x += (r() - .5) * 30; y += (r() - .5) * 30; g.lineTo(x, y); } g.stroke(); } }, "shabby:crack"),
  tape: () => canvasTex(128, 64, (g, w, h) => { g.fillStyle = "rgba(170,172,170,.95)"; g.save(); g.translate(64, 32); g.rotate(.25); g.fillRect(-60, -9, 120, 18); g.rotate(-.5); g.fillRect(-60, -9, 120, 18); g.restore(); g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(0, 30, w, 2); }, "shabby:tape"),
  mold: () => canvasTex(256, 256, (g, w, h) => {
    // organic damp patch: soft-edged blobs (no rectangle), darker towards the floor, fuzzy mould colonies on top
    const r = rng(17);
    for (let i = 0; i < 26; i++) { const x = w * (.15 + r() * .7), y = h * (.45 + r() * .55), rad = 18 + r() * 46, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(${70 + r() * 20},${80 + r() * 20},${55 + r() * 10},.22)`); gr.addColorStop(1, "rgba(70,80,55,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    for (let i = 0; i < 900; i++) { const a = r() * Math.PI * 2, rr = Math.pow(r(), .7), x = w / 2 + Math.cos(a) * rr * w * .42, y = h * .78 + Math.sin(a) * rr * h * .3; if (y > h) continue;
      const k = 1 - rr; g.fillStyle = r() < .55 ? `rgba(38,56,30,${.12 + k * .45})` : r() < .5 ? `rgba(20,24,20,${.1 + k * .45})` : `rgba(90,96,70,${.1 + k * .3})`;
      g.beginPath(); g.arc(x, y, .6 + r() * 2.2 * k, 0, 7); g.fill(); }
    const gr = g.createRadialGradient(w / 2, h, 4, w / 2, h, w * .45); gr.addColorStop(0, "rgba(30,36,26,.4)"); gr.addColorStop(1, "rgba(30,36,26,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, "shabby:mold2"),
  grime: () => canvasTex(128, 256, (g, w, h) => { const r = rng(23); for (let i = 0; i < 14; i++) { const x = r() * w, len = h * (.3 + r() * .7), gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, "rgba(80,60,35,.45)"); gr.addColorStop(1, "rgba(80,60,35,0)"); g.fillStyle = gr; g.fillRect(x, 0, 2 + r() * 6, len); } }, "shabby:grime"),
  // worn floor: soft stains, shoe scuffs, fine grit; the edges fade out so it blends into the tiles (it used to be five hard squares)
  tiles: () => canvasTex(256, 256, (g, w, h) => { const r = rng(9);
    for (let i = 0; i < 8; i++) { const x = w * (.18 + r() * .64), y = h * (.18 + r() * .64), rad = 18 + r() * 48, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(${70 + r() * 30},${62 + r() * 25},${48 + r() * 15},${.16 + r() * .14})`); gr.addColorStop(.6, `rgba(70,62,48,${.05 + r() * .06})`); gr.addColorStop(1, "rgba(70,62,48,0)");
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad, rad * (.45 + r() * .5), r() * 3, 0, 7); g.fill(); }
    g.lineCap = "round";
    for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(30,30,30,${.05 + r() * .12})`; g.lineWidth = 1 + r() * 2.5; const x = r() * w, y = r() * h, a = r() * 6, l = 10 + r() * 40;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .5) * l * .5, y + Math.sin(a + .5) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(40,36,30,${r() * .25})`; g.beginPath(); g.arc(r() * w, r() * h, .4 + r() * 1.1, 0, 7); g.fill(); }
    g.globalCompositeOperation = "destination-in"; const fade = g.createRadialGradient(w / 2, h / 2, w * .22, w / 2, h / 2, w * .5);
    fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = fade; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";
  }, "shabby:tiles2"),
};
const SCRIBBLES = ["Tage bis zur Rente: 4.311", "Dr. K. war hier (2014–?)", "IIII IIII IIII IIII II\nDienste ohne Pause", "„Nur kurz“ – seit 2019", "Hier stand mal ein Kaffeeautomat. RIP", "BITTE NICHT AN DIE WAND LEHNEN\n(sie fällt um)", "Wasserschaden gemeldet: 03/2017\nStatus: in Prüfung"];
const scribbleTex = t => canvasTex(256, 96, (g, w, h) => { g.fillStyle = "rgba(40,50,90,.75)"; g.font = `italic 600 20px "Comic Sans MS", "Marker Felt", ${SF}`; g.textAlign = "center"; t.split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * 24 + 7, w - 12)); }, "scrib:" + t);
const decalMats = new Map();
function decal(tex, w, h) {
  if (!decalMats.has(tex.uuid)) decalMats.set(tex.uuid, new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2 }));
  const m = new THREE.Mesh(GEO.plane, decalMats.get(tex.uuid)); m.scale.set(w, h, 1); return m;
}
function decorateShabby(lv, theme, r) {
  const zones = { ward: 3, ortho: 2, er: 3, gastro: 4, radio: 2, cellar: 4 }[theme] || 0; if (!zones) return;
  const cands = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (grid[y][x] === "." && lv.zone[y * GW + x] === 1 && Math.abs(x - lv.start[0]) + Math.abs(y - lv.start[1]) > 4) cands.push([x, y]);
  const used = new Set();
  for (let z = 0; z < zones && cands.length; z++) {
    const [sx, sy] = cands[Math.floor(r() * cands.length)]; (lv.shabby || (lv.shabby = [])).push([sx, sy]);
    for (let y = sy - 2; y <= sy + 2; y++) for (let x = sx - 2; x <= sx + 2; x++) {
      if (cell(x, y) !== "." || zoneAt(lv, x, y) !== 1 || used.has(x + "," + y)) continue; used.add(x + "," + y);
      for (const [dx, dy] of DIRS) if (cell(x + dx, y + dy) === "#" && r() < .55) {
        const v = r(), along = (r() - .5) * 1.6;
        if (v < .35) wallPlaceSafe(lv, decal(SHABBY_TEX.peel(), .5 + r() * .5, .5 + r() * .5), x, y, dx, dy, along, .4 + r() * 1.8).position.add(new THREE.Vector3(-dx * .012, 0, -dy * .012));
        else if (v < .65) wallPlaceSafe(lv, decal(SHABBY_TEX.damp(), 1 + r() * .6, 1.1), x, y, dx, dy, along, WALL_H - .6).position.add(new THREE.Vector3(-dx * .012, 0, -dy * .012));
        else if (v < .78) wallPlaceSafe(lv, decal(scribbleTex(SCRIBBLES[Math.floor(r() * SCRIBBLES.length)]), .9, .34), x, y, dx, dy, along, 1.15 + r() * .5).position.add(new THREE.Vector3(-dx * .012, 0, -dy * .012));
        else if (v < .84) wallPlaceSafe(lv, decal(SHABBY_TEX.mold(), 1.3 + r() * .7, 1.3), x, y, dx, dy, along, .6).position.add(new THREE.Vector3(-dx * .013, 0, -dy * .013));
        else if (v < .9) wallPlaceSafe(lv, decal(SHABBY_TEX.grime(), .9, 1.6), x, y, dx, dy, along, WALL_H - .8).position.add(new THREE.Vector3(-dx * .013, 0, -dy * .013));
        else if (v < .95) { const c = new THREE.Mesh(GEO.cable, lambert(0x1a1a1a)); wallPlaceSafe(lv, c, x, y, dx, dy, along, WALL_H - .6).position.add(new THREE.Vector3(-dx * .06, 0, -dy * .06)); c.rotation.z = .15; }
      }
      const fv = r();
      if (fv < .3) { const d = decal(SHABBY_TEX.crack(), 1.4, 1.4); d.rotation.x = -Math.PI / 2; d.rotation.z = r() * 6; d.position.set((x + .2 + r() * .6) * S, .015, (y + .2 + r() * .6) * S); lv.group.add(d); }
      else if (fv < .45) { const d = decal(SHABBY_TEX.tape(), 1.0, .5); d.rotation.x = -Math.PI / 2; d.rotation.z = r() * 3; d.position.set((x + .3 + r() * .4) * S, .016, (y + .3 + r() * .4) * S); lv.group.add(d); }
      else if (fv < .6) { const d = decal(SHABBY_TEX.tiles(), S * .9, S * .9); d.rotation.x = -Math.PI / 2; d.position.set((x + .5) * S, .014, (y + .5) * S); lv.group.add(d); }
      // missing ceiling panel (only between lamps) with a dangling one next to it
      if ((x + y) % 2 && r() < .3) {
        lv.group.add(at(boxMesh(.62, .02, .62, 0x0b0c0c), (x + .5) * S + .3, WALL_H - .012, (y + .5) * S - .3));
        const pnl = boxMesh(.6, .02, .6, 0xd8d8cc); pnl.position.set((x + .5) * S + .55, WALL_H - .35, (y + .5) * S - .3); pnl.rotation.z = .9; lv.group.add(pnl);
        if (r() < .5) lv.group.add(at(new THREE.Mesh(GEO.cable, lambert(0x2a2a2a)), (x + .5) * S + .2, WALL_H - .6, (y + .5) * S - .2));
      }
    }
  }
}

// ---------- real windows in outer walls: a hole, glass with drops, two rain layers and the city 9 m away (true parallax) ----------
const rainTex = () => { const t = canvasTex(128, 256, (g, w, h) => { const r = rng(12); g.strokeStyle = "rgba(200,215,235,.55)"; g.lineWidth = 1.2; for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, l = 10 + r() * 22; g.globalAlpha = .3 + r() * .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * .12, y + l); g.stroke(); } }, "rain"); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const dropsTex = () => canvasTex(256, 192, (g, w, h) => { const r = rng(5); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, rad = 1 + r() * 3.5; g.fillStyle = "rgba(220,235,255,.35)"; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(x - rad * .4, y - rad * .5, 1, 1); if (r() < .15) { g.fillStyle = "rgba(220,235,255,.18)"; g.fillRect(x - .7, y, 1.4, 10 + r() * 30); } } }, "drops");
const skylineTex = day => canvasTex(1024, 512, (g, w, h) => {
  const r = rng(day ? 3 : 9), gr = g.createLinearGradient(0, 0, 0, h);
  if (day) { gr.addColorStop(0, "#5a6a8a"); gr.addColorStop(.45, "#c99a8a"); gr.addColorStop(.6, "#f0c08a"); gr.addColorStop(1, "#3a3a40"); }
  else { gr.addColorStop(0, "#070a14"); gr.addColorStop(.5, "#1a2238"); gr.addColorStop(.62, "#3a3048"); gr.addColorStop(1, "#08080c"); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (!day) for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(160,170,200,.08)"; g.beginPath(); g.ellipse(r() * w, 60 + r() * 120, 200, 30, 0, 0, 7); g.fill(); } // clouds
  for (let layer = 0; layer < 3; layer++) {
    let x = -20; const base = h * (.52 + layer * .1), col = day ? ["#7a7380", "#5a5560", "#3a363e"][layer] : ["#141826", "#0e111c", "#090b12"][layer];
    while (x < w) { const bw = 30 + r() * 70, bh = 40 + r() * (170 - layer * 40); g.fillStyle = col; g.fillRect(x, base - bh, bw, h); for (let wy = base - bh + 8; wy < h - 10; wy += 11) for (let wx = x + 5; wx < x + bw - 6; wx += 9) if (r() < (day ? .12 : .35 - layer * .08)) { g.fillStyle = r() < .2 ? "rgba(190,220,255,.8)" : "rgba(255,214,140,.85)"; g.fillRect(wx, wy, 4, 5); } x += bw + r() * 12; }
  }
  if (!day) { for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,200,120,.9)"; g.fillRect(r() * w, h * .86 + r() * 20, 2, 2); } g.fillStyle = "rgba(255,40,40,.9)"; g.fillRect(w * .7, h * .2, 3, 3); }
}, "skyline" + day);
/* a new bolt for every strike: a jagged main channel from the top with a few branches, white core, blue glow */
function redrawBolt(lv) {
  const c = lv.boltCv; if (!c) return; const g = c.getContext("2d"), W = c.width, H = c.height; g.clearRect(0, 0, W, H);
  const strike = (x, y, len, w, depth) => {
    g.beginPath(); g.moveTo(x, y); const pts = [[x, y]];
    for (let i = 0; i < len; i++) { x += (Math.random() - .5) * 38; y += 14 + Math.random() * 18; pts.push([x, y]); g.lineTo(x, y); if (y > H) break; }
    g.shadowColor = "rgba(150,180,255,1)"; g.shadowBlur = 24; g.strokeStyle = "rgba(200,215,255,.9)"; g.lineWidth = w * 2.6; g.stroke();
    g.shadowBlur = 0; g.strokeStyle = "#fff"; g.lineWidth = w; g.stroke();
    if (depth < 2) for (const [bx, by] of pts) if (Math.random() < .12) strike(bx, by, 3 + (Math.random() * 6 | 0), w * .55, depth + 1);
  };
  strike(W * (.3 + Math.random() * .4), 0, 40, 3.2, 0);
  if (lv.boltTex) lv.boltTex.needsUpdate = true;
}
function openWindow(lv, x, y, dx, dy, win, theme) {
  const wx = x + dx, wy = y + dy, key = wx + "," + wy;
  if (!isBorder(wx, wy) || !lv.wallIdx || !lv.wallIdx.has(key) || (lv.opened || (lv.opened = new Set())).has(key)) return;
  if (DIRS.some(([a, b]) => (wx + a !== x || wy + b !== y) && !solidMove(cell(wx + a, wy + b)))) return; // corner walls stay solid
  lv.opened.add(key);
  const m4 = new THREE.Matrix4().makeScale(0, 0, 0); lv.wallMesh.setMatrixAt(lv.wallIdx.get(key), m4); lv.wallMesh.instanceMatrix.needsUpdate = true;
  const g = new THREE.Group(), wallM = lv.wallMesh.material, D = .35, W = 1.56, y0 = 1.2, y1 = 2.3;
  const piece = (u0, u1, v0, v1) => {
    // remap UVs so the wall texture (light top, darker wainscot) lines up with the neighbouring walls
    const geo = new THREE.BoxGeometry(1, 1, 1), uv = geo.attributes.uv; lv.perGeo.push(geo);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (u0 + uv.getX(i) * (u1 - u0) + S / 2) / S, (v0 + uv.getY(i) * (v1 - v0)) / WALL_H);
    const p = new THREE.Mesh(geo, wallM); p.scale.set(u1 - u0, v1 - v0, D); p.position.set((u0 + u1) / 2, (v0 + v1) / 2, -D / 2); p.receiveShadow = true; g.add(p); };
  piece(-S / 2, -W / 2, 0, WALL_H); piece(W / 2, S / 2, 0, WALL_H); piece(-W / 2, W / 2, 0, y0); piece(-W / 2, W / 2, y1, WALL_H);
  // frame
  const fr = phong(0xe4e8e6, 50);
  for (const [px, py, sx, sy] of [[0, y1, W + .08, .06], [0, y0, W + .08, .06], [-W / 2, (y0 + y1) / 2, .06, y1 - y0], [W / 2, (y0 + y1) / 2, .06, y1 - y0]]) { const f = new THREE.Mesh(GEO.box, fr); f.scale.set(sx, sy, .1); f.position.set(px, py, -.2); g.add(f); }
  // glass with drops
  if (!lv.glassMat) { lv.glassMat = new THREE.MeshStandardMaterial({ map: dropsTex(), color: 0xbfd0e0, transparent: true, opacity: .55, roughness: .05, metalness: .2, depthWrite: false }); lv.perMat.push(lv.glassMat); }
  const gl = new THREE.Mesh(GEO.plane, lv.glassMat); gl.scale.set(W, y1 - y0, 1); gl.position.set(0, (y0 + y1) / 2, -.2); g.add(gl);
  // rain: two layers at different depth = parallax
  if (!lv.rainMat) { lv.rainTex = rainTex(); lv.rainMat = new THREE.MeshBasicMaterial({ map: lv.rainTex, transparent: true, depthWrite: false, opacity: .8, toneMapped: false }); lv.perMat.push(lv.rainMat); }
  for (const [z, s] of [[-1.3, 3.5], [-4.5, 9]]) { const rp = new THREE.Mesh(GEO.plane, lv.rainMat); rp.scale.set(s, s * 1.2, 1); rp.position.set(0, 1.75, z); g.add(rp); }
  // the city, 9 m outside
  if (!lv.outsideMat) { lv.outsideMat = new THREE.MeshBasicMaterial({ map: skylineTex(theme === "derma"), fog: false, toneMapped: false }); lv.perMat.push(lv.outsideMat); }
  const sky = new THREE.Mesh(GEO.plane, lv.outsideMat); sky.scale.set(30, 15, 1); sky.position.set(0, 1.5, -9); g.add(sky);
  // the lightning bolt: a jagged line in the sky, invisible until it strikes (see redrawBolt / applyEnv)
  if (!lv.boltMat) { const c = document.createElement("canvas"); c.width = 256; c.height = 512; lv.boltCv = c; lv.boltTex = new THREE.CanvasTexture(c); lv.boltMat = new THREE.MeshBasicMaterial({ map: lv.boltTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }); lv.perMat.push(lv.boltMat); redrawBolt(lv); }
  const bolt = new THREE.Mesh(GEO.plane, lv.boltMat); bolt.scale.set(5, 10, 1); bolt.position.set((Math.random() - .5) * 3, 3.2, -8.5); bolt.userData.dyn = true; g.add(bolt);
  if (win && win.children[0]) win.children[0].visible = false; // the old painted window
  g.position.set((x + .5) * S + dx * S / 2, 0, (y + .5) * S + dy * S / 2); g.rotation.y = Math.atan2(-dx, -dy);
  lv.group.add(g);
}
