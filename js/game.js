/* Hospital Escape 3D · run state, environment, objectives, navigation, HUD, inventory, audio. */
const MAX_NERVES = () => settings.diff === "easy" ? 6 : 5;
let mode = "title"; // title | story | brief | intro | play | dialog | cpr | pause | dying | over | win
let run = null;
const player = { x: 0, y: 0, yaw: 0, pitch: 0, coffee: 0, busy: 0, airplane: 0, inv: 0, hidden: false, bob: 0, stun: 0, slip: 0, slipDir: [0, 0],
  channel: null, sprint: false, sneak: false, lamp: 100, lampOn: true, moveMag: 0, noiseT: 0 };
let msg = { text: "", t: 0 };
let call = null, lure = null, nerdLure = null, toastT = 0, labT = 0, blackout = 0, lightMul = 1, ceilPower = 1, zoneMsgT = 0, boltT = 0, nextBolt = 50, scare = null, scareCd = 20;

function newRun(m = "mission", route = "stay", place = "ward") {
  run = { idx: 0, step: 0, route, nerves: MAX_NERVES(), energy: 100, minutes: 0, tasks: [], tasksTotal: 0, duties: [], callsAcc: 0, callsDec: 0, papers: 0, lives: 0, talks: 0, coauthor: 0, spa: 0, reaFail: false,
    flags: new Set(), offers: new Set(), inv: { "2": 1, c: 1, p: 5, f: 3, m: 2 }, goodwill: {}, callbacks: [], pageT: null, picked: new Set(), nextCall: 75 + Math.random() * 30, rea: null, reaRandomT: null, reaScriptT: null, nextBlackout: 18, wasDark: false,
    announceT: 170 + Math.random() * 60, lostMin: 0 };
  run.mode = m;
  /* there is only one meter now: energy. "Nerves" in older content are 20 % steps of it. */
  Object.defineProperty(run, "nerves", { get() { return Math.ceil(run.energy / 20); }, set(v) { run.energy = Math.max(0, Math.min(100, v * 20)); }, configurable: true });
  if (m === "mission") run.idx = ROUTES[route].floors[0];
  if (m === "night") Object.assign(run, { place, idx: LEVELS.findIndex(l => l.key === (place === "er" ? "nightER" : "night")), minutes: NIGHT_START, nightDone: 0, nightFail: 0, hour: -1, task: null, taskT: 12, horrorT: 40, hildeSeen: 0, nightBlackouts: false, zT: null });
}
const mission = () => ROUTES[run.route || "stay"];
const missionFloors = () => mission().floors;
const isLastFloor = () => run.mode === "mission" && run.step >= missionFloors().length - 1;
const nextLevel = () => LEVELS[missionFloors()[run.step + 1]];
const floorLabel = i => LEVELS[i].short.split(" · ")[1] || LEVELS[i].short;
const onSafeTile = () => cell(Math.floor(player.x), Math.floor(player.y)) === "_";
const playerSafe = () => onSafeTile() && !safeRoomOpen(Math.floor(player.x), Math.floor(player.y)); // survival: open door = no refuge

function loadFloor(idx) {
  clearRea(); if (typeof gfxDirty !== "undefined") gfxDirty = false;
  const L = LEVELS[idx];
  renderer.shadowMap.enabled = !!settings.shadows; sun.castShadow = !!settings.shadows && !ENV[L.env].dark; flashlight.castShadow = !!settings.shadows && !!ENV[L.env].dark;
  buildLevel(idx);
  player.x = level.start[0] + .5; player.y = level.start[1] + .5; player.yaw = level.startYaw; player.pitch = 0;
  Object.assign(player, { coffee: 0, busy: 0, inv: 0, hidden: false, stun: 0, slip: 0, channel: null, lampOn: true });
  if (ENV[L.env].dark) player.lamp = Math.max(player.lamp, 70);
  lure = null; nerdLure = null; blackout = 0; scare = null; endCall(); run.callsHere = 0; spookReset(); player.fallT = 0;
  run.pageT = run.callbacks.length >= 2 ? 8 : null;
  run.reaRandomT = L.reaRandom ? 45 + Math.random() * 30 : null;
  run.reaScriptT = L.reaScript || null;
  run.nextBlackout = 16 + Math.random() * 8;
  $("hudFloor").textContent = L.short;
  if (run.mode === "mission") prepareMissionFloor();
  setMsg(run.mode === "night" ? "Nachtdienst. Überlebe bis 07:30." : "Feierabend war um 17:00. Leise raus.", 0);
  if (run.mode === "night") player.lamp = 100;
  naviT = 0; applyEnv(true); updateHud(); renderInv();
}

// ---------- environment ----------
const currentEnv = () => { const L = LEVELS[run.idx]; return ENV[L.envOn && run.flags.has("power") ? L.envOn : L.env]; };
const cellarDark = () => LEVELS[run.idx].env === "cellar" && !run.flags.has("power");
const inDarkness = () => currentEnv().dark || lightMul < .45;
function applyEnv(force) {
  const env = currentEnv(), bo = blackout > 0;
  const tile = level ? level.dark[Math.floor(player.y) * GW + Math.floor(player.x)] : 0;
  const dim = level && level.dim && level.dim.has(Math.floor(player.y) * GW + Math.floor(player.x)); // the shabby doctors' room: one lamp left
  const target = bo ? .06 : (tile && !env.dark ? .32 : dim ? .52 : 1);
  lightMul += (target - lightMul) * (force ? 1 : .06);
  const bolt = boltT > 0 ? .35 : 0; // the light comes in through the windows, the room only catches a little of it
  const dawn = run && run.mode === "night" ? Math.max(0, Math.min(1, (run.minutes - NIGHT_DAWN) / 60)) : 0;
  hemi.intensity = (env.hemi * .55 + dawn * .45) * lightMul + bolt * .6; amb.intensity = (env.amb * .45 + dawn * .15) * lightMul; sun.intensity = (env.dir * 2.6 + dawn * .5) * lightMul;
  scene.environment = bo || env.dark ? ENV_DARK : ENV_BRIGHT;
  ceilPower = bo ? 0 : (run && run.mode === "night" ? .3 + dawn * .6 : env.dark ? (cellarDark() ? 0 : .7) : 1.15) * Math.max(.25, lightMul); // night: only the emergency lights
  const fogC = new THREE.Color(bo ? 0x030504 : env.fog); if (!env.dark && !bo) fogC.multiplyScalar(.74); if (dawn) fogC.lerp(new THREE.Color(0x6a5a6a), dawn * .8);
  if (!env.dark) fogC.lerp(new THREE.Color(0x0a0d0c), 1 - lightMul);
  scene.fog.color.copy(fogC); scene.background.copy(fogC);
  const fk = env.dark ? 1 : 1.5; scene.fog.near = bo ? 1 : env.near * fk * (.4 + .6 * lightMul); scene.fog.far = bo ? 10 : (env.far * fk + dawn * 12) * (.45 + .55 * lightMul);
  const need = inDarkness() || bo;
  flashlight.intensity = need && player.lampOn ? (player.lamp > 0 ? 1.7 : (Math.random() < .3 ? .4 : .1)) : 0;
  fpHand.visible = need;
  if (fpHand.userData.glow) { const on = flashlight.intensity > .3; fpHand.userData.glow.visible = false; /* no glowing bulb: you never see the lens from behind */ if (fpHand.userData.beam) fpHand.userData.beam.visible = on; fpHand.userData.lens.material.color.setHex(on ? 0xfff6dd : 0x3a3a3a); }
  if (level && (force || bo !== level.lastBo)) { level.lastBo = bo; level.panelMat.color.setHex(bo || cellarDark() ? 0x2a2d2b : env.lamp); for (const gl of level.glow || []) gl.visible = !(bo || cellarDark()); }
  if (level && level.windowMat) level.windowMat.color.setHex(boltT > 0 ? 0xffffff : 0x8a9ab0);
  if (level && level.boltMat) level.boltMat.opacity = boltT > 0 ? 1 : 0; // the bolt itself, only while it strikes
  if (level && level.outsideMat) { // first light behind the windows: the night skyline gives way to a pink-orange morning
    if (dawn > .3 && !level.dawnSky) { level.dawnSky = true; level.outsideMat.map = skylineTex(true); level.outsideMat.needsUpdate = true; }
    if (boltT > 0) level.outsideMat.color.setRGB(5, 5.2, 6); else if (level.dawnSky) level.outsideMat.color.setRGB(1.05, .78 + dawn * .2, .62 + dawn * .3); else level.outsideMat.color.setRGB(.69 + dawn * .8, .69 + dawn * .5, .72 + dawn * .2); }
}
const lampVisible = () => inDarkness() && player.lampOn && player.lamp > 0;

// ---------- objectives & navigation ----------
const bouncersTotal = () => level ? level.enemies.filter(e => e.type === "U").length : 0;
const bouncersCleared = () => level ? level.enemies.filter(e => e.type === "U" && e.cleared).length : 0;
function objectives() {
  if (run.mode === "night") {
    const left = Math.max(0, NIGHT_END - run.minutes), list = [];
    if (run.minutes >= NIGHT_END - 30) list.push({ id: "handover", title: "Übergabe 07:30", text: run.minutes >= NIGHT_END ? `Jetzt ${nightSafeTo()}: Übergabe!` : `Um 07:30 ${nightSafeIn()} sein (Übergabe)`, main: true, at: "safe", done: false, how: "Sicherer Raum mit braunem Holzboden (Arztzimmer / Personalraum)" });
    if (run.task) list.push({ id: "task", title: "Pager · " + nightRoom(run.task.room), text: run.task.text + " (" + Math.max(0, Math.ceil(run.task.deadline - run.minutes)) + " Min.)", main: true, at: "task", done: false });
    list.push({ id: "alive", title: "Niemand stirbt", text: run.rea && !run.rea.done ? "🚨 Reanimation läuft: sofort hin!" : `Bei Reanimationsalarm sofort hin · ${run.lives || 0} gerettet`, main: true, done: false, brief: "Regel 2: Kommst du bei einem Reanimationsalarm zu spät, ist die Nacht vorbei. Solange du reanimierst, lässt dich jeder in Ruhe." });
    list.push({ id: "hide", title: "Unentdeckt bleiben", text: `Niemand darf dich finden · gefunden ${run.found || 0}/3`, main: true, done: false, brief: "Patienten mit roten Augen, Nachtschwestern, Hildegard: Wer dich erwischt, zählt. Dreimal, und die Nacht ist vorbei." });
    list.push({ id: "survive", title: "Überleben bis 07:30", text: `Überlebe bis 07:30 (noch ${Math.floor(left / 60)} h ${String(Math.floor(left % 60)).padStart(2, "0")})`, main: true, done: false, brief: "Erledige die Pager-Aufgaben, bevor die Zeit abläuft. Versteck dich im Arztzimmer, wenn es zu viel wird." });
    return list;
  }
  const L = LEVELS[run.idx], R = mission(), last = isLastFloor();
  const list = [], fin = [];
  for (const o of L.objectives) {
    if (!o.main || (o.for && !o.for.includes(run.route))) continue;
    (o.fin ? fin : list).push({ ...o, text: typeof o.text === "function" ? o.text() : o.text, done: o.done ? o.done() : run.flags.has(o.id) });
  }
  for (const g of R.goals) if (g.lvl === run.idx) list.push({ ...g, main: true, route: R.name, text: typeof g.text === "function" ? g.text() : g.text, done: goalDone(g) });
  if (last && level && level.boss) list.push({ id: "boss", title: "Endgegner: " + level.boss.def.name, text: level.boss.def.name + " sucht dich. Endkampf!", main: true, at: "boss", done: !!level.boss.cleared, boss: true,
    how: "Kein Entkommen: Er kommt zu dir. Endkampf!", brief: level.boss.def.line });
  list.push(...fin);
  if (!L.final) list.push(last
    ? { id: "exit", title: "Haupteingang", text: "Raus! " + R.ride[0].toUpperCase() + R.ride.slice(1) + " wartet", brief: "Der Haupteingang. Dahinter: Freiheit. Und " + R.ride + ".", main: true, at: "exit", done: false, isExit: true }
    : { id: "exit", title: "Treppenhaus", text: "Treppenhaus → " + floorLabel(missionFloors()[run.step + 1]), brief: "Die Brandschutztür ist offen. Treppe runter. Oder Aufzug, wenn du Nerven hast.", main: true, at: "exit", done: false, isExit: true });
  return list;
}
const goalDone = g => g.done ? g.done() : run.flags.has(g.id);
function routeReady(k) { return ROUTES[k].goals.every(goalDone); }
function routeMissing(k) { return ROUTES[k].goals.filter(g => !goalDone(g)).map(g => g.title); }
const exitOpen = () => objectives().every(o => !o.main || o.done || o.isExit);
function currentObjective() {
  const obj = objectives();
  return obj.find(o => o.main && !o.done && !o.isExit) || (exitOpen() ? obj.find(o => o.isExit) : null) || obj.find(o => !o.done);
}
function targetOf(o) {
  if (!o || !o.at) return null;
  if (o.at === "task") return run.task ? [run.task.x + .5, run.task.y + .5] : null;
  if (o.at === "exit") return level.exit ? [level.exit[0] + .5, level.exit[1] + .5] : null;
  if (o.at === "rea") return run.rea && !run.rea.done ? [run.rea.x + .5, run.rea.y + .5] : (level.reaSpot ? [level.reaSpot[0] + .5, level.reaSpot[1] + .5] : null);
  if (o.at === "safe") { const rg = level.safeRooms[0]; if (rg) { const [x, y] = rg.tiles[Math.floor(rg.tiles.length / 2)]; return [x + .5, y + .5]; } return level.start ? [level.start[0] + .5, level.start[1] + .5] : null; }
  if (o.at === "boss") return level.boss && !level.boss.cleared ? [level.boss.x, level.boss.y] : null;
  if (o.at === "bouncer") { const e = level.enemies.find(e => e.type === "U" && !e.cleared); return e ? [e.x, e.y] : null; }
  const [kind, key] = o.at.split(":");
  if (kind === "friend") { const f = level.friends.find(f => f.kind === key); return f ? [f.x, f.y] : null; }
  if (kind === "item") { const it = level.items.find(i => i.kind === key && !i.taken); return it ? [it.wx, it.wy] : null; }
  if (kind === "prop") { const p = level.props.find(p => p.kind === key && (!p.goal || p.goal === o.id)); return p ? [p.x, p.y] : null; }
  if (kind === "enemy") { const e = level.enemies.filter(e => e.type === key && !e.done && !e.gone).sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0]; return e ? [e.x, e.y] : null; }
  return null;
}
let naviT = 0, naviTarget = null;
function updateNavi(dt) {
  naviT -= dt; if (naviT > 0) return; naviT = .35;
  const o = run.rea && !run.rea.done ? { at: "rea" } : currentObjective();
  naviTarget = targetOf(o);
  const nv = level.navi;
  const offline = LEVELS[run.idx].fogOfWar && !run.flags.has("power");
  if (!naviTarget || !settings.navi || offline) { nv.count = 0; if (level.chev) level.chev.count = 0; if (level.chevOut) level.chevOut.count = 0; return; }
  const path = bfs(Math.floor(player.x), Math.floor(player.y), Math.floor(naviTarget[0]), Math.floor(naviTarget[1]), true, playerPass);
  if (!path) { nv.count = 0; if (level.chev) level.chev.count = 0; if (level.chevOut) level.chevOut.count = 0; return; }
  // subtle floor arrows every ~1.8 m along the path (no more thick painted line)
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const pts = [[player.x, player.y]].concat(path.slice(1).map(([x, y]) => [x + .5, y + .5]));
  let c = 0, walked = 0, next = .8; const ch = level.chev;
  for (let i = 0; i < pts.length - 1 && c < 14; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], len = Math.hypot(bx - ax, by - ay); if (len < .01) continue;
    const yaw = Math.atan2(bx - ax, by - ay); q.setFromAxisAngle(up, yaw + Math.PI);
    while (next <= walked + len && c < 14) { const k = (next - walked) / len; pos.set((ax + (bx - ax) * k) * S, .02, (ay + (by - ay) * k) * S); m.compose(pos, q, sc); if (level.chevOut) level.chevOut.setMatrixAt(c, m); ch.setMatrixAt(c++, m); next += .85; }
    walked += len;
  }
  nv.count = 0; nv.instanceMatrix.needsUpdate = true; if (ch) { ch.count = c; ch.instanceMatrix.needsUpdate = true; } if (level.chevOut) { level.chevOut.count = c; level.chevOut.instanceMatrix.needsUpdate = true; }
}

// ---------- HUD ----------
/* "what now?" – every objective gets a one-line how-to plus distance and direction */
function howTo(o) {
  if (!o) return "";
  if (o.how) return typeof o.how === "function" ? o.how() : o.how;
  if (o.isExit || o.at === "exit") return "Grünen Treppenhaus-Schildern folgen · oder Aufzug (⇅)";
  if (o.at === "rea") return "Hin und AKTION: Herzdruckmassage im Takt tippen";
  if (o.at === "bouncer") return "Orthopäden ansprechen: Shake, Fachwissen oder Armdrücken";
  if (o.at === "task") return (nightER() ? "In die Kabine" : "Ins Zimmer") + ", AKTION: versorgen";
  if (o.id === "survive") return nightSafe() + " = sicher · Hildegard nie aus den Augen lassen";
  const [kind, key] = (o.at || "").split(":");
  if (kind === "friend") return (FRIENDS[key] ? FRIENDS[key].name : "Person") + " ansprechen (grüner Punkt)";
  if (kind === "item") return (ITEMS[key] ? ITEMS[key].name : "Gegenstand") + " aufheben (gelber Punkt)";
  if (kind === "enemy") return (TYPES[key] ? TYPES[key].role : "Person") + " finden und reden";
  if (kind === "prop") return { t: "Am Automaten AKTION drücken", "=": "Mit Ticket: AKTION an der Schranke", j: "AKTION: einsteigen", grab: "Hingehen, AKTION: mitnehmen (★ Schild)", film: "Hingehen, AKTION: Reel drehen", L: "Zum Spind in der Umkleide, AKTION", y: "Am Schalter AKTION gedrückt halten", pc: "Am Computer im Arztzimmer AKTION", photo: "Hingehen, AKTION: Beweisfoto", stamp: "AKTION: Stempel abholen", meds: "AKTION: einpacken", G: "Sicherungskasten: AKTION" }[key] || "Hingehen und AKTION drücken";
  return "";
}
const ARROWS = ["⬆", "↗", "➡", "↘", "⬇", "↙", "⬅", "↖"];
/* the yellow note opens up for a few seconds when the goal changes (and on tap), otherwise it is one line */
let noteT = null;
function freshNote(ms = 8000) { const m = $("mission"); m.classList.add("open"); clearTimeout(noteT); noteT = setTimeout(() => m.classList.remove("open"), ms); }
function updateMissionHow(cur) {
  const el = $("missionHow"); if (!el) return;
  const how = howTo(cur), t = cur ? targetOf(cur) : null;
  let where = "";
  if (t && level) {
    const dx = t[0] - player.x, dy = t[1] - player.y, d = Math.hypot(dx, dy) * S;
    const rel = Math.atan2(-dx, -dy) - player.yaw, k = ((Math.round(-rel / (Math.PI / 4)) % 8) + 8) % 8;
    where = d < 2.2 ? "hier!" : `${Math.round(d)} m ${ARROWS[k]}`;
  }
  el.innerHTML = (how ? esc(how) : "") + (where ? ` <i>· ${where}</i>` : "");
  el.hidden = !how && !where;
}
function setMsg(text, secs, alert) {
  msg = { text, t: secs }; const el = $("hudMsg"); el.textContent = text; el.classList.toggle("alert", !!alert);
  // the goal already stands on the yellow note: in portrait the pager line only shows news and states
  el.parentNode.classList.toggle("live", secs > 0 || !/^(Ziel:|Zum Auto)/.test(text));
}
function updateHud() {
  let h = "";
  $("hudNerves").hidden = run.mode !== "night";
  if (run.mode === "night") { // found so far: a red skull per time, a green heart for every chance left
    const f = Math.min(3, run.found || 0), el = $("hudNerves");
    for (let i = 0; i < 3; i++) h += i < f ? '<span class="dead">☠&#xFE0E;</span>' : '<span class="alive">♥&#xFE0E;</span>';
    el.innerHTML = h + `<small>${f}/3 gefunden</small>`; el.setAttribute("aria-label", f + " von 3 Mal gefunden");
    if (el.dataset.f != null && +el.dataset.f < f) { el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); } el.dataset.f = f; }
  run.tasks = run.tasks || [];
  $("chipDuty").textContent = "DIENSTE " + run.duties.length; $("chipDuty").classList.toggle("warn", run.duties.length > 0);
  const obj = objectives(), cur = currentObjective(), mains = obj.filter(o => o.main && !o.isExit);
  $("missionHead").textContent = run.mode === "night" ? "Nachtdienst" : cur && cur.boss ? "Endgegner" : cur && cur.isExit ? (isLastFloor() ? "Fast geschafft" : "Weiter") : cur && cur.route ? `${mission().av} Exit-Liste · ${goalsDoneCount()}/${mission().goals.length}` : `Hindernis · ${floorLabel(run.idx)}`;
  const mt = cur ? cur.text : "Zum Auto!";
  if ($("missionText").textContent !== mt) { $("missionText").textContent = mt; freshNote(); }
  updateMissionHow(cur);
  updateRouteChip();
  updateEnergy();
}
/* the energy bar: shows %, flashes when you lose some, turns red and blinks at 25 % and below */
function energyHit() { const b = $("energyBox"); if (!b) return; b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); }
function updateEnergy() {
  const e = Math.max(0, Math.round(run.energy));
  if (run.lastE != null && e < run.lastE - .5 && performance.now() - (run.lastHitAt || 0) > 900 && run.lastE - e >= 3) { run.lastHitAt = performance.now(); energyHit(); }
  run.lastE = e;
  $("energyFill").style.width = e + "%"; $("energyFill").className = e <= 0 ? "empty" : e <= 25 ? "crit" : e < 50 ? "low" : ""; $("energyNum").textContent = e + " %";
  $("energyBox").classList.toggle("crit", e <= 25);
  // low energy: the bar blinks red, the screen edge pulses, and the pager warns once per dip
  document.body.classList.toggle("lowE", e > 0 && e <= 25 && (mode === "play" || mode === "dialog"));
  if (e > 0 && e <= 25 && !run.lowWarned && run.mode === "mission") { run.lowWarned = true; setMsg("⚠ Energie unter 25 %! Kaffee, Snack oder Sofa suchen, sonst Burnout.", 5, true); tone(520, 0, .18, "square", .04); tone(390, .22, .3, "square", .04); }
  if (e > 35) run.lowWarned = false;
  const dark = inDarkness(), chip = $("chipLamp");
  chip.hidden = !dark; chip.textContent = player.lampOn ? `🔦 ${Math.round(player.lamp)} % · sichtbar` : "🔦 aus · unsichtbar";
  chip.classList.toggle("warn", player.lampOn && player.lamp < 25); chip.classList.toggle("good", !player.lampOn);
}
function buffText() {
  const b = [];
  if (player.hidden) b.push("VERSTECKT");
  if (player.civil) b.push("🥼ZIVIL");
  if (player.noroT > 0) b.push("😷" + Math.ceil(player.noroT));
  if (player.phoneT > 0) b.push("📱" + Math.ceil(player.phoneT));
  if (player.busy > 0) b.push("📋" + Math.ceil(player.busy));
  if (player.coffee > 0) b.push("☕" + Math.ceil(player.coffee));
  if (player.airplane > 0) b.push("✈️" + Math.ceil(player.airplane));
  if (lure) b.push("📢" + Math.ceil(lure.t));
  return b.join(" ");
}
function addTask(t) { run.tasks.push(t); run.tasksTotal++; }
function addDuty(code) { code = code || pick(["WE", "WE", "N", "24", "RB"]); run.duties.push(code); return DUTIES[code]; }
function pen(o) {
  const st = [];
  // extra work someone dumps on you is paid on the spot: in minutes and energy, nothing to carry around
  const nt = o.tasks ? o.tasks.length : 0, mins = (o.mins || 0) + nt * 5;
  if (nt) run.tasksTotal += nt;
  if (mins) { run.minutes += mins; st.push({ text: "+" + mins + " Min" }); }
  const drain = (o.nerves || 0) * 15 + (o.energy || 0) + nt * 4;
  if (drain) { run.energy = Math.max(0, run.energy - drain); st.push({ text: "−" + drain + " % Energie" }); energyHit(); if (sfx.energyDown) setTimeout(sfx.energyDown, 250); }
  if (o.duties) for (let i = 0; i < o.duties; i++) st.push({ text: addDuty(o.dutyCode) });
  return st;
}
function gain(o) {
  const st = [];
  const up = (o.nerves || 0) * 15 + (o.energy || 0);
  if (up) { const before = run.energy; run.energy = Math.min(100, run.energy + up); if (run.energy > before) { st.push({ text: "+" + Math.round(run.energy - before) + " % Energie", good: true }); if (sfx.energyUp) setTimeout(sfx.energyUp, 250); } }
  if (o.text) st.push({ text: o.text, good: true });
  return st;
}
const good = text => ({ text, good: true });
const stampsHtml = st => st.map(s => `<span class="stamp${s.good ? " good" : ""}">${esc(s.text)}</span>`).join("");
let lastToastAt = 0;
const quiet = (ms = 18000) => performance.now() - lastToastAt > ms && !call && $("dlg").hidden;
function showToast(avatar, bg, who, line, stamps) {
  lastToastAt = performance.now();
  $("toastAvatar").textContent = avatar; $("toastAvatar").style.background = bg;
  $("toastWho").textContent = who; $("toastLine").textContent = line; $("toastStamps").innerHTML = stampsHtml(stamps || []);
  const t = $("toast"); t.hidden = false; t.classList.remove("pop", "swipe"); t.style.transform = ""; void t.offsetWidth; t.classList.add("pop"); toastT = Math.min(9, 3 + String(line || "").length / 28);
}
// swipe (or tap) messages away
function swipeAway(el, onGone) {
  let x0 = null, y0 = 0, dx = 0, dy = 0;
  const base = () => getComputedStyle(el).transform === "none" ? "" : "";
  el.addEventListener("pointerdown", e => { x0 = e.clientX; y0 = e.clientY; dx = dy = 0; el.setPointerCapture(e.pointerId); e.stopPropagation(); });
  el.addEventListener("pointermove", e => { if (x0 == null) return; dx = e.clientX - x0; dy = e.clientY - y0; el.style.translate = `${dx}px ${Math.min(0, dy)}px`; el.style.opacity = String(1 - Math.min(.8, Math.hypot(dx, dy) / 200)); e.stopPropagation(); });
  const end = e => { if (x0 == null) return; x0 = null; e.stopPropagation(); const far = Math.abs(dx) > 50 || dy < -40, tap = Math.hypot(dx, dy) < 6; el.style.translate = ""; el.style.opacity = ""; if (far || tap) { el.hidden = true; if (onGone) onGone(); } };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  for (const ev of ["touchstart", "touchmove", "touchend", "mousedown"]) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  void base;
}
swipeAway($("toast"), () => { toastT = 0; });

function flash(kind) { const f = $("flash"); f.className = ""; void f.offsetWidth; f.className = "on" + (kind ? " " + kind : ""); }

// ---------- inventory ----------
function addItem(k, n = 1) { run.inv[k] = (run.inv[k] || 0) + n; renderInv(); }
const hasItem = k => (run.inv[k] || 0) > 0;
function takeItem(k) { if (!hasItem(k)) return false; run.inv[k]--; if (!run.inv[k]) delete run.inv[k]; renderInv(); return true; }
const invSlots = () => INV_ORDER.filter(k => run.inv[k]).slice(0, document.body.classList.contains("land") ? 9 : 7);
function renderInv() {
  const box = $("inv"); box.innerHTML = "";
  invSlots().forEach(k => {
    const b = document.createElement("button"); b.type = "button"; b.className = "slot"; b.title = ITEMS[k].name + ": " + ITEMS[k].desc;
    b.setAttribute("aria-label", ITEMS[k].name + " benutzen"); b.dataset.k = k;
    b.innerHTML = `${ITEMS[k].emoji}${run.inv[k] > 1 ? `<i>${run.inv[k]}</i>` : ""}`;
    b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (mode === "play") useItem(k); });
    box.appendChild(b);
  });
}
function farthestTile() {
  const dm = distMap(Math.floor(player.x), Math.floor(player.y), playerPass); let best = -1, bi = 0;
  for (let i = 0; i < dm.length; i++) if (dm[i] > best && grid[(i / GW) | 0][i % GW] !== "_") { best = dm[i]; bi = i; }
  return [bi % GW, (bi / GW) | 0];
}
function useItem(k) {
  const def = ITEMS[k]; let st = [], line = "";
  if (sfx.useItem) sfx.useItem(k);
  switch (k) {
    case "1": takeItem(k); if (typeof achCount === "function" && achCount("coffee") >= 10) unlock("coffee"); player.coffee = 20; run.stamina = 100; player.winded = false; st = gain({ energy: 35 }).concat([good("Puste voll · 20 s ohne Ermüdung")]); line = "Lauwarm. Aus der Stationsküche. Gehört eigentlich Schwester Gertrud."; break;
    case "0": takeItem(k); st = gain({ energy: 55 }); line = "Schmeckt nach Gummibärchen und Reue."; break;
    case "$": takeItem(k); st = gain({ energy: 30 }); line = "Vom Pharmavertreter. Ethisch fragwürdig, aber lecker."; break;
    case "+": takeItem(k); st = gain({ energy: 75 }); line = "Dr. Glatts Wundercreme. Du glänzt. Innerlich auch."; break;
    case "2": takeItem(k); player.busy = 12; for (const e of level.enemies) if (!e.static && (e.state === "spot" || e.state === "sus")) { e.aw = 0; e.state = "idle"; } st = [good("12 s unsichtbar")]; line = "Klemmbrett hoch, Stirn runzeln, schnell gehen. Du bist jetzt so beschäftigt, dass dich niemand mehr sieht."; break;
    case "3": {
      takeItem(k); let n = 0;
      for (const e of level.enemies) if (!e.static && !e.done && Math.hypot(e.x - player.x, e.y - player.y) < 4 && los(player.x, player.y, e.x, e.y)) { e.stun = Math.max(e.stun, 7); e.aw = 0; e.state = "idle"; emote(e, "😵"); n++; }
      flash("mist"); sfx.spray(); st = [good(n ? n + " für 7 s eingenebelt" : "niemand getroffen")]; line = n ? "Hygieneoffensive! Alle in der Nähe desinfizieren sich erst mal die Augen. Sieben Sekunden lang." : "Pssscht. Niemand in Reichweite (etwa 12 Meter, mit Sicht). Spray verschwendet."; break;
    }
    case "4": takeItem(k); player.airplane = 60; if (call && !call.def.forced) endCall(); st = [good("60 s Ruhe")]; line = "Pieper im Flugmodus. Offiziell: Funkloch."; break;
    case "5": { takeItem(k); const [x, y] = farthestTile(); lure = { x, y, t: 12 }; st = [good("12 s Ruhe")]; line = "„Achtung: Kostenloser Kuchen in der Cafeteria!“ Alle rennen los."; sfx.ding(); break; }
    case "7": {
      takeItem(k); let n = 0; nerdLure = { x: player.x, y: player.y, t: 16 };
      for (const e of level.enemies) if (e.type === "I" && !e.done) { e.state = "nerd"; n++; }
      const p = new THREE.Group(); const b = itemModel("7"); p.add(b); p.add(at(sprite(labelTex("SELTENER FALL!", "#c0322a", "#fff"), 1.2, .22), 0, .6, 0));
      p.position.set(player.x * S, 0, player.y * S); level.group.add(p); nerdLure.mesh = p;
      st = [good(n ? n + " Nerds abgelenkt" : "Hingelegt")]; line = "Du legst den Fallbericht „Morbus Whipple mit Zebrastreifen“ hin. Jeder Internist im Umkreis kommt angerannt."; break;
    }
    case "6": takeItem(k); st = gain({ energy: 25 }); line = "Schmeckt nach Vanille und Kreidestaub. Eigentlich für die Orthopäden gedacht."; break;
    case "8": line = "Du rechnest deine Überstunden aus. Schlechte Idee. Heb ihn dir für Dr. PD Phil auf."; break;
    case "p": takeItem(k); { const n = throwPen(); st = [good(n ? n + " abgelenkt" : "Klack")]; line = n ? "Klack! Der Kuli landet irgendwo da hinten. Alle drehen sich um und gehen nachsehen. Kugelschreiber: das Schweizer Taschenmesser der Medizin." : "Klack. Niemand in der Nähe, der sich dafür interessiert. Der Kuli ist trotzdem weg."; } break;
    case "c": toggleCoat(); line = player.civil ? "Kittel aus. Ohne Kittel erkennt dich das Personal nicht mehr: nur ein weiterer müder Besucher. Patienten und Angehörige fragen dich dafür nach der Toilette." : "Kittel wieder an. Du bist wieder Ärztin oder Arzt. Leider."; st = [good(player.civil ? "Zivil" : "Kittel an")]; break;
    case "m": takeItem(k); player.noroT = 15; sfx.knock(); setTimeout(() => sfx.knock(), 350); for (const e of level.enemies) if (!e.static && Math.hypot(e.x - player.x, e.y - player.y) < 6) { e.aw = 0; e.state = "idle"; emote(e, "🤢"); e.investigate = { x: e.hx + .5, y: e.hy + .5, t: 5 }; }
      st = [good("15 s Abstand")]; line = pick(["Maske auf. „*hust* … Noro. Glaube ich.“ Der Flur leert sich schneller als bei einem Feueralarm.", "Du hustest dreimal feucht. Niemand will mehr eine „ganz kurze Frage“ stellen.", "„Ich war gerade in der Gastro.“ Das reicht. Alle treten zurück."]); break;
    case "f": takeItem(k); player.phoneT = 10; sfx.beep(); st = [good("10 s Ruhe vor dem Personal")]; line = pick(["„Ja, Herr Professor. Nein, Herr Professor. Die Studie, natürlich.“ Du redest mit niemandem. Alle machen einen Bogen um dich.", "„Ja, hier ist der Hintergrunddienst… nein, das kann ich nicht am Telefon…“ Niemand stört einen Arzt, der ernst ins Handy schaut.", "„Mhm. Mhm. Ganz schlechte Werte. Ich komme.“ Du gehst. Wohin, weiß keiner. Du auch nicht."]); break;
    case "9": takeItem(k); player.lamp = 100; player.lampOn = true; st = [good("Lampe 100 %")]; line = "Frische Batterie. Die letzte im Haus. Das Controlling weiß davon nichts."; break;
  }
  showToast(def.emoji, "#f3f8f1", def.name, line, st); updateHud();
}

// ---------- audio ----------
let actx = null, master = null, humGain = null, droneGain = null, noiseBuf = null;
function initAudio() {
  try {
    if (!actx) {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain(); master.gain.value = settings.sound ? (settings.vol ?? .9) : 0; master.connect(actx.destination);
      noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const hum = actx.createOscillator(); hum.type = "sawtooth"; hum.frequency.value = 100;
      const lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380;
      humGain = actx.createGain(); humGain.gain.value = 0; hum.connect(lp).connect(humGain).connect(master); hum.start();
      droneGain = actx.createGain(); droneGain.gain.value = 0; droneGain.connect(master);
      for (const f of [55, 55.7, 82.4]) { const o = actx.createOscillator(); o.type = "sine"; o.frequency.value = f; o.connect(droneGain); o.start(); }
    }
    if (actx.resume) actx.resume();
    if (typeof unlockPlayback === "function") unlockPlayback();
  } catch (e) { actx = null; }
}
function tone(freq, start, dur, type = "square", vol = .05, slideTo) {
  if (!actx) return;
  try { const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + start; o.type = type; o.frequency.setValueAtTime(freq, t0); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + .02); } catch (e) {}
}
function noise(start, dur, freq, q, vol, type = "bandpass") {
  if (!actx) return;
  try { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = actx.createGain(), t0 = actx.currentTime + start; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + dur + .05); } catch (e) {}
}

/* sounds built sample by sample, for what oscillators cannot fake: wood creaking, thunder rolling, someone whispering.
   Each kind is rendered a few times with different dice and then reused. */
const synthCache = {};
// a rattling breath: in (rising hiss through the throat), a catch, out (longer, lower), with the wet crackle of secretions on both
function fillBreath(d, sr) {
  const n = 2, len = d.length / sr; let lp = 0, bp = 0, lo = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / sr, cyc = t % (len / n), inh = cyc < .95, u = inh ? cyc / .95 : (cyc - 1.15) / 0.85;
    let env = 0; if (inh) env = Math.sin(Math.PI * u) ** .8 * .8; else if (cyc > 1.15 && cyc < 2.0) env = Math.sin(Math.PI * Math.min(1, u)) ** .6;
    const w = Math.random() * 2 - 1, f = inh ? 700 + 500 * u : 900 - 400 * u, q = .25; // a moving formant: the throat
    const k = 2 * Math.sin(Math.PI * f / sr); lo += k * bp; const hi = w - lo - q * bp; bp += k * hi;
    const rattle = (Math.sin(2 * Math.PI * (inh ? 23 : 17) * t + Math.sin(t * 9) * 2) > .55 ? 1 : .35) * (Math.random() < .015 ? 3 : 1); // gurgling, irregular
    lp += (bp * env * rattle - lp) * .35; d[i] = lp * .5;
  }
  let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] /= m || 1;
}
function synthBuf(key, variants, dur, fill) {
  if (!actx) return null;
  const list = synthCache[key] || (synthCache[key] = []);
  if (list.length < variants) { const sr = actx.sampleRate, b = actx.createBuffer(1, Math.ceil(dur * sr), sr); fill(b.getChannelData(0), sr); list.push(b); return b; }
  return list[(Math.random() * list.length) | 0];
}
function playBuf(b, vol, opts = {}) {
  if (!actx || !b) return;
  try { const src = actx.createBufferSource(), g = actx.createGain(), t0 = actx.currentTime + (opts.delay || 0); src.buffer = b; src.playbackRate.value = opts.rate || 1; g.gain.value = vol;
    let n = src.connect(g); if (opts.lp) { const f = actx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = opts.lp; n = n.connect(f); }
    if (actx.createStereoPanner && opts.pan) { const p = actx.createStereoPanner(); p.pan.value = opts.pan; n = n.connect(p); }
    n.connect(master); if (opts.echo) { const dl = actx.createDelay(), fb = actx.createGain(); dl.delayTime.value = opts.echo; fb.gain.value = .3; n.connect(dl); dl.connect(fb).connect(dl); dl.connect(master); setTimeout(() => { try { dl.disconnect(); fb.disconnect(); } catch (e) {} }, (b.duration + 3) * 1000); }
    src.start(t0); } catch (e) {}
}
// a resonator: rings at f with bandwidth bw when kicked (two poles)
function reson(f, bw, sr) { const r = Math.exp(-Math.PI * bw / sr), c = 2 * r * Math.cos(2 * Math.PI * f / sr), r2 = r * r; let y1 = 0, y2 = 0; return x => { const y = x + c * y1 - r2 * y2; y2 = y1; y1 = y; return y; }; }
// a door hinge: stick-slip at audio rate. The slips are the pitch (it glides up and down as the door swings), the wood rings, some slips catch and skip.
function fillCreak(d, sr) {
  const dur = d.length / sr, base = 120 + Math.random() * 90, up = .5 + Math.random() * .6, A = reson(1100 + Math.random() * 500, 160, sr), B = reson(2600 + Math.random() * 600, 260, sr);
  let ph = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / sr, u = t / dur, env = Math.min(1, t / .12) * Math.min(1, (dur - t) / .3) * (.7 + .3 * Math.sin(t * 9 + Math.sin(t * 3)));
    const f = base * (1 + up * Math.sin(Math.PI * u) ** 1.3) * (1 + (Math.random() - .5) * .08);
    ph += f / sr; let x = 0;
    if (ph >= 1) { ph -= 1; if (Math.random() > .06) x = (.5 + Math.random() * .5) * env; }
    d[i] = A(x) * .55 + B(x) * .25;
  }
  let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] /= m || 1;
}
// power cut: the line arcs and crackles, a breaker slams, the transformer hum sinks and dies, a tube ticks as it cools
function fillPowerCut(d, sr) {
  const R = reson(2900, 900, sr), H = reson(5200, 1400, sr); let gate = 1, gT = 0, lp = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / sr; let v = 0;
    if (t < .55) { // the arc: buzzing at mains frequency, chopped up, with sparks
      if ((gT -= 1) <= 0) { gT = sr / (30 + Math.random() * 110); gate = Math.random() < .7 ? .4 + Math.random() * .6 : 0; }
      const buzz = Math.sign(Math.sin(2 * Math.PI * 100 * t)) * .35 + Math.sin(2 * Math.PI * 300 * t) * .2, n = Math.random() * 2 - 1;
      const spark = Math.random() < .004 ? (Math.random() < .5 ? -1 : 1) * 2.2 : 0;
      v = gate * (buzz * .5 + R(n) * .05 + H(n) * .03) * (1 - t / .7) + H(spark) * .08;
    }
    const tb = t - .55; if (tb >= 0 && tb < .25) v += Math.sin(2 * Math.PI * 52 * tb) * Math.exp(-tb * 16) * .9 + (tb < .006 ? (Math.random() * 2 - 1) * .8 : 0); // the breaker
    const th = t - .56; if (th >= 0) { const f = 35 + 65 * Math.exp(-th * 2.2), a = Math.exp(-th * 1.6) * .35, w = 2 * Math.PI * f * th; v += a * (Math.sin(w) + .5 * Math.sin(2 * w) + .25 * Math.sin(3 * w)); } // the hum sinks away
    for (const tk of [1.45, 1.9]) { const x = t - tk; if (x >= 0 && x < .01) v += (Math.random() * 2 - 1) * .25 * (1 - x / .01); }
    lp += (v - lp) * .5; d[i] = Math.tanh(lp * 1.3);
  }
}
// an engine starting: the starter grinds a few times, it catches, revs once and settles into idle
function fillEngine(d, sr) {
  let ph = 0, lp = 0, lp2 = 0, pulse = 0; const R = reson(110, 60, sr);
  for (let i = 0; i < d.length; i++) {
    const t = i / sr, n = Math.random() * 2 - 1; let v = 0;
    if (t < 1.15) { const comp = Math.abs(Math.sin(Math.PI * 5.5 * t)) ** 2; ph += (180 + 30 * comp) / sr; v = ((ph % 1) * 2 - 1) * .25 * (.35 + comp) + n * .08 * comp; } // the starter: rr-rr-rr
    else {
      const tc = t - 1.15, fr = tc < .35 ? 16 + tc / .35 * 44 : 60 * Math.exp(-(tc - .35) * 1.7) + 28 * (1 - Math.exp(-(tc - .35) * 1.7)); // firing rate: catch, rev, idle
      ph += fr / sr; if (ph >= 1) { ph -= 1; pulse = 1; } pulse *= Math.exp(-1 / (sr * .022));
      v = R(n * pulse) * .0016 + pulse * Math.sin(2 * Math.PI * fr * 2 * t) * .35 + n * .05 * pulse;
      v *= Math.min(1, (d.length / sr - t) / .6); // fade
    }
    lp += (v - lp) * .25; lp2 += (lp - lp2) * .25; d[i] = Math.tanh(lp2 * 1.1);
  }
}
// something undead: a wet, low voice with a broken rattle in it, sliding down; sometimes bones clatter after
function fillUndead(d, sr) {
  const dur = d.length / sr, f0 = 75 + Math.random() * 35, F1 = reson(620, 120, sr), F2 = reson(1050, 160, sr), F3 = reson(2500, 300, sr), bones = Math.random() < .55;
  const C = reson(1700 + Math.random() * 400, 250, sr), boneT = []; if (bones) { let tb = dur * .72; for (let k = 0; k < 7 + (Math.random() * 6 | 0); k++) { boneT.push(tb); tb += .035 + Math.random() * .06; } }
  let ph = 0, lp = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / sr, u = Math.min(1, t / (dur * .7));
    const env = Math.min(1, t / .25) * Math.max(0, 1 - Math.max(0, t - dur * .5) / (dur * .2)) * (.75 + .25 * Math.sin(2 * Math.PI * 6.5 * t)); // swell, gurgle, die
    const f = f0 * (1 - .28 * u) * (1 + (Math.random() - .5) * .14); ph += f / sr;
    let g = 0; if (ph >= 1) { ph -= Math.random() < .12 ? 0 : 1; if (ph >= 1) ph -= 1; g = .6 + Math.random() * .4; } // vocal fry: irregular, sometimes a period is skipped
    const x = g * env + (Math.random() * 2 - 1) * .05 * env;
    let v = F1(x) * .5 + F2(x) * .3 + F3(x) * .08;
    for (const tb of boneT) { const y = t - tb; if (y >= 0 && y < .004) v += C((Math.random() * 2 - 1)) * .4; }
    lp += (v - lp) * .45; d[i] = lp;
  }
  let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] / (m || 1) * 1.6) * .85;
}
// thunder: maybe a crack first, then brown noise rolling in a few long swells, sinking into the floor
function fillThunder(close) {
  return (d, sr) => {
    let br = 0, lp = 0, lp2 = 0; const swells = [], n = 5 + (Math.random() * 3 | 0), dur = d.length / sr; let at = close ? .15 : .4;
    for (let k = 0; k < n; k++) { swells.push([at, .8 + Math.random() * 1.1, (1 - k / (n + 3)) * (.7 + Math.random() * .3)]); at += .45 + Math.random() * .6; } // the roll lasts: swell after swell, over four or five seconds
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, w = Math.random() * 2 - 1; br = (br + .02 * w) / 1.02; // brown noise
      let env = 0; for (const [s0, len, a] of swells) { const x = (t - s0) / len; if (x > -.3 && x < 3) env += a * (x < 0 ? (1 + x / .3) : Math.exp(-x * 1.3)); }
      env *= Math.exp(-t * .2) * Math.min(1, (dur - t) / .9); // dies away slowly, and fades out before the end
      const cut = .02 + .03 * Math.exp(-t * .8); lp += (br - lp) * cut; lp2 += (lp - lp2) * cut; // two poles, darker as it rolls on
      let v = lp2 * 26 * env;
      if (close && t < .35) v += w * Math.exp(-t * 18) * .55 + (Math.random() * 2 - 1) * Math.exp(-t * 9) * .2; // the crack
      d[i] = Math.tanh(v * 1.6);
    }
  };
}
// a whisper: breath through a mouth. Noise, shaped into syllables, with moving formants and a hiss on the s-sounds
function fillWhisper(d, sr) {
  const syl = []; let t = .1; const n = 5 + (Math.random() * 6 | 0);
  for (let k = 0; k < n; k++) { const len = .09 + Math.random() * .17; syl.push([t, len, 900 + Math.random() * 1700, 1800 + Math.random() * 1500, Math.random() < .3]); t += len + (Math.random() < .25 ? .18 : .03); }
  let lo = 0, bp = 0, lo2 = 0, bp2 = 0, hp = 0, prev = 0;
  for (let i = 0; i < d.length; i++) {
    const tt = i / sr, w = Math.random() * 2 - 1;
    const s = syl.find(x => tt >= x[0] - .02 && tt < x[0] + x[1] + .03); if (!s) { d[i] = 0; continue; }
    const u = (tt - s[0]) / s[1], env = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, u)))) ** .7;
    const fA = s[2] * (1 + .25 * u), fB = s[3] * (1 - .15 * u), q = .12;
    let f = 2 * Math.sin(Math.PI * fA / sr); lo += f * bp; const hi = w - lo - q * bp; bp += f * hi; // state-variable band-pass, formant 1
    f = 2 * Math.sin(Math.PI * fB / sr); lo2 += f * bp2; const hi2 = w - lo2 - q * bp2; bp2 += f * hi2; // formant 2
    hp = .92 * (hp + w - prev); prev = w; // the s
    d[i] = env * (s[4] ? hp * .18 + bp2 * .06 : bp * .1 + bp2 * .08);
  }
}
const sfx = {
  hit: () => { const v = Math.floor(Math.random() * 3); noise(0, .18, 160 + v * 40, .9, .22, "lowpass"); tone(95 - v * 10, 0, .22, "sine", .14, 45); if (v === 2) noise(.02, .06, 1800, 2, .05); }, // a dull thud, three kinds
  pick: () => { tone(880, 0, .08, "triangle", .08); tone(1320, .08, .1, "triangle", .08); },
  asystole: () => { if (!actx || !master) return; try { const g = actx.createGain(); g.gain.value = .09; g.connect(master); const v = asyVoice(g), t = actx.currentTime; asyBurst(v, t + .05, 7.6); v.stop(t + 7.9); } catch (e) {} }, // the ICU asystole alarm and the flatline after it, once
  paper: () => noise(0, .2, 3000, .8, .08), ring: () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 1400 : 1750, i * .07, .06, "square", .035); },
  floor: () => { tone(660, 0, .1, "triangle", .08); tone(880, .1, .1, "triangle", .08); tone(1100, .2, .2, "triangle", .08); },
  step: () => noise(0, .05, 350, 1.2, .04), zap: () => { noise(0, .25, 4000, .5, .2, "highpass"); tone(60, 0, .25, "square", .08); },
  slip: () => tone(500, 0, .35, "sine", .07, 120), alarm: () => { for (let i = 0; i < 4; i++) { tone(960, i * .5, .22, "square", .05); tone(770, i * .5 + .25, .22, "square", .05); } },
  creak: () => playBuf(synthBuf("creak2", 4, 1.2 + Math.random() * .6, fillCreak), .04, { pan: (Math.random() - .5) * 1.2, lp: 3200 }), // a door hinge, slowly, somewhere
  slam: () => { noise(0, .5, 120, .7, .25, "lowpass"); tone(55, 0, .4, "sine", .15, 35); }, whisper: () => playBuf(synthBuf("whisper", 5, 2, fillWhisper), .035, { pan: Math.random() < .5 ? -.8 : .8, echo: .11, lp: 4200 }), // right by your ear, left or right
  // power cut: arc and sparks, the breaker, the transformer dying
  powerDown: () => playBuf(synthBuf("powercut", 3, 2.2, fillPowerCut), .5),
  cpr: () => tone(140, 0, .08, "sine", .12), knock: () => noise(0, .15, 200, 1, .15, "lowpass"), spray: () => noise(0, .6, 5000, .4, .12, "highpass"),
  ding: () => { tone(1320, 0, .3, "sine", .06); tone(990, .25, .4, "sine", .06); }, stinger: () => { tone(110, 0, 1.6, "sawtooth", .04, 104); tone(116, 0, 1.6, "sawtooth", .03, 123); },
  car: () => playBuf(synthBuf("engine", 2, 3.4, fillEngine), .35), // Feierabend: the engine starts
  honk: () => { tone(415, 0, .35, "square", .05); tone(523, 0, .35, "square", .04); noise(.05, .5, 2600, 4, .05); }, // a horn and tyres
  spa: () => { tone(523, 0, .8, "sine", .05); tone(659, .2, .8, "sine", .05); tone(784, .4, 1, "sine", .05); },
  sus: () => tone(620, 0, .18, "sine", .04, 760), spot: () => { const v = Math.random() < .5; noise(0, .35, v ? 900 : 1300, 3, .05); tone(v ? 147 : 165, 0, .5, "triangle", .06, v ? 196 : 220); tone(73, 0, .6, "sine", .08); }, // a sharp breath and a low swell, no beep
  thunder: close => { const c = close === undefined ? Math.random() < .5 : close; playBuf(synthBuf(c ? "thunderN2" : "thunderF2", 3, 7, fillThunder(c)), c ? .5 : .5, { lp: c ? 1500 : 900 }); tone(32, c ? .1 : .4, 5, "sine", .1, 24); }, // deep, rolling, far or close
  tick: () => tone(1500, 0, .025, "triangle", .025), beep: () => tone(880, 0, .09, "sine", .04), door: () => { noise(0, .14, 260, 1, .14, "lowpass"); tone(190, .02, .3, "sawtooth", .018, 120); },
  lift: () => { tone(988, 0, .5, "sine", .05); tone(784, .35, .7, "sine", .05); },
  pa: () => { tone(523, 0, .8, "sine", .05); tone(659, .2, .8, "sine", .05); tone(784, .4, 1, "sine", .05); }, // the announcement gong
  undead: () => playBuf(synthBuf("undead", 4, 2.6 + Math.random() * .6, fillUndead), .025, { pan: (Math.random() - .5) * 1.4, echo: .19 }), // something undead groans, sometimes bones clatter
  thump: () => { for (let i = 0; i < 3; i++) { noise(i * .55, .2, 90, 1, .23, "lowpass"); tone(48, i * .55, .25, "sine", .138, 38); } }, // three blows behind a wall
  moan: () => ghostVoice(190 + Math.random() * 60, 3.2, .058), // a long, wavering voice with nobody behind it
  chime: () => { const n = [659, 622, 523, 494, 440]; for (let i = 0; i < 5; i++) tone(n[i] * (1 + (Math.random() - .5) * .02), i * .42, .9, "sine", .022); }, // a music box, out of tune, a little slower each time
  breath: () => playBuf(synthBuf("breath2", 3, 4.2, fillBreath), .05, { pan: (Math.random() - .5) * 1.2, lp: 2400 }), // rattling breath, close, very quiet
};
/* a voice with nothing behind it: two detuned sines, slow vibrato, swelling up and dying, with a short echo */
function ghostVoice(f, dur, vol) {
  if (!actx) return;
  try {
    const t0 = actx.currentTime, out = actx.createGain(), lp = actx.createBiquadFilter(), dl = actx.createDelay(), fb = actx.createGain();
    lp.type = "lowpass"; lp.frequency.value = 900; dl.delayTime.value = .23; fb.gain.value = .35;
    out.gain.setValueAtTime(.0001, t0); out.gain.exponentialRampToValueAtTime(vol, t0 + dur * .4); out.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    out.connect(lp); lp.connect(master); lp.connect(dl); dl.connect(fb).connect(dl); dl.connect(master);
    for (const k of [1, 1.006]) {
      const o = actx.createOscillator(), lfo = actx.createOscillator(), lg = actx.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(f * k, t0); o.frequency.linearRampToValueAtTime(f * k * .82, t0 + dur);
      lfo.frequency.value = 4.5 + Math.random(); lg.gain.value = f * .02; lfo.connect(lg).connect(o.frequency);
      o.connect(out); o.start(t0); lfo.start(t0); o.stop(t0 + dur + .1); lfo.stop(t0 + dur + .1);
    }
    setTimeout(() => { try { out.disconnect(); dl.disconnect(); fb.disconnect(); lp.disconnect(); } catch (e) {} }, (dur + 2) * 1000);
  } catch (e) {}
}

// declining a task: sometimes the PJ student takes it, sometimes the roster takes revenge
document.addEventListener("click", ev => {
  const b = ev.target.closest(".task-x"); if (!b || !run) return;
  const i = +b.dataset.i, t = run.tasks[i]; if (t == null) return;
  run.tasks.splice(i, 1); run.declined = (run.declined || 0) + 1;
  if (Math.random() < .5) showToast("🥺", "#6fcf97", "Abgelehnt", pick([`Jonas, der PJler, übernimmt „${t}“. Er ist begeistert. Noch.`, `„${t}“ landet im Fach vom Spätdienst. Der Spätdienst bist morgen wieder du, aber egal.`, `Du schreibst „${t}“ auf ein Post-it und klebst es an den Kühlschrank. Problem gelöst.`]), [good("Erledigt (irgendwie)")]);
  else showToast("📅", "#e2483d", "Abgelehnt", pick([`Der Oberarzt hat es gesehen. „${t}“ ist weg, dafür hast du Samstag Dienst.`, `Abgelehnt. Das Controlling vermerkt: „mangelnde Teamfähigkeit“. Und plant dich ein.`]), pen({ duties: 1 }));
  sfx.pick(); updateHud(); if (typeof clockWatch === "function") clockWatch();
});
