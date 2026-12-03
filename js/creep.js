/* Hospital Escape 3D · night-shift creep: things that only happen when you are not looking.
   1. X-ray lightboxes with a hand on the film. Look away, look back: the hand has moved. Pressed flat against the glass. Pointing at you. Gone.
   2. Patients with red eyes who lean out from behind a corner for a second and pull back. Some just stand there, half hidden,
      and are gone the moment you look away. They never count as being found; they only want to be seen. */

const _v3 = new THREE.Vector3();
/* is a world point on screen, in front of the camera, and not behind a wall? */
function inView(wx, wy, wz, tx, ty) {
  _v3.set(wx, wy, wz).project(camera);
  if (_v3.z > 1 || Math.abs(_v3.x) > .95 || Math.abs(_v3.y) > .95) return false;
  return los(player.x, player.y, tx, ty);
}

// ---------- 1. the hand on the X-ray ----------
/* the film is drawn live on a canvas: real bones (radius, ulna, carpals, metacarpals, phalanges with joints), soft tissue,
   film grain. Each pose is a set of finger curls and a tilt; looking away switches the pose, and now and then the hand waves. */
const HAND_POSES = [
  { name: "rest", curl: [0, 0, 0, 0, 0], spread: 1, label: "L · DORSOPALMAR", time: "03:12" },
  { name: "press", curl: [-.05, -.05, -.05, -.05, -.05], spread: 1.7, press: true, label: "L · DORSOPALMAR", time: "03:13" },
  { name: "point", curl: [.9, 0, 1.4, 1.4, 1.3], spread: .9, label: "L · ???", time: "03:13" },
  { name: "fist", curl: [1, 1.55, 1.6, 1.6, 1.5], spread: .8, label: "L · BITTE NICHT", time: "03:14" },
  { name: "gone", gone: true, label: "L · LEER", time: "03:33" },
];
const FINGERS = [ // base offset along the palm, angle, metacarpal length, phalanx lengths, bone width
  { bx: -30, by: -6, a: -2.25, mc: 30, ph: [24, 17], w: 9 },            // thumb
  { bx: -15, by: -26, a: -1.78, mc: 42, ph: [27, 17, 12], w: 8 },
  { bx: -2, by: -30, a: -1.6, mc: 44, ph: [30, 19, 13], w: 8 },
  { bx: 11, by: -27, a: -1.43, mc: 41, ph: [28, 18, 12], w: 7.5 },
  { bx: 23, by: -20, a: -1.25, mc: 37, ph: [22, 14, 11], w: 7 },
];
function drawFilm(g, w, h, st) {
  const pose = HAND_POSES[st.pose];
  g.fillStyle = "#05080c"; g.fillRect(0, 0, w, h);
  const vg = g.createRadialGradient(w / 2, h * .55, 20, w / 2, h * .55, h * .7); vg.addColorStop(0, "rgba(40,60,85,.55)"); vg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  g.fillStyle = "#cfe0ff"; g.font = "700 11px monospace"; g.fillText(pose.label, 10, 16); g.fillText(pose.time, w - 46, h - 9);
  g.font = "900 22px monospace"; g.fillStyle = "rgba(220,235,255,.9)"; g.fillText("L", w - 26, 24);
  g.strokeStyle = "rgba(200,220,255,.25)"; g.lineWidth = 1; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(8, 40 + i * 12); g.lineTo(i % 5 ? 13 : 18, 40 + i * 12); g.stroke(); }
  const wrist = [w / 2, h * .76];
  if (pose.gone) {
    g.fillStyle = "rgba(150,180,220,.16)"; g.beginPath(); g.ellipse(wrist[0], wrist[1] - 40, 40, 54, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(200,220,255,.3)"; g.lineWidth = 6; g.lineCap = "round";
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(wrist[0] - 34 + i * 17, wrist[1] - 80); g.bezierCurveTo(wrist[0] - 34 + i * 17, wrist[1] - 20, wrist[0] - 30 + i * 16, wrist[1] + 20, wrist[0] - 28 + i * 15, h + 5); g.stroke(); }
  } else {
    const tilt = st.tilt || 0, spread = pose.spread, bones = [];
    const rot = (x, y) => [wrist[0] + x * Math.cos(tilt) - y * Math.sin(tilt), wrist[1] + x * Math.sin(tilt) + y * Math.cos(tilt)];
    // radius and ulna
    bones.push([rot(-12, 60), rot(-11, 4), 13], [rot(12, 60), rot(10, 6), 10]);
    FINGERS.forEach((f, i) => {
      const c = (pose.curl[i] || 0) * (st.wave ? 0 : 1), a0 = f.a + (f.a + 1.6) * (spread - 1) * (i ? 1.1 : .5) + tilt;
      let p = rot(f.bx * (i ? .62 : .8), f.by * .35 + 2), a = a0;
      const mEnd = [p[0] + Math.cos(a) * f.mc, p[1] + Math.sin(a) * f.mc]; bones.push([p, mEnd, f.w + 1]); p = mEnd;
      f.ph.forEach((L, s) => { const bend = Math.min(1.45, c * (s + 1) * .62); a += c * .08 * (i ? 1 : -1.5); const LL = L * Math.max(.18, Math.cos(bend)); const e = [p[0] + Math.cos(a) * LL, p[1] + Math.sin(a) * LL]; bones.push([p, e, f.w - s * 1.4 + bend * 1.2]); p = e; }); // curled fingers look shorter from above, as on a real film
    });
    // soft tissue: a blurry glow along every bone
    g.lineCap = "round"; g.save(); g.shadowColor = "rgba(150,185,235,.5)"; g.shadowBlur = 9;
    g.strokeStyle = pose.press ? "rgba(160,195,240,.26)" : "rgba(130,165,215,.2)";
    for (const [a, b, wd] of bones) { g.lineWidth = wd * 3.1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.fillStyle = pose.press ? "rgba(160,195,240,.2)" : "rgba(130,165,215,.15)"; { const [px, py] = rot(0, -14); g.beginPath(); g.ellipse(px, py, 38, 34, tilt, 0, 7); g.fill(); } // the palm
    g.restore();
    // carpals
    for (let k = 0; k < 8; k++) { const [x, y] = rot(-16 + (k % 4) * 11, -2 - Math.floor(k / 4) * 10); g.fillStyle = "rgba(205,222,250,.82)"; g.beginPath(); g.ellipse(x, y, 6, 5, tilt, 0, 7); g.fill(); }
    // bones: bright cortex, darker marrow, a knob at every joint
    for (const [a, b, wd] of bones) {
      g.strokeStyle = "rgba(225,238,255,.92)"; g.lineWidth = wd; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      g.strokeStyle = "rgba(120,145,180,.55)"; g.lineWidth = wd * .38; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      g.fillStyle = "rgba(235,244,255,.95)"; g.beginPath(); g.arc(b[0], b[1], wd * .62, 0, 7); g.fill();
    }
    // a wedding ring on the ring finger: metal shows up blinding white on an X-ray
    { let ri = 2; for (let i = 0; i < 3; i++) ri += 1 + FINGERS[i].ph.length; const rf = bones[ri + 1]; if (rf) { /* the proximal phalanx of the ring finger */ const [a, b] = rf, mx = a[0] + (b[0] - a[0]) * .35, my = a[1] + (b[1] - a[1]) * .35, an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      g.save(); g.translate(mx, my); g.rotate(an); g.shadowColor = "#fff"; g.shadowBlur = 6; g.fillStyle = "#ffffff"; g.fillRect(-2.2, -7, 4.4, 14); g.restore(); } }
    if (pose.press) { g.fillStyle = "rgba(255,255,255,.07)"; g.beginPath(); g.ellipse(wrist[0], wrist[1] - 70, 62, 78, tilt, 0, 7); g.fill(); }
  }
  g.fillStyle = "rgba(200,220,255,.55)"; g.font = "700 7px monospace"; g.fillText("ST. FEIERABEND · RADIOLOGIE", 10, h - 22); g.fillText("PAT.: UNBEKANNT · GEB.: ?", 10, h - 12);
  g.strokeStyle = "rgba(200,220,255,.18)"; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6);
  // grain and a scan line drifting down the film
  for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
  const sy = (st.scan || 0) % 1 * h; g.fillStyle = "rgba(180,210,255,.06)"; g.fillRect(0, sy, w, 8);
}
function lightboxModel() {
  const g = new THREE.Group(); dyn(g);
  g.add(at(boxMesh(1.05, 1.42, .08, 0xd8dde0), 0, .04, -.04));
  const cv = document.createElement("canvas"); cv.width = 384; cv.height = 480; // drawn at 2x for a sharp film
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
  const film = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); film.scale.set(.88, 1.1, 1); film.position.z = .005; g.add(film);
  const glow = sprite(glowTex("rgba(190,215,255,1)"), 1.9, 2.1); glow.material = glow.material.clone(); glow.material.blending = THREE.AdditiveBlending; glow.material.depthWrite = false; glow.material.opacity = .28; glow.position.z = .12; g.add(glow);
  // a small plate on the frame, fixed to the box so it never gets cut off
  const pl = plate(textTex(["BEFUND: UNAUFFÄLLIG"], "#26332d", "#a6e38f", 512, 64, 34), .98, .12); pl.position.set(0, .66, .002); g.add(pl);
  return { g, film, cv, ctx: cv.getContext("2d"), tex, glow };
}
function redrawFilm(b) { b.ctx.setTransform(2, 0, 0, 2, 0, 0); drawFilm(b.ctx, b.cv.width / 2, b.cv.height / 2, b); b.ctx.setTransform(1, 0, 0, 1, 0, 0); b.tex.needsUpdate = true; }
const nearMirror = (x, y) => (LEVELS[run.idx].mirrors || []).some(m => Math.abs(m[0] - x) + Math.abs(m[1] - y) < 3);
/* put four lightboxes on walls in the night map, far from the start, on corridor or room walls with nothing in front */
function placeHandBoxes() {
  if (!level || level.handBoxes) return; level.handBoxes = [];
  const spots = [];
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
    if (cell(x, y) !== "." || nearMirror(x, y)) continue;
    for (const [dx, dy] of DIRS) if (cell(x + dx, y + dy) === "#" && cell(x - dx, y - dy) === "." && faceFree(level, x, y, dx, dy) && Math.hypot(x - player.x, y - player.y) > 8) spots.push([x, y, dx, dy]); // never over a poster or a picture
  }
  spots.sort(() => Math.random() - .5);
  for (const sp of spots) {
    if (level.handBoxes.length >= 4) break;
    if (level.handBoxes.some(b => Math.hypot(b.x - sp[0], b.y - sp[1]) < 7)) continue;
    const lb = lightboxModel(); lb.g.scale.setScalar(1.35); wallPlace(level, lb.g, sp[0], sp[1], sp[2], sp[3], 0, 1.7);
    lb.g.position.x -= sp[2] * .02; lb.g.position.z -= sp[3] * .02;
    const b = { ...lb, x: sp[0] + .5, y: sp[1] + .5, pose: 0, tilt: 0, scan: Math.random(), seen: false, away: 0, changed: false, flick: 0, wave: 0, waved: -99, moves: 0, drawT: 0 };
    redrawFilm(b); level.handBoxes.push(b);
  }
}
function handTick(dt, time) {
  if (!level.handBoxes) placeHandBoxes();
  for (const b of level.handBoxes) {
    const p = b.g.getWorldPosition(_v3.clone()), d = Math.hypot(b.x - player.x, b.y - player.y);
    const vis = d < 14 && inView(p.x, p.y, p.z, b.x, b.y);
    b.glow.material.opacity = .22 + Math.sin(time * 7 + b.x) * .03 + (b.flick > 0 || b.wave > 0 ? Math.random() * .3 : 0);
    if (b.flick > 0) b.flick -= dt;
    // it waves. Once you have seen it move, it sometimes waves at you. Only while you are looking.
    // look at it for a moment and it waves at you. Even if it was gone: then it comes back first.
    b.look = vis && d < 11 ? (b.look || 0) + dt : 0;
    if (b.look > 1.1 && b.wave <= 0 && time - b.waved > 7) { if (HAND_POSES[b.pose].name === "gone") { b.pose = 0; b.flick = .4; } b.wave = 2.6; b.waved = time; tone(220, 0, .6, "sine", .02, 180); }
    if (b.wave > 0) { b.wave -= dt; b.tilt = Math.sin((2.6 - b.wave) * 9) * .38 * Math.min(1, b.wave * 2); if (b.wave <= 0) b.tilt = 0; }
    if (vis && (b.drawT -= dt) <= 0) { b.drawT = b.wave > 0 ? .06 : .25; b.scan = (b.scan + .03) % 1; redrawFilm(b); } // the scan line drifts, the grain lives
    if (vis) {
      if (b.changed) { b.changed = false; b.flick = .6; tone(70, 0, .5, "sine", .04, 50); if (d < 9 && Math.random() < .5) setMsg(({ press: "Die Hand auf dem Röntgenbild liegt jetzt flach am Glas. Von innen.", point: "„Befund: unauffällig.“ Die Hand zeigt auf dich.", fist: "Auf dem Leuchtkasten ist jetzt eine Faust. Eben war da keine.", gone: "Das Röntgenbild ist leer. Nur ein Wischen nach unten. Wo ist die Hand?", rest: "Die Hand auf dem Röntgenbild. War die nicht eben anders?" })[HAND_POSES[b.pose].name], 3.5, true); }
      b.seen = true; b.away = 0; continue;
    }
    if (!b.seen || d > 10) continue;
    b.away += dt;
    if (b.away > 1.4 && !b.changed) { // you looked away. It moves.
      let n = b.pose; while (n === b.pose) n = Math.floor(Math.random() * HAND_POSES.length);
      if (HAND_POSES[b.pose].name !== "gone" && Math.random() < .2) n = HAND_POSES.length - 1;
      b.pose = n; b.tilt = 0; b.wave = 0; b.changed = true; b.seen = false; b.moves++; redrawFilm(b);
      if (d < 5) noise(0, .08, 1800, 2, .03); // a tap on the glass, very soft
    }
  }
}

// ---------- 2. someone looks around the corner ----------
let peek = null;
/* a floor tile you can see, next to one you cannot: someone stands in the hidden one and leans into the visible one */
function findPeekSpot() {
  const px = player.x, py = player.y, cand = [];
  for (let y = Math.max(1, Math.floor(py) - 6); y <= Math.min(GH - 2, Math.floor(py) + 6); y++) for (let x = Math.max(1, Math.floor(px) - 6); x <= Math.min(GW - 2, Math.floor(px) + 6); x++) {
    const d = Math.hypot(x + .5 - px, y + .5 - py); if (d < 2.6 || d > 4.2) continue;
    if (!enemyPass(x, y)) continue;
    if (!inView((x + .5) * S, 1.5, (y + .5) * S, x + .5, y + .5)) continue;
    for (const [dx, dy] of DIRS) {
      const hx = x - dx, hy = y - dy; // the hidden tile, beside the visible one
      if (!enemyPass(hx, hy) || los(px, py, hx + .5, hy + .5)) continue;
      // a real corner: on the side facing you, the hidden tile has a wall. Otherwise they would stand in the open.
      const sx = Math.abs(dy) ? Math.sign(px - (hx + .5)) : 0, sy = Math.abs(dx) ? Math.sign(py - (hy + .5)) : 0;
      if (!(sx || sy) || cell(hx + sx, hy + sy) !== "#" || cell(hx, hy) !== "." || cell(x, y) !== ".") continue;
      // you look across the gap, not straight into it
      const vx = hx + .5 - px, vy = hy + .5 - py, vl = Math.hypot(vx, vy); if (Math.abs(vx * dx + vy * dy) / vl > .6) continue;
      cand.push({ hx, hy, dx, dy });
    }
  }
  return cand.length ? pick(cand) : null;
}
function startPeek() {
  const sp = findPeekSpot(); if (!sp) return false;
  { const sx = Math.abs(sp.dy) ? Math.sign(player.x - (sp.hx + .5)) : 0, sy = Math.abs(sp.dx) ? Math.sign(player.y - (sp.hy + .5)) : 0, Cx = sp.hx + .5 + sp.dx * .5 + sx * .5, Cy = sp.hy + .5 + sp.dy * .5 + sy * .5, lx = Cx - player.x, ly = Cy - player.y, ll = Math.hypot(lx, ly) || 1; const al = Math.abs((sp.dx * -ly + sp.dy * lx) / ll); if (al < .25) return false; }
  const stand = true; // they only stand there, half behind the wall, and are gone when you look away
  const pv = new THREE.Group(); const per = makePerson({ ...TYPES.Q.spec(), pose: undefined, glowEyes: true, noShadow: true, lowDetail: true, mood: "tired" });
  pv.add(per.group);
  // feet at the edge of the hidden tile, towards the visible one
  const bx = (sp.hx + .5) * S, bz = (sp.hy + .5) * S; pv.position.set(bx, 0, bz);
  per.group.rotation.y = Math.atan2(player.x * S - bx, player.y * S - bz);
  level.group.add(pv);
  const eyes = sprite(glowTex("rgba(255,40,20,1)"), .8, .32); eyes.material = eyes.material.clone(); eyes.material.blending = THREE.AdditiveBlending; eyes.material.depthWrite = false; eyes.material.fog = false; eyes.material.depthTest = true; eyes.material.opacity = 0; eyes.position.set(0, 1.62, .12); per.group.add(eyes);
  // the sight line from you past the wall corner: the body stays behind it, only half a head comes out
  const sx = Math.abs(sp.dy) ? Math.sign(player.x - (sp.hx + .5)) : 0, sy = Math.abs(sp.dx) ? Math.sign(player.y - (sp.hy + .5)) : 0;
  const Cx = sp.hx + .5 + sp.dx * .5 + sx * .5, Cy = sp.hy + .5 + sp.dy * .5 + sy * .5, lx = Cx - player.x, ly = Cy - player.y, ll = Math.hypot(lx, ly) || 1;
  let nx = -ly / ll, ny = lx / ll; if (nx * sx + ny * sy > 0) { nx = -nx; ny = -ny; } // n points away from the wall, into the open
  const base = (sp.hx + .5 - Cx) * nx + (sp.hy + .5 - Cy) * ny, along = sp.dx * nx + sp.dy * ny;
  sp.off = Math.max(-.45, Math.min(.5, (-.03 - base) / along));
  // and whatever the geometry says: the body itself must not be in sight. Step back until its middle (and both shoulders) are hidden.
  { const px = -sp.dy, py = sp.dx; for (let n = 0; n < 30; n++) { const bx = sp.hx + .5 + sp.dx * sp.off, by = sp.hy + .5 + sp.dy * sp.off;
      if (![0, -.09, .09].some(k => los(player.x, player.y, bx + px * k, by + py * k))) break; sp.off -= .03; if (sp.off < -.45) { level.group.remove(pv); return false; } } }
  peek = { lvl: level, pv, per, eyes, sp, t: 0, stand, axis: new THREE.Vector3(sp.dy, 0, -sp.dx).normalize(), lean: 0, seenT: 0, awayT: 0, out: false, max: .12, hold: 2 + Math.random() * 1.5 };
  if (!stand) sfx.creak && sfx.creak();
  return true;
}
function endPeek() { if (!peek) return; level.group.remove(peek.pv); peek = null; }
function peekTick(dt) {
  const k = peek; k.t += dt;
  k.pv.updateMatrixWorld(true); const head = k.pv.localToWorld(new THREE.Vector3(0, 1.6, 0)), tx = head.x / S, ty = head.z / S;
  const seen = inView(head.x, head.y, head.z, tx, ty), d = Math.hypot(tx - player.x, ty - player.y);
  if (seen) { k.seenT += dt; k.awayT = 0; } else if (k.seenT > 0) k.awayT += dt;
  // too close, or a rule-2 emergency: gone at once
  if (d < 1.7 || nightTruce()) { if (d < 1.7) { tone(90, 0, .3, "sine", .05, 40); setMsg(pick(["Da war jemand. Jetzt nicht mehr.", "Um die Ecke ist niemand. Nur ein warmer Fleck an der Wand."]), 3, true); } return endPeek(); }
  if (k.stand) {
    // the head comes round the corner, looks, and slides back. Looked away: gone at once. You will never be sure.
    if (!k.back) k.lean = Math.min(k.max, k.lean + dt * .45); else { k.lean -= dt * .35; if (k.lean <= 0) return endPeek(); }
    if (k.seenT > .3 && !k.said) { k.said = true; sfx.stinger && Math.random() < .5 && sfx.stinger(); }
    if (k.seenT > 1.1 || k.t > k.hold) k.back = true;
    if (k.awayT > .4) return endPeek();
  } else {
    if (!k.out) { k.lean = Math.min(k.max, k.lean + dt * 1.1); if (k.lean >= k.max) { k.out = true; k.outT = 0; } }
    else { k.outT += dt; if (k.outT > k.hold || k.seenT > .9) { k.lean -= dt * 1.6; if (!k.whisper) { k.whisper = true; sfx.whisper && sfx.whisper(); } if (k.lean <= 0) return endPeek(); } }
  }
  k.pv.quaternion.setFromAxisAngle(k.axis, k.lean);
  const o = k.sp.off != null ? k.sp.off : .42 + k.lean * .3;
  k.pv.position.set((k.sp.hx + .5 + k.sp.dx * o) * S, 0, (k.sp.hy + .5 + k.sp.dy * o) * S);
  k.per.group.rotation.y = Math.atan2(player.x * S - k.pv.position.x, player.y * S - k.pv.position.z);
  k.eyes.material.opacity = Math.min(1, k.lean / k.max) * (.75 + Math.sin(k.t * 22) * .15);
}

// ---------- 3. they blink ----------
/* the people waiting and everyone with red eyes blink now and then. Never together. Sometimes twice. */
function blinkTick(dt) {
  const ps = []; for (const w of level.watchers || []) ps.push(w.p); for (const e of level.enemies) if (!e.gone && e.person) ps.push(e.person); if (peek) ps.push(peek.per);
  for (const p of ps) {
    const red = p.face && p.face.red; if (!red || !red.length) continue;
    if (p.blinkT == null) p.blinkT = .3 + Math.random() * 2.5;
    p.blinkT -= dt;
    const closed = p.blinkT < 0 && p.blinkT > -.13 || (p.dbl && p.blinkT < -.26 && p.blinkT > -.38);
    for (const m of red) m.visible = !closed;
    if (p.blinkT < -.45) { p.blinkT = .8 + Math.random() * 2.4; p.dbl = Math.random() < .35; }
  }
  // never two at once: if someone else is mid-blink, the next one waits a moment
  let open = 0; for (const p of ps) if (p.blinkT != null && p.blinkT < 0 && p.blinkT > -.45) open++;
  if (open > 3) for (const p of ps) if (p.blinkT != null && p.blinkT < 0 && p.blinkT > -.05) { p.blinkT = .4 + Math.random(); const red = p.face && p.face.red; if (red) for (const m of red) m.visible = true; if (--open <= 3) break; }
}

// ---------- 4. what you hear in the dark ----------
function ambienceTick(dt) {
  // the voice keeps its own clock (as often as before); everything else comes more rarely
  if (run.hour !== run.chimeHour) { if (run.chimeHour != null && run.hour >= 1) { sfx.chime(); if (Math.random() < .5) setMsg(pick(["Eine Spieluhr. Jede volle Stunde. Auf der Kinderstation, die seit 2015 geschlossen ist.", "Die Spieluhr schlägt die Stunde. Etwas langsamer als letztes Mal."]), 3.5, true); } run.chimeHour = run.hour; } // the music box marks every full hour
  if ((run.thumpT = (run.thumpT ?? 35) - dt) <= 0) { run.thumpT = 40 + Math.random() * 35; sfx.thump(); if (Math.random() < .35) setMsg(pick(["Drei Schläge. Hinter der Wand. Dahinter ist nur der Schacht.", "Jemand klopft. Von innen. Im Wäscheschacht."]), 3, true); }
  if ((run.moanT = (run.moanT ?? 8) - dt) <= 0) { run.moanT = 8 + Math.random() * 8; sfx.moan(); if (Math.random() < .15) setMsg(pick(["Irgendwo singt jemand. Ohne Worte.", "Eine Stimme. Weit weg. Oder ganz nah.", "Das war der Wind. Hier gibt es keinen Wind."]), 3, true); }
  if ((run.ambT = (run.ambT ?? 30) - dt) > 0) return;
  run.ambT = 45 + Math.random() * 35;
  const late = run.hour >= 3, k = pick(late ? ["undead", "breath", "undead"] : ["undead", "breath"]);
  sfx[k] && sfx[k]();
  if (k === "moan" && Math.random() < .3) setMsg(pick(["Irgendwo singt jemand. Ohne Worte.", "Eine Stimme. Weit weg. Oder ganz nah.", "Das war der Wind. Hier gibt es keinen Wind."]), 3, true);
  if (k === "chime" && Math.random() < .4) setMsg(pick(["Eine Spieluhr. Auf der Kinderstation. Die seit 2015 geschlossen ist.", "Die Spieluhr spielt etwas langsamer als eben."]), 3, true);
  if (k === "thump" && Math.random() < .4) setMsg(pick(["Drei Schläge. Hinter der Wand. Dahinter ist nur der Schacht.", "Jemand klopft. Von innen. Im Wäscheschacht."]), 3, true);
}


// ---------- 5. the TVs ----------
/* old TVs high on the wall: the waiting hall and a couple of rooms. Snow and a hiss. Now and then, while you watch:
   an eye that follows you, or a line meant for you. Then snow again, as if nothing happened. */
const TV_LINES = ["ICH SEHE DICH", "DU ENTKOMMST NIE", "FÜR IMMER\nWOCHENENDDIENSTE", "DEIN DIENSTPLAN: ∞", "WARTEZEIT:\nEWIG", "FEIERABEND\nABGESAGT", "NUMMER 000\nBITTE ZU ZIMMER 13", "DREH DICH UM", "WIR HABEN DICH\nEINGETRAGEN", "07:30 KOMMT NIE"];
let tvNoise = null;
function tvNoiseFrames() {
  if (tvNoise) return tvNoise; tvNoise = [];
  for (let f = 0; f < 4; f++) { const c = document.createElement("canvas"); c.width = 128; c.height = 80; const g = c.getContext("2d"), im = g.createImageData(128, 80);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 200 | 0; im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v + 12; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); tvNoise.push(c); }
  return tvNoise;
}
function tvModel() {
  const g = new THREE.Group(); dyn(g);
  g.add(at(boxMesh(1.34, .86, .32, 0x1b1d1f), 0, 0, -.16)); g.add(at(boxMesh(.22, .5, .12, 0x2a2c2e), 0, .45, -.25)); // body and wall arm
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 160;
  const tex = new THREE.CanvasTexture(cv);
  const scr = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false })); scr.scale.set(1.18, .72, 1); scr.position.z = .005; g.add(scr);
  const glow = sprite(glowTex("rgba(170,190,255,1)"), 2.4, 1.7); glow.material = glow.material.clone(); glow.material.blending = THREE.AdditiveBlending; glow.material.depthWrite = false; glow.material.opacity = .25; glow.position.z = .15; g.add(glow);
  return { g, cv, ctx: cv.getContext("2d"), tex, glow };
}
/* the burning eye. A sequence, not a loop: the fire flares up, the lids open a crack, hesitate, then tear wide open.
   The pupil, still wide, searches the corridor in quick jumps, finds you, and snaps shut to a slit. It blinks once,
   narrows while it stares, and at the end it closes and the fire collapses into sparks. Heat shimmers above it. */
const eyeEase = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
const EYE_LOCK = 1.55; // seconds after the start: here it has found you (the voice comes now)
function eyeOpenAt(age, left) {
  let o = age < .3 ? 0 : age < .6 ? .24 * eyeEase((age - .3) / .3) : age < .9 ? .24 + Math.sin(age * 55) * .03 : age < 1.3 ? .24 + .86 * eyeEase((age - .9) / .4) : 1.1 - .1 * Math.min(1, (age - 1.3) / .35);
  for (const bt of [3.5, 7.1]) { if (bt + 1 > age + left) continue; const b = age - bt; if (b > 0 && b < .3) o *= b < .08 ? 1 - b / .08 * .96 : .04 + .96 * eyeEase((b - .08) / .22); } // real blinks: down fast, up slower
  if (age > 4.1) o *= 1 - .32 * Math.min(1, (age - 4.1) / 1.2); // it narrows while it stares at you
  return Math.max(0, o * eyeEase(left / .6));
}
function drawEye(g, w, h, time, look, age = 1, left = 9, tv = {}) {
  const cx = w / 2, cy = h * .4, rx = 64, ry = 30;
  if (tv.eAge === undefined || age < tv.eAge) { tv.embers = []; tv.licks = []; tv.px = undefined; tv.sacTo = 0; tv.sacNext = 0; } // a new appearance
  tv.eAge = age;
  const open = eyeOpenAt(age, left), fire = eyeEase(age / .45) * (.25 + .75 * eyeEase(left / .8)), lock = eyeEase((age - EYE_LOCK) / .22);
  const hb = time % 1.05, beat = Math.exp(-((hb / .07) ** 2)) + .6 * Math.exp(-(((hb - .24) / .07) ** 2)), pulse = 1 + .07 * beat; // it has a heartbeat
  g.fillStyle = "#0a0302"; g.fillRect(0, 0, w, h);
  const halo = g.createRadialGradient(cx, cy, 8, cx, cy, 125 * pulse * (.5 + .5 * fire)); halo.addColorStop(0, `rgba(255,130,30,${(.3 + .3 * Math.min(1, open)) * fire})`); halo.addColorStop(.5, `rgba(160,30,0,${.28 * fire})`); halo.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = halo; g.fillRect(0, 0, w, h);
  // the fire: tongues that grow out of the almond and bend upwards, two layers; flares that break off and rise; embers
  g.save(); g.globalCompositeOperation = "lighter";
  const fry = ry * (.4 + .6 * Math.min(1, open));
  for (const [n, sc, sp, al] of [[38, 1.3, 4, .42], [50, 1, 7.5, .72]]) for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.sin(time * .6 + i * 1.7) * .08, ex = Math.cos(a), ey = Math.sin(a);
    const turb = Math.sin(time * (sp + (i % 5)) + i * 2.3) * .5 + Math.sin(time * sp * 1.7 + i * 5.1) * .3 + Math.sin(time * 13 + i * 7.7) * .12 + .8;
    const len = ((14 + 20 * turb) * sc + (ey < 0 ? -ey * 22 * sc : 0)) * fire;
    if (len < 2) continue;
    let dx = ex * .7, dy = ey * .7 - .6; const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl; // fire burns upwards
    const bx = cx + ex * rx * .9, by = cy + ey * fry * .9, sway = Math.sin(time * 5 + i) * 5 * sc + Math.sin(time * 11 + i * 3) * 2, tx = bx + dx * len + sway, ty = by + dy * len;
    const gr = g.createLinearGradient(bx, by, tx, ty); gr.addColorStop(0, `rgba(255,240,170,${al})`); gr.addColorStop(.4, `rgba(255,125,20,${al * .75})`); gr.addColorStop(1, "rgba(120,10,0,0)");
    g.fillStyle = gr; g.beginPath(); const nx = -dy * 6 * sc, ny = dx * 6 * sc; g.moveTo(bx + nx, by + ny); g.quadraticCurveTo((bx + tx) / 2 + nx * 1.5 + sway, (by + ty) / 2 + ny * 1.5, tx, ty); g.quadraticCurveTo((bx + tx) / 2 - nx * 1.5 + sway, (by + ty) / 2 - ny * 1.5, bx - nx, by - ny); g.fill();
  }
  if (fire > .5 && tv.licks.length < 7 && Math.random() < .35) tv.licks.push({ x: cx + (Math.random() - .5) * rx * 1.3, y: cy - fry - 18 - Math.random() * 14, r: 6 + Math.random() * 6, t: 0, v: 26 + Math.random() * 22 });
  for (const l of tv.licks) { l.t += .05; l.y -= l.v * .05; l.x += Math.sin(l.t * 9 + l.v) * .9; const k = 1 - l.t / .9, rr = l.r * k; if (rr <= .5) continue; const lg = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, rr); lg.addColorStop(0, `rgba(255,200,90,${.55 * k})`); lg.addColorStop(1, "rgba(200,40,0,0)"); g.fillStyle = lg; g.beginPath(); g.ellipse(l.x, l.y, rr * .7, rr * 1.3, 0, 0, 7); g.fill(); }
  tv.licks = tv.licks.filter(l => l.t < .9);
  const burst = left < .6 ? 3 : 1; // when it closes, the fire falls apart into sparks
  if (tv.embers.length < 26 * burst && Math.random() < .6 * burst) tv.embers.push({ x: cx + (Math.random() - .5) * rx * 1.6, y: cy - ry * .4 * Math.random(), v: 12 + Math.random() * 22 * burst, t: 0 });
  for (const e of tv.embers) { e.t += .06; e.y -= e.v * .06; e.x += Math.sin(e.t * 4 + e.v) * .8; g.fillStyle = `rgba(255,${150 + (e.v * 3 | 0)},60,${Math.max(0, 1 - e.t / 1.6)})`; g.fillRect(e.x, e.y, 2, 2); }
  tv.embers = tv.embers.filter(e => e.t < 1.6 && e.y > -4);
  g.restore();
  // the eye between its lids: the upper lid moves more than the lower one
  const ou = ry * 2 * open, od = ry * 1.6 * open;
  const almond = () => { g.beginPath(); g.moveTo(cx - rx, cy); g.quadraticCurveTo(cx, cy - ou, cx + rx, cy); g.quadraticCurveTo(cx, cy + od, cx - rx, cy); g.closePath(); };
  if (open > .02) {
    g.save(); almond(); g.clip();
    const ir = g.createRadialGradient(cx, cy, 3, cx, cy, rx * pulse); ir.addColorStop(0, "#fff8c0"); ir.addColorStop(.22, "#ffb42a"); ir.addColorStop(.62, "#e0420a"); ir.addColorStop(1, "#3a0600"); g.fillStyle = ir; g.fillRect(0, 0, w, h);
    // fibres of the iris, writhing; bright drops of fire flow along them into the pupil
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * 6.283 + time * .25 + Math.sin(time * .9 + i) * .04, wig = Math.sin(time * 2.3 + i * 1.9) * .3, ca = Math.cos(a), sa = Math.sin(a);
      g.strokeStyle = i % 4 ? `rgba(95,12,0,${.25 + .2 * Math.sin(time * 3 + i)})` : `rgba(255,220,130,${.18 + .12 * beat})`; g.lineWidth = i % 4 ? 1.3 : 1;
      g.beginPath(); g.moveTo(cx + ca * 9, cy + sa * 5); g.quadraticCurveTo(cx + Math.cos(a + wig) * 32, cy + Math.sin(a + wig) * 17, cx + ca * rx, cy + sa * ry); g.stroke();
      const f = 1 - ((time * .8 + i * .37) % 1), fx = cx + Math.cos(a + wig * f * 1.4) * (9 + f * (rx - 9)), fy = cy + Math.sin(a + wig * f * 1.4) * (5 + f * (ry - 5));
      g.fillStyle = `rgba(255,236,160,${(1 - f) * f * 2.4})`; g.fillRect(fx - 1, fy - 1, 2.2, 2.2);
    }
    g.strokeStyle = "rgba(70,6,0,.55)"; g.lineWidth = 7; g.beginPath(); g.ellipse(cx, cy, rx - 2, ry - 1, 0, 0, 7); g.stroke(); // the dark outer ring
    // the pupil: wide while it searches (quick jumps), then it finds you and snaps to a slit that follows you, trembling
    if (age < EYE_LOCK) { if (time > tv.sacNext) { tv.sacTo = (Math.random() * 2 - 1) * .95; tv.sacNext = time + .16 + Math.random() * .28; } }
    const target = age < EYE_LOCK ? tv.sacTo : Math.max(-1, Math.min(1, look)), prev = tv.px ?? target;
    tv.px = prev + (target - prev) * (age < EYE_LOCK ? .6 : .28); const moving = Math.abs(target - tv.px);
    const px = cx + tv.px * 26 + (Math.random() - .5) * .8, ph = ry * 1.02, pw = 2.4 + (1 - lock) * 10 + moving * 9 + Math.sin(time * 2.4) * .6;
    const lens = s => { g.beginPath(); g.moveTo(px, cy - ph * s); g.quadraticCurveTo(px + pw * 2 * s, cy, px, cy + ph * s); g.quadraticCurveTo(px - pw * 2 * s, cy, px, cy - ph * s); };
    g.fillStyle = `rgba(255,245,190,${.55 + .35 * lock})`; g.shadowColor = "#ffb040"; g.shadowBlur = 10 + 10 * lock * beat; lens(1.22); g.fill(); g.shadowBlur = 0; // the hot rim around the slit
    g.fillStyle = "#000"; lens(1); g.fill();
    if (age > EYE_LOCK && age < EYE_LOCK + .25) { g.fillStyle = `rgba(255,250,220,${.5 * (1 - (age - EYE_LOCK) / .25)})`; g.fillRect(0, 0, w, h); } // the moment it finds you
    g.fillStyle = "rgba(255,252,230,.32)"; g.beginPath(); g.ellipse(cx - rx * .36, cy - ou * .22, 9, 3.4, -.18, 0, 7); g.fill(); // a wet glint: it is real
    g.restore();
    // heavy, charred lids with a glowing edge
    g.strokeStyle = "rgba(25,4,0,.92)"; g.lineWidth = 6; almond(); g.stroke();
    g.strokeStyle = `rgba(255,${180 + 40 * beat | 0},80,.9)`; g.lineWidth = 1.8; g.shadowColor = "#ff5a10"; g.shadowBlur = 14; almond(); g.stroke(); g.shadowBlur = 0;
  } else if (fire > .2) { g.strokeStyle = `rgba(255,170,60,${.7 * fire})`; g.lineWidth = 2; g.shadowColor = "#ff5a10"; g.shadowBlur = 12; g.beginPath(); g.moveTo(cx - rx, cy); g.lineTo(cx + rx, cy); g.stroke(); g.shadowBlur = 0; } // still shut: a glowing seam
  // heat shimmer above the fire, and now and then the picture tears
  if (!tv.tmp) { tv.tmp = document.createElement("canvas"); tv.tmp.width = w; tv.tmp.height = h; tv.tmpG = tv.tmp.getContext("2d"); }
  tv.tmpG.clearRect(0, 0, w, h); tv.tmpG.drawImage(g.canvas, 0, 0);
  for (let y = 0; y < cy - 6; y += 4) { const off = Math.sin(y * .23 + time * 11) * 1.8 * (1 - y / cy) * fire; if (Math.abs(off) > .3) g.drawImage(tv.tmp, 0, y, w, 4, off, y, w, 4); }
  if (Math.random() < .05) { const y = (Math.random() * (h - 30)) | 0, hh = 4 + ((Math.random() * 10) | 0); g.drawImage(tv.tmp, 0, y, w, hh, (Math.random() - .5) * 18, y, w, hh); }
  // and then its words, letter by letter, in time with the voice. It has two sayings and takes turns.
  const lines = EYE_LINES[tv.eyeLine || 0].screen, cps = (tv.eyeLine || 0) === 0 ? 9 : 11;
  if (!tv.eyeFs) { let fs = 16; g.font = `900 ${fs}px sans-serif`; while (fs > 9 && Math.max(...EYE_LINES.flatMap(e => e.screen.map(l => g.measureText(l[0]).width))) > w * .92) { fs--; g.font = `900 ${fs}px sans-serif`; } tv.eyeFs = fs; }
  const shown = lines.map(([txt, at]) => [txt, Math.max(0, Math.min(txt.length, Math.floor((age - EYE_LOCK - at) * cps)))]);
  if (shown[0][1] > 0 && Math.random() > .06) {
    g.fillStyle = `rgba(255,${110 + 30 * beat | 0},58,${eyeEase(left / .5)})`; g.font = `900 ${tv.eyeFs}px sans-serif`; g.textAlign = "left"; g.textBaseline = "alphabetic";
    const jx = Math.random() < .1 ? (Math.random() - .5) * 6 : 0;
    shown.forEach(([txt, n], i) => { if (n > 0) g.fillText(txt.slice(0, n), w / 2 - g.measureText(txt).width / 2 + jx, h - 10 - (shown.length - 1 - i) * tv.eyeFs * 1.25); });
  }
}
/* a deep voice says it: two recorded lines (audio/eye_voice1.mp3, eye_voice2.mp3), taking turns, played through the game's own audio
   so they also work in silent mode. If a file cannot be loaded, the phone's speech output tries instead. Not too often. */
const EYE_LINES = [
  { file: "audio/eye_voice1.mp3", vol: .8, show: 6.6, rumble: 3.2, text: "Die Patienten... sehen dich.", screen: [["DIE PATIENTEN SEHEN DICH", .15]] },
  { file: "audio/eye_voice2.mp3", vol: .7, show: 9.4, rumble: 6.5, text: "Die Patienten werden dich finden. Du kannst dich nicht verstecken.", screen: [["DIE PATIENTEN WERDEN DICH FINDEN", .15], ["DU KANNST DICH NICHT VERSTECKEN", 3.85]] },
];
let eyeSpokenAt = -99, eyeLastAt = -99, eyeTurn = Math.random() < .5 ? 0 : 1;
const eyeVoiceBufs = [], eyeVoiceLoading = [];
function loadEyeVoice() {
  if (!actx) return;
  EYE_LINES.forEach((e, k) => { if (eyeVoiceBufs[k] || eyeVoiceLoading[k]) return; eyeVoiceLoading[k] = true;
    fetch(e.file).then(r => r.arrayBuffer()).then(b => new Promise((res, rej) => actx.decodeAudioData(b, res, rej))).then(buf => { eyeVoiceBufs[k] = buf; }).catch(() => {}).finally(() => { eyeVoiceLoading[k] = false; }); });
}
function speakDeep(k = 0) {
  const now = performance.now() / 1000; if (now - eyeSpokenAt < 16) return; eyeSpokenAt = now;
  const e = EYE_LINES[k] || EYE_LINES[0], text = e.text;
  tone(36, 0, e.rumble, "sawtooth", .024, 28); noise(0, e.rumble - .3, 70, .7, .08, "lowpass");
  if (eyeVoiceBufs[k]) { playBuf(eyeVoiceBufs[k], e.vol, { delay: .15 }); return; }
  loadEyeVoice();
  try {
    if (!settings.sound || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") return;
    const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.pitch = 0; u.rate = .62; u.volume = Math.min(1, (settings.vol ?? .9) * .85);
    const vs = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)); if (vs[0]) u.voice = vs[0]; speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
}
function drawTV(tv, time) {
  const g = tv.ctx, w = tv.cv.width, h = tv.cv.height, N = tvNoiseFrames();
  g.drawImage(N[(Math.random() * N.length) | 0], 0, 0, w, h);
  if (tv.show > 0 && !(tv.show < .3 || Math.random() < (tv.line === "ICH SEHE DICH" ? .06 : .22) || (tv.line !== "ICH SEHE DICH" && Math.sin(time * 31) < -.7))) { // flickering in and out (the eye holds steadier) // the picture breaks through, flickering
    g.fillStyle = "rgba(6,4,4,.82)"; g.fillRect(0, 0, w, h);
    if (tv.line === "ICH SEHE DICH") { drawEye(g, w, h, time, tv.look || 0, tv.showLen - tv.show, tv.show, tv);
    } else {
      // the text always fits: the longest line decides the size, with a margin for the jitter
      const lines = tv.line.split("\n"); if (!tv.fit || tv.fitFor !== tv.line) { let fs = lines.length > 1 ? 28 : 32; g.font = `900 ${fs}px sans-serif`; while (fs > 12 && Math.max(...lines.map(l => g.measureText(l).width)) > w * .86) { fs--; g.font = `900 ${fs}px sans-serif`; } tv.fit = fs; tv.fitFor = tv.line; }
      g.fillStyle = Math.random() < .5 ? "#ff3a2a" : "#ffffff"; g.font = `900 ${tv.fit}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      lines.forEach((l, i) => g.fillText(l, w / 2 + (Math.random() - .5) * 4, h / 2 + (i - (lines.length - 1) / 2) * tv.fit * 1.15));
    }
  }
  for (let y = 0; y < h; y += 3) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, y, w, 1); } // scan lines
  const roll = (time * 40) % h; g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(0, roll, w, 10);
  tv.tex.needsUpdate = true;
}
function placeTVs() {
  if (!level || level.tvs) return; level.tvs = [];
  const spots = [];
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
    if (cell(x, y) !== "." || nearMirror(x, y)) continue;
    for (const [dx, dy] of DIRS) if (cell(x + dx, y + dy) === "#" && !(level.opened && level.opened.has((x + dx) + "," + (y + dy))) && cell(x - dx, y - dy) === "." && cell(x - 2 * dx, y - 2 * dy) === "." && faceFree(level, x, y, dx, dy)) spots.push([x, y, dx, dy]);
  }
  spots.sort(() => Math.random() - .5);
  // first one where people wait (the waiting hall), then two more somewhere else
  const W = level.watchers || [], nearWait = sp => W.some(w => Math.hypot(w.x - sp[0], w.y - sp[1]) < 5);
  spots.sort((a, b) => (nearWait(b) ? 1 : 0) - (nearWait(a) ? 1 : 0));
  for (const sp of spots) {
    if (level.tvs.length >= 3) break;
    if (level.tvs.some(t => Math.hypot(t.x - sp[0], t.y - sp[1]) < 9) || (level.handBoxes || []).some(b => Math.hypot(b.x - sp[0] - .5, b.y - sp[1] - .5) < 3)) continue;
    const tv = tvModel(); tv.g.scale.setScalar(1.15); wallPlace(level, tv.g, sp[0], sp[1], sp[2], sp[3], 0, 2.25); tv.g.position.x -= sp[2] * .41; tv.g.position.z -= sp[3] * .41; tv.g.rotation.x = 0;
    Object.assign(tv, { x: sp[0] + .5, y: sp[1] + .5, nx: -sp[2], ny: -sp[3], show: 0, line: "", next: 1.5 + Math.random() * 3, drawT: 0, off: 0 });
    drawTV(tv, 0); level.tvs.push(tv);
  }
}
function tvTick(dt, time) {
  if (!level.tvs) placeTVs();
  for (const tv of level.tvs) {
    const p = tv.g.getWorldPosition(_v3.clone()), d = Math.hypot(tv.x - player.x, tv.y - player.y), vis = d < 15 && inView(p.x, p.y, p.z, tv.x, tv.y);
    const eyeOn = tv.show > 0 && tv.line === "ICH SEHE DICH"; // the eye lights the corridor orange, in the rhythm of its heartbeat
    tv.glow.material.opacity = tv.off > 0 ? 0 : eyeOn ? .3 + .35 * Math.min(1, eyeOpenAt(tv.showLen - tv.show, tv.show)) + .12 * Math.exp(-(((time % 1.05) / .07) ** 2)) : .18 + Math.random() * .12 + (tv.show > 0 ? .15 : 0);
    if (eyeOn !== tv.glowEye) { tv.glowEye = eyeOn; tv.glow.material.color.set(eyeOn ? 0xff6a24 : 0xffffff); }
    if (tv.off > 0) { tv.off -= dt; if (tv.off <= 0) drawTV(tv, time); continue; }
    if (tv.show > 0) { tv.show -= dt; if (tv.show <= 0 && Math.random() < .25) { tv.off = 1.5; tv.ctx.fillStyle = "#000"; tv.ctx.fillRect(0, 0, tv.cv.width, tv.cv.height); tv.tex.needsUpdate = true; } }
    if (!vis) { if (tv.voicePending && tv.show <= 0) tv.voicePending = false; continue; }
    // which way to look: where you stand, seen from the screen
    const rx = tv.ny, ry = -tv.nx; tv.look = ((player.x - tv.x) * rx + (player.y - tv.y) * ry) / Math.max(1.5, d) * 1.6;
    if (d < 12 && (tv.next -= dt) <= 0 && tv.show <= 0) { // while you look: one message after the other, with a moment of snow in between
      // the eye only when you look straight at the screen, and rarely
      _v3.copy(p).project(camera); const centred = Math.abs(_v3.x) < .45 && Math.abs(_v3.y) < .6 && d < 9, now = performance.now() / 1000;
      const eye = centred && now - eyeLastAt > 45 && Math.random() < .35;
      tv.next = .5 + Math.random() * .9; tv.line = eye ? "ICH SEHE DICH" : pick(TV_LINES.filter(l => l !== tv.line && l !== "ICH SEHE DICH")); tv.show = 2.4 + Math.random() * 1.2;
      if (eye) { eyeLastAt = now; tv.voicePending = true; tv.eyeLine = eyeTurn; eyeTurn = 1 - eyeTurn; } // the two sayings take turns
      noise(0, .5, 2500, .5, .025); if (tv.line === "ICH SEHE DICH") tv.show = EYE_LINES[tv.eyeLine || 0].show + Math.random() * .8; tv.showLen = tv.show; // the voice comes once the eye is open (below)
      if (d < 8 && Math.random() < .35) setMsg(pick(["Der Fernseher in der Ecke. War der eben schon an?", "Schnee auf dem Bildschirm. Und dazwischen: etwas, das dich meint.", "Niemand hat die Fernbedienung. Es gibt keine Fernbedienung."]), 3.2, true);
    }
    if (tv.voicePending && tv.line === "ICH SEHE DICH" && tv.show > 0 && tv.showLen - tv.show > EYE_LOCK) { tv.voicePending = false; speakDeep(tv.eyeLine || 0); } // first the eye opens, then it speaks
    if ((tv.drawT -= dt) <= 0) { tv.drawT = tv.show > 0 && tv.line === "ICH SEHE DICH" ? .05 : .08; drawTV(tv, time); }
    if (d < 6 && Math.random() < dt * .25) noise(0, .25, 3000, .4, .006); // the hiss
  }
}

// ---------- 6. the wheelchair ----------
/* an empty wheelchair in a corridor. Look away long enough and it stands somewhere else. Closer. Facing you. */
function placeChair() {
  if (!level || level.ghostChair !== undefined || typeof wheelchair !== "function") return;
  level.ghostChair = null;
  const c = []; for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) if (cell(x, y) === "." && Math.hypot(x - player.x, y - player.y) > 9) c.push([x, y]);
  if (!c.length) return;
  const [x, y] = pick(c), m = dyn(wheelchair()); m.position.set((x + .5) * S, 0, (y + .5) * S); m.rotation.y = Math.random() * 6.28; level.group.add(m);
  level.ghostChair = { m, x: x + .5, y: y + .5, away: 0, seen: false, moved: false, cool: 20 };
}
function chairTick(dt) {
  if (level.ghostChair === undefined) placeChair(); const c = level.ghostChair; if (!c) return;
  const p = c.m.getWorldPosition(_v3.clone()); p.y = .7; const d = Math.hypot(c.x - player.x, c.y - player.y), vis = d < 14 && inView(p.x, p.y, p.z, c.x, c.y);
  if (c.cool > 0) c.cool -= dt;
  if (vis) { if (c.moved) { c.moved = false; tone(60, 0, .8, "sine", .05, 45); if (Math.random() < .6) setMsg(pick(["Der Rollstuhl. Stand der nicht eben woanders?", "Der leere Rollstuhl steht jetzt mitten im Flur. Er zeigt zu dir.", "Ein Rad dreht sich noch. Ganz langsam."]), 3.5, true); } c.seen = true; c.away = 0; return; }
  if (!c.seen) return; c.away += dt;
  if (c.away > 2.5 && c.cool <= 0 && d < 12 && run.hour >= 1) {
    // roll it to a tile you cannot see, between you and where it was, facing you
    const cand = []; for (let y = Math.max(1, Math.floor(player.y) - 7); y <= Math.min(GH - 2, Math.floor(player.y) + 7); y++) for (let x = Math.max(1, Math.floor(player.x) - 7); x <= Math.min(GW - 2, Math.floor(player.x) + 7); x++) {
      if (cell(x, y) !== ".") continue; const dd = Math.hypot(x + .5 - player.x, y + .5 - player.y); if (dd < 3 || dd > Math.max(4, d - 1.5)) continue;
      if (inView((x + .5) * S, .7, (y + .5) * S, x + .5, y + .5)) continue; cand.push([x, y]); }
    if (cand.length) { const [x, y] = pick(cand); c.x = x + .5; c.y = y + .5; c.m.position.set(c.x * S, 0, c.y * S); c.m.rotation.y = Math.atan2(player.x - c.x, player.y - c.y) + Math.PI; c.moved = true; c.seen = false; c.cool = 25 + Math.random() * 20; if (d < 8) noise(0, .9, 400, 1.2, .02); }
  }
}

// ---------- 7. oil on the floor ----------
/* a few black, glossy puddles in the corridors. Walk or run over them and you slide, loudly. Sneak and you are fine. */
function placeOil() {
  if (!level || level.oil) return; level.oil = [];
  const c = []; for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) { if (cell(x, y) !== "." || Math.hypot(x - player.x, y - player.y) < 9) continue; if (DIRS.some(([a, b]) => cell(x + a, y + b) === "d")) continue; c.push([x, y]); }
  c.sort(() => Math.random() - .5);
  const tex = canvasTex(128, 128, (g, w, h) => { // black with a rainbow sheen
    const gr = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(10,10,14,.95)"); gr.addColorStop(.8, "rgba(14,12,18,.9)"); gr.addColorStop(1, "rgba(10,10,10,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h * .42, 0, 0, 7); g.fill();
    for (const [col, r, a] of [["rgba(120,60,200,.35)", 30, .4], ["rgba(40,160,180,.3)", 22, 1.6], ["rgba(220,160,40,.28)", 16, 2.6]]) { g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.ellipse(w / 2 + 6, h / 2 - 4, r, r * .6, a, 0, 4); g.stroke(); }
  }, "oilPuddle");
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .05, metalness: .6, depthWrite: false }); level.perMat.push(mat);
  for (const [x, y] of c) {
    if (level.oil.length >= 3) break; if (level.oil.some(o => Math.hypot(o[0] - x, o[1] - y) < 8)) continue;
    // small, and to one side of the corridor (towards a wall, never in front of a door): you can walk round it if you see it
    const alongZ = DIRS.some(([a, b]) => b && cell(x, y + b) === "."), sides = [[0, -1], [0, 1], [-1, 0], [1, 0]].filter(([a, b]) => alongZ ? b === 0 : a === 0);
    const side = sides.find(([a, b]) => cell(x + a, y + b) === "#") || sides[0], ox = side[0] * .26, oy = side[1] * .26;
    const m = new THREE.Mesh(GEO.plane, mat); m.rotation.x = -Math.PI / 2; m.rotation.z = (alongZ ? Math.PI / 2 : 0) + (Math.random() - .5) * .5; m.scale.set(1.1, .8, 1); m.position.set((x + .5 + ox) * S, .014, (y + .5 + oy) * S); dyn(m); level.group.add(m);
    level.oil.push([x, y]); level.hazards.push({ kind: "o", oil: true, small: true, x: x + .5 + ox, y: y + .5 + oy, cd: 0 });
  }
}

// ---------- the clock for both ----------
function creepTick(dt) {
  if (!run || run.mode !== "night" || !level || mode !== "play") return;
  if (!eyeVoiceBufs[0] || !eyeVoiceBufs[1]) loadEyeVoice(); // ready before the first eye
  if (!level.mirrors) placeMirrors();
  handTick(dt, level.t || 0);
  tvTick(dt, level.t || 0);
  chairTick(dt);
  blinkTick(dt);
  ambienceTick(dt);
  if (peek && peek.lvl !== level) peek = null;
  if (peek) return peekTick(dt);
  if (run.hour < 1 || nightTruce() || playerSafe() || player.hidden) return;
  if ((run.peekT = (run.peekT ?? 45) - dt) > 0) return;
  run.peekT = startPeek() ? 80 + Math.random() * 70 : 8; // nothing fitting in view: try again soon
}

// ---------- 8. the mirror ----------
/* two small mirrors per night map. Look in and you see yourself: a skull in a white coat. It grins, chatters, winks.
   The glass shows a tiny second scene (only the skull, lit by your lamp), rendered from your own eye into a texture and laid
   onto the glass in screen space, so it sits exactly where your reflection would be and moves with you like a reflection. */
let mirrorRig = null;
function mirrorRigMake() {
  const sc = new THREE.Scene(); sc.fog = new THREE.Fog(0x000000, 2.4, 10);
  const bone = new THREE.MeshLambertMaterial({ color: 0xe8dfc6 }), hole = new THREE.MeshBasicMaterial({ color: 0x020202 }), eyeM = new THREE.MeshBasicMaterial({ color: 0xff3020 }),
    coat = new THREE.MeshLambertMaterial({ color: 0xf0f0ea }), steel = new THREE.MeshLambertMaterial({ color: 0x9aa3a6 });
  const ball = new THREE.SphereGeometry(1, 22, 16), cube = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 12);
  const add = (par, geo, mat, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); par.add(m); return m; };
  const head = new THREE.Group(), skull = new THREE.Group(), body = new THREE.Group(); head.add(skull); sc.add(head, body);
  // eyes at the origin, the face looks along +z
  add(skull, ball, bone, 0, .05, -.05, .1, .105, .118);                                  // cranium
  add(skull, ball, bone, 0, -.028, .012, .086, .07, .086);                               // cheeks and upper jaw
  for (const s of [-1, 1]) add(skull, ball, bone, s * .066, -.018, .03, .03, .028, .05); // cheekbones
  const pupils = [], glowM = new THREE.SpriteMaterial({ map: glowTex("rgba(255,60,30,1)"), color: 0xff5030, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const s of [-1, 1]) { add(skull, ball, hole, s * .036, .002, .068, .031, .029, .026); const pu = add(skull, ball, eyeM, s * .036, 0, .095, .0085, .0085, .004); const gl = new THREE.Sprite(glowM); gl.position.z = 1; gl.scale.set(5, 5, 1); pu.add(gl); pupils.push(pu); }
  for (const s of [-1, 1]) add(skull, ball, hole, s * .008, -.034, .088, .009, .017, .01); // the nose hole, an upside-down heart
  for (let i = 0; i < 8; i++) { const a = (i - 3.5) * .16; add(skull, cube, bone, Math.sin(a) * .052, -.066, .03 + Math.cos(a) * .052, .0115, .019, .008).rotation.y = a; }
  const jaw = new THREE.Group(); jaw.position.set(0, -.058, -.02); skull.add(jaw);           // hinged at the back
  add(jaw, ball, bone, 0, -.03, .05, .068, .026, .062); add(jaw, ball, bone, 0, -.038, .092, .028, .02, .02);
  for (let i = 0; i < 8; i++) { const a = (i - 3.5) * .16; add(jaw, cube, bone, Math.sin(a) * .05, -.012, .05 + Math.cos(a) * .05, .011, .017, .008).rotation.y = a; }
  skull.scale.setScalar(1.3); // a size bigger than life: it wants to be seen
  // neck, collarbones, the white coat hanging open over ribs, a stethoscope, a name badge
  for (let i = 0; i < 3; i++) add(body, cyl, bone, 0, -.17 - i * .045, -.03, .026, .032, .026);
  const torso = new THREE.CylinderGeometry(.215, .17, .62, 18, 1, true, Math.PI * .14, Math.PI * 1.72); // open at the front
  const coatIn = new THREE.MeshLambertMaterial({ color: 0xc8c8c0, side: THREE.BackSide });
  for (const m of [coat, coatIn]) { const t = new THREE.Mesh(torso, m); t.position.set(0, -.62, -.03); t.scale.z = .62; body.add(t); }
  for (const s of [-1, 1]) { add(body, ball, coat, s * .15, -.33, -.03, .1, .07, .1); add(body, cyl, bone, s * .075, -.31, .03, .007, .13, .007).rotation.z = s * 1.35; } // shoulders, collarbones
  add(body, cube, hole, 0, -.6, -.05, .2, .56, .16); // the dark inside
  add(body, cyl, bone, 0, -.58, .03, .012, .42, .012); // the sternum
  for (let i = 0; i < 5; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(.085 - i * .004, .008, 5, 14, Math.PI * .9), bone); rib.position.set(0, -.42 - i * .062, -.04); rib.rotation.set(Math.PI / 2, 0, Math.PI * .05); rib.scale.set(1, .75, 1); body.add(rib); }
  for (const s of [-1, 1]) add(body, cube, coat, s * .11, -.6, .07, .045, .6, .02).rotation.z = -s * .05; // lapels, open
  const steth = new THREE.Mesh(new THREE.TorusGeometry(.13, .008, 6, 20, Math.PI), steel); steth.position.set(0, -.36, .07); steth.rotation.z = Math.PI; body.add(steth);
  add(body, cyl, steel, .13, -.52, .085, .02, .01, .02).rotation.x = Math.PI / 2;
  add(body, cube, new THREE.MeshLambertMaterial({ color: 0xc0322a }), -.15, -.5, .085, .07, .036, .01); // name badge
  const lamp = new THREE.PointLight(0xfff0d8, 1.2, 7, 1.4); sc.add(lamp); sc.add(new THREE.AmbientLight(0x7888a0, .3));
  const rim = new THREE.PointLight(0xff4030, .5, 3, 2); sc.add(rim);
  const rt = new THREE.WebGLRenderTarget(256, 256, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  return mirrorRig = { sc, head, skull, body, jaw, pupils, lamp, rim, rt, act: null, actT: 0, nextT: 1.2, t: 0, yaw: 0, pitch: 0, sz: new THREE.Vector2(), clr: new THREE.Color() };
}
const MIRROR_VS = "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const MIRROR_FS = `uniform sampler2D tMap; uniform vec2 res; uniform float live; uniform float dim; varying vec2 vUv;
void main() {
  vec3 c = texture2D(tMap, gl_FragCoord.xy / res).rgb * live;
  float e = smoothstep(0.0, 0.07, vUv.x) * smoothstep(0.0, 0.07, vUv.y) * smoothstep(0.0, 0.07, 1.0 - vUv.x) * smoothstep(0.0, 0.07, 1.0 - vUv.y);
  float d = fract(vUv.x * 0.8 + vUv.y * 0.55 + 0.15), sheen = smoothstep(0.3, 0.42, d) * (1.0 - smoothstep(0.42, 0.56, d));
  float smudge = 0.5 + 0.5 * sin(vUv.x * 23.0 + sin(vUv.y * 17.0) * 2.0) * sin(vUv.y * 19.0);
  vec3 col = vec3(0.03, 0.04, 0.042) * dim + c + vec3(0.07, 0.08, 0.08) * sheen * dim + vec3(0.012) * smudge * dim;
  gl_FragColor = vec4(col * mix(0.5, 1.0, e), 1.0);
}`;
function mirrorModel(w, h) {
  const g = new THREE.Group(), t = .035;
  const glass = new THREE.ShaderMaterial({ uniforms: { tMap: { value: (mirrorRig || mirrorRigMake()).rt.texture }, res: { value: new THREE.Vector2(1, 1) }, live: { value: 0 }, dim: { value: 1 } }, vertexShader: MIRROR_VS, fragmentShader: MIRROR_FS });
  level.perMat.push(glass);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass); gl.position.z = .022; g.add(gl); level.perGeo.push(gl.geometry);
  for (const [x, y, sx, sy] of [[0, h / 2 + t / 2, w + 2 * t, t], [0, -h / 2 - t / 2, w + 2 * t, t], [-w / 2 - t / 2, 0, t, h], [w / 2 + t / 2, 0, t, h]]) g.add(at(boxMesh(sx, sy, .03, 0xb8bec2), x, y, .016));
  g.add(at(boxMesh(w * .7, .025, .08, 0xd8dcdc), 0, -h / 2 - t - .012, .04)); // a little shelf, with a toothbrush cup nobody owns
  g.add(at(mesh(GEO.cyl, lambert(0x6fa8c8), .03, .09, .03), w * .22, -h / 2 - t + .045, .045));
  return { g, glass, gl };
}
/* where: hand-picked walls in LEVELS[].mirrors, [x, y, dx, dy, width, height], free of everything else */
function placeMirrors() {
  if (!level || level.mirrors) return; level.mirrors = [];
  for (const [x, y, dx, dy, w, h] of LEVELS[run.idx].mirrors || []) {
    if (cell(x + dx, y + dy) !== "#" || solidMove(cell(x, y))) continue;
    const m = mirrorModel(w, h); wallPlace(level, m.g, x, y, dx, dy, 0, EYE + .02);
    const n = new THREE.Vector3(-dx, 0, -dy), c = new THREE.Vector3((x + .5) * S + dx * S / 2, EYE + .02, (y + .5) * S + dy * S / 2).addScaledVector(n, .022);
    level.mirrors.push({ ...m, x: x + .5, y: y + .5, n, c, u: new THREE.Vector3(dy, 0, -dx), w, h, seen: 0, looked: 0 });
  }
}
const _mc = new THREE.Vector3(), _md = new THREE.Vector3(), _mf = new THREE.Vector3();
/* every frame before the main picture: the nearest mirror you can see gets your reflection */
function mirrorTick(dt) {
  const ms = level && level.mirrors; if (!ms || !ms.length || !run || run.mode !== "night") return;
  const R = mirrorRig || mirrorRigMake(); camera.updateMatrixWorld(); camera.getWorldPosition(_mc);
  let best = null, bd = 9;
  for (const m of ms) {
    m.glass.uniforms.live.value = 0; const dist = _mc.distanceTo(m.c); m.glass.uniforms.dim.value = 1 - Math.min(1, Math.max(0, (dist - 6) / 14)) * .8;
    const front = _md.copy(_mc).sub(m.c).dot(m.n); if (front < .15 || dist > bd) continue;
    if (!inView(m.c.x, m.c.y, m.c.z, m.x, m.y)) continue; best = m; bd = dist;
  }
  if (!best) { R.look = 0; return; }
  // you, mirrored through the glass: eye, gaze, and what the glass would show of it
  const m = best, k = _md.copy(_mc).sub(m.c).dot(m.n);
  const eye = _mf.copy(_mc).addScaledVector(m.n, -2 * k);
  camera.getWorldDirection(_md); _md.addScaledVector(m.n, -2 * _md.dot(m.n));
  R.t += dt;
  const tyaw = Math.atan2(_md.x, _md.z), tpitch = Math.asin(Math.max(-1, Math.min(1, _md.y)));
  let dy = tyaw - R.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); R.yaw += dy * Math.min(1, dt * 7); R.pitch += (tpitch - R.pitch) * Math.min(1, dt * 7); // a hair behind you. Just a hair.
  R.head.position.copy(eye); R.head.rotation.set(0, 0, 0); R.head.rotation.order = "YXZ"; R.head.rotation.y = R.yaw; R.head.rotation.x = -R.pitch * .8;
  R.body.position.copy(eye); R.body.rotation.y = R.yaw;
  R.lamp.position.copy(m.c).addScaledVector(m.n, -.15).add(_md.set(0, .25, 0)); R.lamp.intensity = lampVisible() ? 1.5 : inDarkness() ? .35 : .9;
  R.rim.position.copy(eye).addScaledVector(m.n, -.5).add(_md.set(0, .3, 0));
  // is your own face in the glass? (the foot of the perpendicular from your eye has to land on it)
  _md.copy(_mc).addScaledVector(m.n, -k).sub(m.c); const along = _md.dot(m.u), up = _md.y, inGlass = Math.abs(along) < m.w / 2 + .05 && Math.abs(up) < m.h / 2 + .12;
  m.looked = inGlass ? m.looked + dt : 0;
  if (!run.mirrorMsg && !run.mirrorHint && k < 6 && !inGlass) { run.mirrorHint = 1; setMsg("Da hängt ein Spiegel. Stell dich davor und schau rein.", 3.5); } // so nobody walks past it
  if (m.looked > .5 && !m.seen) { m.seen = 1; R.act = "laugh"; R.actT = 1.7; mirrorCackle(); if (!run.mirrorMsg) { run.mirrorMsg = 1; setMsg("Im Spiegel: du. Etwas weniger Haut als sonst. Er grinst. Du grinst nicht.", 4.5, true); } else if (Math.random() < .5) setMsg(pick(["Der Spiegel. Der Kittel steht dir. Der Rest eher nicht.", "Dein Spiegelbild zwinkert. Du nicht.", "„Nachtdienst steht dir“, sagt das Spiegelbild. Es hat keine Lippen."]), 3.5, true); }
  if (!inGlass && m.looked === 0 && m.seen && Math.random() < dt * .05) m.seen = 0; // looked away long enough: next time it greets you again
  mirrorAnimate(R, dt, inGlass);
  // render the skull into the texture, from your eye, as sharp as the rest of the picture
  renderer.getDrawingBufferSize(R.sz); const w = Math.max(64, R.sz.x), h = Math.max(64, R.sz.y);
  if (R.rt.width !== w || R.rt.height !== h) R.rt.setSize(w, h);
  m.glass.uniforms.res.value.copy(R.sz); m.glass.uniforms.live.value = 1;
  const prev = renderer.getRenderTarget(), ca = renderer.getClearAlpha(); renderer.getClearColor(R.clr);
  renderer.setRenderTarget(R.rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(R.sc, camera);
  renderer.setRenderTarget(prev); renderer.setClearColor(R.clr, ca);
}
/* what it does: chatters, laughs, winks, tilts its head, rolls its eyes. Mostly when you are looking. */
function mirrorAnimate(R, dt, looking) {
  if (R.actT > 0) R.actT -= dt; else if (R.act) R.act = null;
  if (looking && !R.act && (R.nextT -= dt) <= 0) { R.nextT = 2.5 + Math.random() * 3.5; R.act = pick(["laugh", "wink", "tilt", "roll", "laugh", "chatter"]); R.actT = R.act === "tilt" ? 1.4 : R.act === "roll" ? 1.6 : R.act === "wink" ? .5 : 1.5; if (R.act === "laugh") mirrorCackle(); if (R.act === "chatter") mirrorCackle(.5); }
  const t = R.t, a = R.act, k = Math.min(1, R.actT * 3);
  R.jaw.rotation.x = a === "laugh" ? .06 + Math.abs(Math.sin(t * 21)) * .34 * k : a === "chatter" ? .03 + Math.abs(Math.sin(t * 34)) * .1 : .03 + Math.sin(t * 1.7) * .02;
  R.skull.position.y = a === "laugh" ? Math.abs(Math.sin(t * 21)) * .008 * k : 0;
  R.skull.rotation.z = a === "tilt" ? Math.sin(Math.min(1, (1.4 - R.actT) * 3) * Math.PI / 2) * .38 * k : Math.sin(t * 1.3) * .05;
  R.skull.rotation.x = a === "laugh" ? -.12 * k : 0;
  R.pupils[0].scale.y = .0085; R.pupils[1].scale.y = a === "wink" ? .0085 * Math.abs(Math.cos(Math.min(1, (.5 - R.actT) * 2) * Math.PI)) + .0004 : .0085;
  const rx = a === "roll" ? Math.cos(t * 9) * .009 : 0, ry = a === "roll" ? Math.sin(t * 9) * .008 : 0;
  R.pupils[0].position.set(-.036 + rx, ry, .095); R.pupils[1].position.set(.036 + rx, ry, .095);
}
/* a dry, bony cackle: teeth on teeth */
function mirrorCackle(len = 1) {
  for (let i = 0; i < 9 * len; i++) { noise(i * .11, .05, 2600 + (i % 2) * 500, 5, .03); tone(240 - i * 9, i * .11, .05, "square", .008); }
  tone(90, 0, .5 * len, "sine", .025, 70);
}
