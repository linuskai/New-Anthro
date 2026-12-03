/* Hospital Escape 3D · input, stealth AI, hazards, events and the main update loop. */
const diffMul = () => settings.diff === "easy" ? .55 : .9;

// ---------- input ----------
const keys = new Set();
addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d", "q", "shift"].includes(k)) { keys.add(k); if (mode === "play") e.preventDefault(); }
  if (mode === "dialog") {
    if (["1", "2", "3", "4"].includes(k)) { chooseOption(+k - 1); e.preventDefault(); }
    else if ((k === "enter" || k === " " || k === "e") && dlgState && dlgState.chosen) { closeDialog(); e.preventDefault(); }
    return;
  }
  if (mode === "story" && (k === "enter" || k === " ")) { e.preventDefault(); storyNext(); return; }
  if (mode === "outro" && (k === "enter" || k === " ")) { e.preventDefault(); $("btnStoryNext").click(); return; }
  if (mode === "cpr" && (k === " " || k === "enter")) { cprPress(); e.preventDefault(); return; }
  if ((k === "enter" || k === " ") && ["title", "brief", "intro", "over", "win"].includes(mode)) {
    const id = { title: "btnStart", brief: "btnBrief", intro: "btnGo" }[mode] || "btnAgain";
    if (!$(id).closest(".overlay").hidden) { e.preventDefault(); $(id).click(); }
  }
  if (mode === "play") {
    if (k === "e") act();
    if (k === "c") toggleSneak();
    if (k === "f") toggleLamp();
    if (/^[1-6]$/.test(k)) { const s = invSlots()[+k - 1]; if (s) useItem(s); }
    if (call && (k === "y" || k === "j")) acceptCall();
    if (call && k === "n") declineCall();
    if (k === "p" || k === "escape") pause();
    if (k === "m") openMap();
    if (k === "b" || k === "tab") { e.preventDefault(); openMC(); }
  } else if (mode === "pause" && (k === "p" || k === "escape")) resume();
  else if (mode === "mc" && (k === "b" || k === "tab" || k === "escape")) { e.preventDefault(); closeMC(); }
  else if (mode === "map" && (k === "m" || k === "escape")) closeMap();
});
addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => { keys.clear(); clearInputs(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "play") pause(); });
document.addEventListener("gesturestart", e => e.preventDefault());

const touchLayer = $("touch");
// keep the host page from scrolling or swiping while you steer
for (const ev of ["touchstart", "touchmove"]) touchLayer.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
const ptr = { move: null, look: null };
let locked = false;
function clearInputs() { ptr.move = null; ptr.look = null; $("moveStick").hidden = true; $("lookStick").hidden = true; player.sprint = false; $("btnSprint").classList.remove("on"); }
touchLayer.addEventListener("pointerdown", e => {
  if (mode !== "play") return;
  if (e.pointerType === "mouse" && !locked && touchLayer.requestPointerLock) { try { const p = touchLayer.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) {} }
  const left = e.pointerType !== "mouse" && e.clientX < innerWidth * .45 && e.clientY > innerHeight * .42;
  if (left && !ptr.move) {
    ptr.move = { id: e.pointerId, ox: e.clientX, oy: e.clientY, vx: 0, vy: 0 };
    const st = $("moveStick"); st.style.left = e.clientX + "px"; st.style.top = e.clientY + "px"; $("moveKnob").style.transform = ""; st.hidden = false;
  } else if (!left && !ptr.look) {
    ptr.look = { id: e.pointerId, ox: e.clientX, oy: e.clientY, lx: e.clientX, ly: e.clientY, vx: 0, vy: 0, mouse: e.pointerType === "mouse" };
    if (settings.look === "stick" && !ptr.look.mouse) { const st = $("lookStick"); st.style.left = e.clientX + "px"; st.style.top = e.clientY + "px"; $("lookKnob").style.transform = ""; st.hidden = false; }
  } else return;
  try { touchLayer.setPointerCapture(e.pointerId); } catch (_) {}
  e.preventDefault();
});
function look(dx, dy, mouse) {
  const sens = (mouse ? .0042 : .0095) * settings.sens;
  player.yaw -= dx * sens;
  player.pitch = Math.max(-.65, Math.min(.55, player.pitch - dy * sens * .7 * (settings.invert ? -1 : 1)));
}
touchLayer.addEventListener("pointermove", e => {
  if (locked) return;
  if (ptr.move && e.pointerId === ptr.move.id) {
    let dx = e.clientX - ptr.move.ox, dy = e.clientY - ptr.move.oy; const d = Math.hypot(dx, dy), max = 50;
    if (d > max) { dx = dx / d * max; dy = dy / d * max; }
    $("moveKnob").style.transform = `translate(${dx}px, ${dy}px)`; $("moveKnob").classList.toggle("sneak", d > 6 && d < max * .55);
    ptr.move.vx = d > 6 ? dx / max : 0; ptr.move.vy = d > 6 ? dy / max : 0;
  } else if (ptr.look && e.pointerId === ptr.look.id) {
    if (settings.look === "stick" && !ptr.look.mouse) {
      let dx = e.clientX - ptr.look.ox, dy = e.clientY - ptr.look.oy; const d = Math.hypot(dx, dy), max = 50;
      if (d > max) { dx = dx / d * max; dy = dy / d * max; }
      $("lookKnob").style.transform = `translate(${dx}px, ${dy}px)`;
      ptr.look.vx = Math.abs(dx) > 5 ? dx / max : 0; ptr.look.vy = Math.abs(dy) > 8 ? dy / max : 0;
    } else { look(e.clientX - ptr.look.lx, e.clientY - ptr.look.ly, ptr.look.mouse); ptr.look.lx = e.clientX; ptr.look.ly = e.clientY; }
  }
});
const endPtr = e => {
  if (ptr.move && e.pointerId === ptr.move.id) { ptr.move = null; $("moveStick").hidden = true; }
  if (ptr.look && e.pointerId === ptr.look.id) { ptr.look = null; $("lookStick").hidden = true; }
};
touchLayer.addEventListener("pointerup", endPtr); touchLayer.addEventListener("pointercancel", endPtr); touchLayer.addEventListener("lostpointercapture", endPtr);
// iOS sometimes swallows the pointerup (system gestures, a second finger, a popup appearing under the thumb).
// Belt and braces: listen everywhere, and when no finger is on the screen any more, nothing can still be held.
addEventListener("pointerup", endPtr, true); addEventListener("pointercancel", endPtr, true);
let activeTouches = 0;
for (const t of ["touchstart", "touchmove", "touchend", "touchcancel"]) document.addEventListener(t, e => { activeTouches = e.touches.length; if (!activeTouches && (ptr.move || ptr.look || player.sprint)) clearInputs(); }, { capture: true, passive: true });
document.addEventListener("pointerlockchange", () => { locked = document.pointerLockElement === touchLayer; if (!locked) ptr.look = null; });
document.addEventListener("mousemove", e => { if (locked && mode === "play") look(e.movementX || 0, e.movementY || 0, true); });
const sprintBtn = $("btnSprint");
sprintBtn.addEventListener("pointerdown", e => { e.preventDefault(); player.sprint = true; sprintBtn.classList.add("on"); try { sprintBtn.setPointerCapture(e.pointerId); } catch (_) {} });
const sprintOff = () => { player.sprint = false; sprintBtn.classList.remove("on"); };
sprintBtn.addEventListener("pointerup", sprintOff); sprintBtn.addEventListener("pointercancel", sprintOff); sprintBtn.addEventListener("lostpointercapture", sprintOff);
function toggleSneak() { player.sneak = !player.sneak; $("btnSneak").classList.toggle("on", player.sneak); $("btnSneak").setAttribute("aria-pressed", player.sneak); }
function toggleLamp() { if (!inDarkness()) return; player.lampOn = !player.lampOn; sfx.tick(); setMsg(player.lampOn ? "Taschenlampe an. Du siehst mehr. Man sieht dich auch: von viel weiter weg, und wen du anleuchtest, der sieht dich sofort." : "Taschenlampe aus. Fast unsichtbar. Du siehst nur noch die roten Augen.", 3.5); updateEnergy(); }
$("btnSneak").addEventListener("pointerdown", e => { e.preventDefault(); if (mode === "play") toggleSneak(); });
onTap($("chipLamp"), () => { if (mode === "play") toggleLamp(); });
$("btnAct").addEventListener("pointerdown", e => { e.preventDefault(); if (mode === "play") act(); });
function moveInput() {
  let f = 0, s = 0;
  if (keys.has("w") || keys.has("arrowup")) f += 1;
  if (keys.has("s") || keys.has("arrowdown")) f -= 1;
  if (keys.has("d")) s += 1;
  if (keys.has("a")) s -= 1;
  if (f || s) { const d = Math.hypot(f, s); return [f / d, s / d]; }
  if (ptr.move) return [-ptr.move.vy, ptr.move.vx];
  return [0, 0];
}

// ---------- interaction ----------
let focus = null;
function findFocus() {
  const fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw);
  let best = null, bd = 9;
  const consider = (x, y, range, item) => { const dx = x - player.x, dy = y - player.y, d = Math.hypot(dx, dy); if (d > range) return; if (d > .55 && (dx * fx + dy * fy) / d < .1) return; if (d < bd) { bd = d; best = item; } };
  for (const f of level.friends) consider(f.x, f.y, 1.4, { type: "friend", ref: f, label: "Sprechen", name: FRIENDS[f.kind].name });
  for (const it of level.items) if (!it.taken) consider(it.wx, it.wy, 1.05, { type: "item", ref: it, label: "Nehmen", name: ITEMS[it.kind].name });
  if (run.route === "consult" && !run.flags.has("excel")) for (const e of level.enemies) if (e.type === "V" && !e.done && !e.gone) consider(e.x, e.y, 1.7, { type: "stampV", ref: e, label: "Excel holen", name: e.name });
  for (const e of level.enemies) if (e.type === "U" && !e.cleared) consider(e.x, e.y, 1.45, { type: "bouncer", ref: e, label: "Ansprechen", name: "Orthopäde" });
  if (level.boss && !level.boss.cleared) consider(level.boss.x, level.boss.y, 1.6, { type: "boss", ref: level.boss, label: "Kämpfen!", name: level.boss.def.name + " · Endkampf" });
  for (const p of level.props) {
    if (p.kind === "M" && p.uses < 3) consider(p.x, p.y, 1.35, { type: "machine", ref: p, label: "Automat", name: "Snackautomat" });
    if (p.kind === "L" && !run.flags.has("approbation")) consider(p.x, p.y, 1.35, { type: "locker", ref: p, label: "Öffnen", name: "Dein Spind" });
    if (p.kind === "G" && !run.flags.has("power")) consider(p.x, p.y, 1.35, { type: "fuse", ref: p, label: run.flags.has("fuse") ? "Reparieren" : "Ansehen", name: "Sicherungskasten" });
    if (p.kind === "bedhide") consider(p.x, p.y, 1.25, { type: "bedhide", ref: p, label: player.hidden ? "Aufstehen" : "Hinlegen", name: "Bett · neben dem Patienten" });
    if (p.kind === "w") consider(p.x, p.y, .95, { type: "cart", ref: p, label: player.hidden ? "Raus" : "Verstecken", name: "Wäschewagen" });
    if (p.kind === "v" && run.mode === "mission") consider(p.x, p.y, 1.5, { type: "board", ref: p, label: "Öffnen", name: "Mission Control" });
    if (p.kind === "W" && !p.used) consider(p.x, p.y, 1.4, { type: "spa", ref: p, label: "Liegen", name: "Wellness-Liege" });
    if (p.kind === "sofa" && (run.mode === "night" ? !(p.room.restT > run.minutes) : !p.room.rested)) consider(p.x, p.y, 1.3, { type: "sofa", ref: p, label: p.bed ? "Hinlegen" : "Ausruhen", name: p.bed ? "Bereitschaftsliege" : "Sofa" });
    if (p.kind === "t" && !run.flags.has("ticket")) consider(p.x, p.y, 1.35, { type: "ticket", ref: p, label: "Bezahlen", name: "Parkticket-Automat" });
    if (p.kind === "=" && !run.flags.has("barrier")) consider(p.x, p.y, 1.5, { type: "barrier", ref: p, label: "Ticket rein", name: "Schranke" });
    if (p.kind === "y" && !run.flags.has("vent")) consider(p.x, p.y, 1.4, { type: "vent", ref: p, label: "Einschalten", name: "Lüftung" });
    if (p.kind === "j") consider(p.x, p.y, 1.7, { type: "car", ref: p, label: "Einsteigen", name: run.route === "stay" ? "Dein Auto" : mission().ride });
  }
  for (const d of level.doors) {
    const tx = d.x + .5, ty = d.y + .5, inTile = Math.floor(player.x) === d.x && Math.floor(player.y) === d.y;
    if (!inTile) consider(tx, ty, 1.55, { type: "door", ref: d, label: d.open ? "Schließen" : "Öffnen", name: d.safe ? "Ruheraum" : "Tür" });
  }
  for (const p of level.props) {
    if (p.kind === "lift") consider(p.x, p.y, 1.3, { type: "lift", ref: p, label: "Rufen", name: "Aufzug" });
    if (p.kind === "locked") consider(p.x, p.y, 1.2, { type: "locked", ref: p, label: "Rütteln", name: p.name });
    if (p.kind === "pc") consider(p.x, p.y, 1.3, { type: "pc", ref: p, label: "Einloggen", name: "Computer (KIS 2003)" });
    if (p.kind === "phone") consider(p.x, p.y, 1.3, { type: "phone", ref: p, label: "Abheben", name: "Diensttelefon" });
    if (p.kind === "fire") consider(p.x, p.y, 1.3, { type: "fire", ref: p, label: "Feuermelder", name: "Nur im Notfall" });
    if (p.kind === "brew") consider(p.x, p.y, 1.3, { type: "brew", ref: p, label: "Kaffee", name: "Kaffeemaschine" });
    if (["photo", "stamp", "meds", "grab", "film"].includes(p.kind) && !run.flags.has(p.goal)) consider(p.x, p.y, 1.5, { type: "routeprop", ref: p, label: p.kind === "photo" ? "Fotografieren" : p.grab ? p.grab[1] : "Einpacken", name: BAG_NAMES[p.goal] || "Beweis" });
  }
  if (run.task && run.mode === "night") consider(run.task.x + .5, run.task.y + .5, 1.5, { type: "nighttask", label: "Versorgen", name: nightRoom(run.task.room) });
  if (run.rea && !run.rea.done) consider(run.rea.x + .5, run.rea.y + .5, 1.3, { type: "rea", label: "Reanimieren", name: "Patient ohne Puls" });
  return best;
}
function act() {
  if (!focus || player.channel) return;
  const f = focus;
  if (f.type === "friend") friendDialog(f.ref);
  else if (f.type === "item") pickupItem(f.ref);
  else if (f.type === "bouncer") bouncerDialog(f.ref);
  else if (f.type === "boss") encounter(f.ref);
  else if (f.type === "machine") {
    f.ref.uses++; const v = Math.random();
    if (v > .85) { addItem("4"); showToast("✈️", "#f3f8f1", "Snackautomat", "Statt Schokolade fällt ein alter Pieper heraus. Er hängt im Flugmodus fest. Perfekt.", [good("✈️ eingepackt")]); }
    else if (v < .45) { addItem("$"); showToast("🍩", "#f3f8f1", "Snackautomat", "Ein Donut fällt. 4,50 €. Du hattest 5 €. Kein Wechselgeld.", [good("🍩 eingepackt")]); }
    else if (v < .75) showToast("😤", "#f3f8f1", "Snackautomat", "Er klemmt. Du rüttelst. Er bleibt stur. Wartungsvertrag: gekündigt.", pen({ energy: 5 }));
    else { addItem("0"); showToast("🥫", "#f3f8f1", "Snackautomat", "Ein Energydrink! Das Universum mag dich heute.", [good("🥫 eingepackt")]); }
    sfx.knock(); updateHud();
  } else if (f.type === "locker") { run.flags.add("approbation"); sfx.pick(); showToast("📜", "#f2b33d", "Dein Spind", "Approbationsurkunde, eine alte Banane, 14 Kugelschreiber. Du nimmst die Urkunde.", [good("Approbation")]); updateHud(); }
  else if (f.type === "fuse") {
    if (!run.flags.has("fuse")) { showToast("⚡", "#f2c300", "Sicherungskasten", "Eine Sicherung fehlt. Der Hausmeister hat sicher Ersatz.", []); return; }
    player.channel = { t: 0, total: 2.6, label: "Einsetzen…", done: () => { run.flags.add("power"); blackout = 0; applyEnv(true); showToast("💡", "#f2c300", "Strom ist da!", "Licht! Die Tür zum Treppenhaus summt auf. Der Aufzug bleibt natürlich kaputt.", [good("Strom an")]); updateHud(); } };
  } else if (f.type === "bedhide") {
    player.hidden = !player.hidden;
    if (player.hidden) { sfx.step(); showToast("🛏️", "#9cc6e6", "Unter der Decke", pick(["Du legst dich neben Hr. Brösel und ziehst die Decke hoch. Er sagt: „Na endlich mal ein Arzt, der Zeit hat.“", "Unter der Decke. Der Patient neben dir flüstert: „Ich verrate nichts. Aber ich will morgen Schnitzel.“", "Du bist jetzt Flurbett 24b. Niemand schaut zweimal hin. Flurbetten sind unsichtbar, sagt das Controlling."]), [good("Versteckt")]); }
  } else if (f.type === "cart") { player.hidden = !player.hidden; if (player.hidden) setMsg("Im Wäschewagen. Riecht nach Station 4. Nicht bewegen.", 2.5); }
  else if (f.type === "board") openMC();
  else if (f.type === "vent") player.channel = { t: 0, total: 2.4, label: "Hebel umlegen…", done: () => { run.flags.add("vent"); showToast("🌬️", "#7a9a3a", "Operation Frischluft", pick(["Die Lüftung röchelt, hustet, läuft. Zum ersten Mal seit 2017 riecht die Station nach… Station.", "Ein Brummen. Dann ein Luftzug. Ein Gastroenterologe ruft: „Was ist das für ein komischer Geruch?“ Es ist frische Luft."]), [good("Lüftung an")]); updateHud(); } };
  else if (f.type === "spa") player.channel = { t: 0, total: 2.2, label: "Entspannen…", done: () => { f.ref.used = true; run.spa++; run.flags.add("spa"); sfx.spa(); showToast("🧖", "#f6c1d4", "Wellness-Liege", "Gurkenscheiben auf den Augen. Du vergisst kurz, dass du Ärztin oder Arzt bist.", gain({ energy: 40, nerves: 1 })); updateHud(); } };
  else if (f.type === "sofa" && run.mode === "night") player.channel = { t: 0, total: 3, label: "Schlafen…", done: () => { f.ref.room.restT = run.minutes + 85; run.minutes += 25; sfx.spa(); showToast("😴", "#2d3f8f", "Powernap", pick(["Du schläfst 25 Minuten. Der Pager schläft nicht. Er wartet nur.", "Du träumst vom Feierabend. Im Traum klingelt das Telefon. Auch in echt.", "Augen zu. Irgendwo flüstert jemand „Kurven…“. Augen wieder auf."]), gain({ energy: 45, nerves: 1 }).concat([{ text: "+25 Min" }])); updateHud(); } };
  else if (f.type === "nighttask") player.channel = { t: 0, total: 3, label: "Versorgen…", task: true, done: () => completeTask() };
  else if (f.type === "sofa") player.channel = { t: 0, total: 3, label: "Ausruhen…", done: () => { f.ref.room.rested = true; sfx.spa(); showToast("🛋️", "#c9a77a", "Durchatmen", pick(["Fünf Minuten Augen zu. Niemand kommt rein. Hier ist ja Arbeit.", "Du starrst an die Decke. Sie starrt zurück. Es ist schön.", "Im Radio läuft „Stayin' Alive“. Du lachst. Dann weinst du kurz. Dann geht's wieder."]), gain({ energy: 35, nerves: 1 })); updateHud(); } };
  else if (f.type === "ticket") ticketDialog();
  else if (f.type === "barrier") {
    if (!run.flags.has("ticket")) { showToast("🚧", "#c0322a", "Schranke", "„Bitte Ticket einführen.“ Du hast keins. Der Automat steht in der Notaufnahme.", []); return; }
    run.flags.add("barrier"); grid[Math.floor(f.ref.y)][Math.floor(f.ref.x)] = "."; f.ref.open = true; sfx.ding();
    showToast("🎫", "#1f9d55", "Schranke", "Piep. Sie öffnet sich. 12 € für 9 Stunden Überstunden-Parken. Fair.", [good("Schranke offen")]); updateHud();
  } else if (f.type === "car") { if (level.boss && !level.boss.cleared) { showToast(mission().boss.av, "#e2483d", mission().boss.name, "„Moment!“ " + mission().boss.name + " stellt sich dir in den Weg. Erst an mir vorbei.", []); return; } if (run.route === "stay" && !run.flags.has("key")) { showToast("🔑", "#c0322a", "Dein Auto", "Kein Schlüssel. Der liegt noch bei Dr. Kurz.", []); return; } finale(); }
  else if (f.type === "rea") startCpr();
  else if (f.type === "door") toggleDoor(f.ref);
  else if (f.type === "lift") liftDialog(f.ref);
  else if (f.type === "locked") { sfx.knock(); showToast("🔒", "#c0322a", f.ref.name, f.ref.text, []); makeNoise(3, .15); }
  else if (f.type === "pc") pcDialog();
  else if (f.type === "phone") phoneDialog();
  else if (f.type === "brew") brewDialog(f.ref);
  else if (f.type === "fire") fireAlarmDialog(f.ref);
  else if (f.type === "routeprop") {
    const p = f.ref; run.flags.add(p.goal); sfx.pick();
    if (p.kind === "photo") { flash(); tone(1800, 0, .05, "square", .05); showToast("📸", "#f2b33d", "Beweisfoto", pick(run.route === "botox" ? ["Klick. Vorher. Dr. Glatt wird ein Nachher daraus machen. Mit Filter.", "Klick. Dr. Kreuzband flext automatisch. Er spürt Kameras."] : ["Klick. Kevin wird das auf Folie 12 „Quick Wins“ packen.", "Klick. Im Hintergrund winkt eine Pflegekraft. Sie ahnt nicht, dass sie gerade „Optimierungspotenzial“ ist.", "Klick. Du fühlst dich schmutzig. Und sechsstellig."]), [good(BAG_NAMES[p.goal] || "Foto")]); }
    else if (p.kind === "film") { flash(); sfx.spa(); showToast(p.grab[0], "#c13584", "Reel im Kasten", p.grab[2], [good("Reel"), good("+3.200 Follower")]); }
    else if (p.kind === "stamp") showToast("🖃", "#2d3f8f", "Stempel", pick(["Ratsch. Ein Stempel, leicht schief. Behörden lieben schief.", "Ratsch. Das Datum ist von 2019. Egal, Stempel ist Stempel."]), [good(BAG_NAMES[p.goal])]);
    else if (p.kind === "grab") showToast(p.grab[0], "#1f9d55", BAG_NAMES[p.goal] || "Eingepackt", p.grab[2], [good(BAG_NAMES[p.goal] || "Eingepackt")]);
    else showToast("💊", "#1f9d55", "Reisetabletten", p.grab ? p.grab[2] : "Eingepackt.", [good("Reisetabletten")]);
    updateHud();
  }
  else if (f.type === "stampV") stampDialog(f.ref);
}

// ---------- movement ----------
const blocked = (x, y) => {
  const r = PLAYER_R;
  if (blockedAt(x - r, y - r) || blockedAt(x + r, y - r) || blockedAt(x - r, y + r) || blockedAt(x + r, y + r)) return true;
  const c = .15;
  for (const k of level.colliders) if (x + c > k.x0 && x - c < k.x1 && y + c > k.y0 && y - c < k.y1) return true;
  return false;
};
function stepAxis(dx, dy) {
  if (!dx && !dy) return;
  if (!blocked(player.x + dx, player.y + dy)) { player.x += dx; player.y += dy; return; }
  const amt = Math.abs(dx || dy);
  if (dx) { const cy = Math.floor(player.y) + .5, off = cy - player.y; if (Math.abs(off) > .01 && !blocked(player.x + dx, cy)) player.y += Math.sign(off) * Math.min(Math.abs(off), amt * .8); }
  else { const cx = Math.floor(player.x) + .5, off = cx - player.x; if (Math.abs(off) > .01 && !blocked(cx, player.y + dy)) player.x += Math.sign(off) * Math.min(Math.abs(off), amt * .8); }
}
function updatePlayer(dt) {
  let turn = 0;
  if (keys.has("arrowleft") || keys.has("q")) turn += 1;
  if (keys.has("arrowright")) turn -= 1;
  player.yaw += turn * 2.4 * dt;
  if (ptr.look && settings.look === "stick" && !ptr.look.mouse) {
    const vx = ptr.look.vx, vy = ptr.look.vy;
    player.yaw -= Math.sign(vx) * Math.pow(Math.abs(vx), 1.6) * 2.9 * settings.sens * dt;
    player.pitch = Math.max(-.65, Math.min(.55, player.pitch - vy * 1.4 * settings.sens * dt * (settings.invert ? -1 : 1)));
  }
  const [f, s] = moveInput();
  const mag = Math.min(1, Math.hypot(f, s)), moving = mag > .08;
  if (moving && !ptr.look && !locked) player.pitch += (-.1 - player.pitch) * Math.min(1, dt * 1.5); // while walking the view settles a little below the horizon, where you look when you walk
  player.moveMag = 0;
  if (player.channel) {
    if (moving) { player.channel = null; setMsg("Abgebrochen. Stillhalten.", 2); }
    else { player.channel.t += dt; if (player.channel.t >= player.channel.total) { const d = player.channel.done; player.channel = null; d(); } }
    return;
  }
  if (player.hidden && moving) player.hidden = false;
  if (player.stun > 0) { player.stun -= dt; return; }
  if (player.fallT > 0 && !(player.slip > 0)) { player.moveMag = 0; return; } // on the floor after slipping
  const sneaking = moving && (player.sneak || (ptr.move && mag < .55));
  // stamina ("Puste"): running uses it up in about 5 s, it comes back while walking and faster standing still.
  // Empty = out of breath: no running until it is back at 35 %, and you walk a bit slower. Coffee: no tiring for a while.
  if (run.stamina == null) run.stamina = 100;
  const wantRun = (player.sprint || keys.has("shift")) && moving && !sneaking;
  if (player.winded && run.stamina >= 35) { player.winded = false; setMsg("Wieder Luft. Rennen geht wieder.", 2); }
  const sprinting = wantRun && run.energy > 10 && !player.winded;
  if (wantRun && player.winded && !player.windedMsg) { player.windedMsg = true; setMsg("Außer Puste! Erst durchatmen, dann rennen. Kaffee hilft.", 2.5, true); }
  if (!wantRun) player.windedMsg = false;
  const caffeine = player.coffee > 0;
  if (sprinting && !caffeine) { run.stamina = Math.max(0, run.stamina - dt * 20); if (run.stamina <= 0) { player.winded = true; sfx.tired ? sfx.tired() : tone(180, 0, .5, "sine", .05, 120); } }
  else run.stamina = Math.min(100, run.stamina + dt * (caffeine ? 40 : moving ? 7 : 16));
  let mult = sneaking ? .5 : 1;
  if (caffeine) mult *= 1.12;
  if (sprinting) mult *= 1.4;
  if (player.winded) mult *= .82;
  if (run.energy <= 15) mult *= .75;
  updateStamina();
  player.moveMag = moving ? (sneaking ? .5 : sprinting ? 1.8 : 1) : .3;
  let vx, vy;
  if (player.slip > 0) { player.slip -= dt; vx = player.slipDir[0] * PLAYER_SPEED * 1.5 * dt; vy = player.slipDir[1] * PLAYER_SPEED * 1.5 * dt; player.yaw += dt * 3; }
  else { const sp = PLAYER_SPEED * mult * dt / Math.max(1, mag) * (sneaking && ptr.move ? 1 : 1), fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw), rx = Math.cos(player.yaw), ry = -Math.sin(player.yaw); vx = (fx * f + rx * s) * sp; vy = (fy * f + ry * s) * sp; }
  const ox = player.x, oy = player.y;
  stepAxis(vx, 0); stepAxis(0, vy);
  if (level.exit && !exitOpen() && Math.floor(player.x) === level.exit[0] && Math.floor(player.y) === level.exit[1]) {
    player.x = ox; player.y = oy;
    const miss = objectives().filter(o => o.main && !o.done && !o.isExit), lk = miss.length && (miss[0].route || miss[0].boss || !LEVELS[run.idx].lock) ? "Noch nicht: " + miss.map(o => o.title || o.text).join(", ") : LEVELS[run.idx].lock || "Erst die Mission erledigen.";
    if (msg.text !== lk) setMsg(lk, 3, true);
  }
  // running tires you but never knocks you out by itself; conversations, tasks and scares do
  if (sprinting) run.energy = Math.max(Math.min(run.energy, 8), run.energy - dt * 1.5);
  else if (playerSafe() && !moving && run.energy < 60) run.energy = Math.min(60, run.energy + dt * 2.5); // a breather in a safe room
  if (sprinting) { player.noiseT -= dt; if (player.noiseT <= 0) { player.noiseT = .5; makeNoise(4.5, .35); } }
  if (moving || player.slip > 0) { const prev = player.bob; player.bob += dt * 9 * mult; if (!sneaking && Math.floor(prev / Math.PI) !== Math.floor(player.bob / Math.PI)) sfx.step(); }
  level.visited[Math.floor(player.y) * GW + Math.floor(player.x)] = 1;
  if (inDarkness() && player.lampOn) player.lamp = Math.max(0, player.lamp - dt * (LEVELS[run.idx].env === "radio" ? .9 : run.mode === "night" ? .22 : .6));
}
function updateStamina() {
  const b = $("btnSprint"), v = Math.round(run.stamina);
  if (b._st === v + (player.winded ? "w" : "")) return; b._st = v + (player.winded ? "w" : "");
  b.style.setProperty("--st", v + "%"); b.classList.toggle("winded", !!player.winded); b.classList.toggle("caf", player.coffee > 0);
}
function makeNoise(radius, amount) {
  for (const e of level.enemies) if (!e.done && !e.static && !TYPES[e.type].ghost && Math.hypot(e.x - player.x, e.y - player.y) < radius) {
    e.aw = Math.min(1.2, e.aw + amount * diffMul()); e.tyaw = Math.atan2(player.x - e.x, player.y - e.y);
  }
}

// ---------- stealth AI ----------
const STAFF = "NOCVIADRUn";
/* what currently keeps this person away from you (the emoji is their reaction), or null */
function protectedFrom(e) {
  if (player.noroT > 0) return "🤢";
  if (player.busy > 0) return "📋";
  if (player.phoneT > 0 && STAFF.includes(e.type)) return "🤫";
  if (player.civil && "NOCVIADR".includes(e.type)) return "🤷";
  return null;
}
function perceive(e, t, dx, dy, d) {
  if (player.hidden || playerSafe() || player.busy > 0 || player.noroT > 0) return 0;
  let range = t.range, beam = 1;
  if (inDarkness() && !t.ghost) {
    const lit = lampVisible();
    range *= lit ? (run.mode === "night" ? 1.8 : 1.3) : .45; // the lamp gives you away; without it you are a shadow
    // shining your light right at someone: they see you, wherever they were looking
    if (lit && d < 9) { const pf = [-Math.sin(player.yaw), -Math.cos(player.yaw)]; if ((-dx * pf[0] - dy * pf[1]) / d > .94) beam = 1.7; }
  }
  if (d > range) return 0;
  const fx = Math.sin(e.yaw), fy = Math.cos(e.yaw), dot = (dx * fx + dy * fy) / d;
  if (d > 1.2 && dot < t.fov && beam === 1) return 0;
  if (!(t.ghost && blackout > 0) && !los(e.x, e.y, player.x, player.y)) return 0;
  const civil = player.civil ? ("NOCVIADR".includes(e.type) ? .3 : 1.25) : 1, phone = player.phoneT > 0 && "NOCVIADnU".includes(e.type) ? .2 : 1;
  const grace = player.inv > 0 ? .15 : 1; // right after a conversation the others give you a moment
  if ((phone < 1 || civil < 1) && d < 4.5 && player.moveMag > 0 && !e.shrugged) { e.shrugged = true; emote(e, phone < 1 ? "🤫" : "🤷"); }
  return t.detect * Math.max(.25, 1.5 - d / range) * Math.max(player.moveMag, beam > 1 ? .7 : 0) * diffMul() * civil * grace * phone * beam;
}
/* chasing: only towards where they last SAW you. Out of sight they go there, look around, give up.
   A paged attending always knows where you are; the chief for 20 s after he last saw you (intercom). */
function chase(e, t, dx, dy, d, dt, sp) {
  const sees = !player.hidden && !playerSafe() && los(e.x, e.y, player.x, player.y) && d < t.range * 1.2;
  // the chief follows you over the intercom for 20 s after he last saw you; hiding or a safe room shakes him off
  if (sees) e.callT = 20; else e.callT = Math.max(0, (e.callT || 0) - dt);
  const omniscient = e.hunter || (e.type === "C" && e.callT > 0 && !player.hidden && !playerSafe());
  if (sees || omniscient) { e.lastSeen = [player.x, player.y]; e.lostT = 0; e.searching = 0; }
  if (sees && d < 1.2) { const st = Math.min(sp * dt, d), nx = e.x + dx / d * st, ny = e.y + dy / d * st; if (!blockedAt(nx, ny) && cell(Math.floor(nx), Math.floor(ny)) !== "k") { e.x = nx; e.y = ny; e.tx = Math.floor(e.x); e.ty = Math.floor(e.y); } e.tyaw = Math.atan2(dx, dy); e.moving = true; e.speed = sp; return; }
  const ls = e.lastSeen || [player.x, player.y];
  if (Math.hypot(ls[0] - e.x, ls[1] - e.y) > .8) { walkTo(e, Math.floor(ls[0]), Math.floor(ls[1]), sp, dt); e.lostT = (e.lostT || 0) + (sees ? 0 : dt); if (e.lostT < 9) return; }
  // arrived (or took too long): look around, then give up
  e.searching = (e.searching || 0) + dt; e.moving = false;
  e.tyaw += dt * 2.2 * Math.sin(e.searching * 1.7);
  if (e.searching > 2.8) { e.aw = .2; e.state = "idle"; e.searching = 0; e.lastSeen = null; e.lostT = 0; emote(e, pick(["🤷", "❔", "🙄"])); setExpression(e.person, "worried"); }
}
/* from 04:00 on the ward Dr. Ewig takes the short way: straight through the walls. Slowly. He has time, he has had time since 2009.
   He senses you through the wall when you are close. Not into a closed duty room, and not when you hide. */
const ewigPhases = () => run && run.mode === "night" && !nightER() && run.hour >= 6;
function ghostPhase(e, d, dx, dy, dt) {
  if (!ewigPhases()) return false;
  const free = (x, y) => { const tx = Math.floor(x), ty = Math.floor(y); if (tx < 1 || ty < 1 || tx > GW - 2 || ty > GH - 2) return false; if (level.zone[ty * GW + tx] === 3 && !safeRoomOpen(tx, ty)) return false; const dd = doorAt(tx, ty); return !(dd && dd.safe && !dd.open); };
  const inWall = () => !enemyPass(Math.floor(e.x), Math.floor(e.y));
  const senses = d < 6.5 && !playerSafe() && !player.hidden && !(player.inv > 0);
  if (senses) e.aw = Math.min(1.2, e.aw + dt * .95); // through the wall: he does not need to see you
  if (senses && e.state === "spot") {
    const sp = .45 * (settings.diff === "easy" ? .85 : 1) * (run.minutes > NIGHT_DAWN ? 1.2 : 1), st = Math.min(sp * dt, d), nx = e.x + dx / d * st, ny = e.y + dy / d * st;
    if (free(nx, ny)) { e.x = nx; e.y = ny; e.tx = Math.floor(e.x); e.ty = Math.floor(e.y); }
    e.tyaw = Math.atan2(dx, dy); e.moving = true; e.speed = sp;
    const w = inWall();
    if (w && !e.inWall) { noise(0, 1.4, 220, 1.2, .035); tone(70, 0, 1.4, "sine", .04, 48); if (!run.ewigWallMsg) { run.ewigWallMsg = 1; setMsg("Dr. Ewig kommt durch die Wand. Langsam. Er hat Zeit. Er hat seit 2009 Zeit.", 5, true); } }
    e.inWall = w; if (Math.random() < dt * .4) sfx.whisper();
    return true;
  }
  if (!inWall()) { e.inWall = false; return false; }
  // stuck in the plaster when you got away: drift out to the nearest place he can stand
  let best = null, bd = 99; for (let y = e.ty - 2; y <= e.ty + 2; y++) for (let x = e.tx - 2; x <= e.tx + 2; x++) { if (!cell(x, y) || !enemyPass(x, y) || !free(x + .5, y + .5)) continue; const q = Math.hypot(x + .5 - e.x, y + .5 - e.y); if (q < bd) { bd = q; best = [x + .5, y + .5]; } }
  if (!best) return false;
  const st = Math.min(.45 * dt, bd); e.x += (best[0] - e.x) / bd * st; e.y += (best[1] - e.y) / bd * st; e.tx = Math.floor(e.x); e.ty = Math.floor(e.y); e.tyaw = Math.atan2(best[0] - e.x, best[1] - e.y); e.moving = true; e.speed = .45;
  return true;
}
function walkTo(e, gx, gy, sp, dt, pass) {
  const step = sp * dt;
  const tx = e.tx + .5, ty = e.ty + .5, mx = tx - e.x, my = ty - e.y, md = Math.hypot(mx, my);
  e.moving = true; e.speed = sp;
  if (md <= step) {
    e.x = tx; e.y = ty;
    const n = bfsNextEnemy(e.tx, e.ty, gx, gy, pass);
    if (n) { e.tx = n[0]; e.ty = n[1]; enemyDoor(e); e.tyaw = Math.atan2(n[0] - Math.floor(e.x), n[1] - Math.floor(e.y)); } else e.moving = false;
  } else { e.x += mx / md * step; e.y += my / md * step; e.tyaw = Math.atan2(mx, my); }
}
function patrol(e, t, dt) {
  if (e.pause > 0) { e.pause -= dt; e.lookT -= dt; if (e.lookT <= 0) { e.lookT = .8 + Math.random() * 1.2; e.tyaw += (Math.random() - .5) * 2.4; } return; }
  const tx = e.tx + .5, ty = e.ty + .5, mx = tx - e.x, my = ty - e.y, md = Math.hypot(mx, my), step = t.walk * dt * (settings.diff === "easy" ? .85 : 1);
  e.moving = true; e.speed = t.walk;
  if (md > step) { e.x += mx / md * step; e.y += my / md * step; e.tyaw = Math.atan2(mx, my); return; }
  e.x = tx; e.y = ty;
  if (Math.random() < .35) { e.pause = 1 + Math.random() * 2.5; return; }
  const cx = e.tx, cy = e.ty, fx = Math.round(Math.sin(e.yaw)), fy = Math.round(Math.cos(e.yaw));
  let opts = DIRS.filter(([dx, dy]) => enemyPass(cx + dx, cy + dy) && cell(cx + dx, cy + dy) !== "z" && (cell(cx + dx, cy + dy) !== "d" || Math.random() < .2));
  const near = opts.filter(([dx, dy]) => Math.abs(cx + dx - e.hx) + Math.abs(cy + dy - e.hy) <= (e.type === "O" || e.type === "D" ? 6 : 3));
  if (near.length) opts = near;
  if (!opts.length) return;
  const nonRev = opts.filter(([dx, dy]) => !(dx === -fx && dy === -fy));
  const fwd = opts.find(([dx, dy]) => dx === fx && dy === fy);
  const d = fwd && Math.random() < .6 ? fwd : pick(nonRev.length ? nonRev : opts);
  e.tx = cx + d[0]; e.ty = cy + d[1];
  enemyDoor(e);
}
/* someone opens a closed door in their way. Loud enough to notice. */
function enemyDoor(e) {
  if (cell(e.tx, e.ty) !== "d") return;
  const d = doorAt(e.tx, e.ty), keyed = e.type === "J" && e.hard;
  if (!d || (d.safe && !keyed && !(run.mode === "night" && roomBreached(d.room)))) return;
  if (d.safe && keyed) { sfx.creak(); setMsg("Ein Schlüssel im Schloss. Die Tür zum Dienstzimmer geht auf. Eine Kerze.", 3.5, true); }
  setDoor(d, true, true); sfx.door(); e.pause = Math.max(e.pause || 0, .5);
  if (Math.hypot(player.x - e.x, player.y - e.y) < 6) setMsg(pick(["Eine Tür geht auf…", "Klack. Jemand kommt rein.", "Die Tür! Versteck dich!"]), 2, true);
}
function toggleDoor(d) {
  if (d.open) {
    const busy = level.enemies.some(e => !e.gone && Math.floor(e.x) === d.x && Math.floor(e.y) === d.y);
    if (busy) { setMsg("Da steht jemand in der Tür.", 1.5); return; }
    setDoor(d, false);
  } else setDoor(d, true);
  makeNoise(2.5, .08);
}
// who is delighted to see a doctor (patients, relatives, dermatologists) and who is not
const FANS = ["P", "F", "Z", "R", "Q"];
function exprFor(e) {
  if (e.done) return "smile";
  if (e.state === "sus") return "surprised";
  if (e.state === "spot") return FANS.includes(e.type) ? "happy" : e.type === "N" ? "worried" : "angry";
  if (e.state === "lured" || e.state === "nerd") return "surprised";
  return e.person.sp.mood || "neutral";
}
function emote(e, txt) {
  if (!level || !e.mesh) return;
  const s = sprite(emoteTex(txt), .42, .42); s.position.set(0, 2.55 * (e.person.sp.scale || 1), 0); e.mesh.add(s);
  (level.emotes || (level.emotes = [])).push({ s, t: 0, parent: e.mesh });
}
function updateEmotes(dt) {
  if (!level.emotes) return;
  for (const m of level.emotes) { m.t += dt; m.s.position.y += dt * .25; m.s.material.opacity = Math.max(0, 1 - Math.max(0, m.t - .9) / .6); }
  level.emotes = level.emotes.filter(m => { if (m.t < 1.5) return true; m.parent.remove(m.s); m.s.material.dispose(); return false; });
}
function updateEnemy(e, dt) {
  const t = TYPES[e.type];
  e.moving = false;
  if (e.gone) return;
  if (e.static) {
    if (e.cool > 0) e.cool -= dt;
    if (e.boss) { if (!e.cleared) bossHunt(e, dt); return; }
    if (!e.cleared && Math.hypot(player.x - e.x, player.y - e.y) < .95 && !(e.cool > 0) && player.inv <= 0) { e.cool = 3; bouncerDialog(e); }
    return;
  }
  if (e.state === "leaving") {
    e.leaving -= dt; walkTo(e, e.leaveTo[0], e.leaveTo[1], t.walk * 1.6, dt);
    if (e.leaving <= 0 || !e.moving) { e.gone = true; e.mesh.visible = false; if (e.cone) e.cone.visible = false; }
    return;
  }
  if (nightTruce()) { // a real emergency: everyone lets you work, and whoever is close shuffles off
    e.aw = 0; e.state = "idle"; e.frozen = e.type === "J";
    if (e.type !== "J" && Math.hypot(player.x - e.x, player.y - e.y) < 7) { if (!e.backTo) e.backTo = farthestTile(); walkTo(e, e.backTo[0], e.backTo[1], Math.max(1.2, (t.walk || 1) * 1.4), dt); } else e.moving = false;
    return;
  } else e.backTo = null;
  if (e.type === "J") { updateHildegard(e, t, dt); return; }
  if (e.stun > 0) { e.stun -= dt; e.aw = Math.max(0, e.aw - dt); return; }
  const dx = player.x - e.x, dy = player.y - e.y, d = Math.hypot(dx, dy) || .001;
  const rate = perceive(e, t, dx, dy, d);
  if (rate > 0) e.aw = Math.min(1.2, e.aw + rate * dt);
  else e.aw = Math.max(0, e.aw - dt * (e.state === "spot" ? .14 : .3));
  const prev = e.state;
  if (lure && !t.ghost) e.state = "lured";
  else if (e.state === "nerd" && nerdLure) { /* reading the case report */ }
  else if (e.aw >= 1 || (e.state === "spot" && e.aw > .4)) e.state = "spot";
  else if (e.aw >= .35) e.state = "sus";
  else e.state = "idle";
  if (e.state === "spot" && prev !== "spot") { sfx.spot(); setMsg(`${t.label}: „${pick(t.barks)}“`, 2.5, true); emote(e, FANS.includes(e.type) ? pick(["😍", "🙋", "🤩"]) : pick(["❗", "😠", "☝️"])); (run.spotted || (run.spotted = new Set())).add(run.idx); }
  if (e.state === "sus" && prev === "idle") { sfx.sus(); emote(e, pick(["❓", "🤨", "👀"])); }
  if (e.state !== prev || !e.person.expr) setExpression(e.person, exprFor(e));
  // protection really protects: whoever comes close while it works gives up and turns away (with a visible reaction)
  const shield = run.mode === "mission" ? protectedFrom(e) : null;
  if (shield && d < 2.4 && (e.state === "spot" || e.state === "sus" || d < 1.2)) { e.aw = 0; e.state = "idle"; e.stun = 1.2; if (!(e.shieldCd > level.t)) { e.shieldCd = level.t + 4; emote(e, shield); } if (player.noroT > 0) e.investigate = { x: e.hx + .5, y: e.hy + .5, t: 5 }; return; }
  if (d < (run.mode === "night" ? .43 : .72) && player.inv <= 0 && !player.hidden && !playerSafe() && player.busy <= 0 && (e.state === "spot" || e.state === "sus")) { if (run.mode === "night") nightCaught(e); else hostileDialog(e); return; }
  if (t.ghost) {
    if (e.type === "g" && ghostPhase(e, d, dx, dy, dt)) return;
    if (e.state === "spot") { chase(e, t, dx, dy, d, dt, t.approach * (blackout > 0 ? 1.5 : 1)); if (Math.random() < dt * .4) sfx.whisper(); }
    else patrol(e, t, dt);
    return;
  }
  if (e.investigate && e.state !== "spot") {
    const iv = e.investigate; iv.t -= dt;
    if (iv.t <= 0 || Math.hypot(e.x - iv.x, e.y - iv.y) < .7) { e.pause = 1.5; delete e.investigate; }
    else { walkTo(e, Math.floor(iv.x), Math.floor(iv.y), iv.fast ? Math.max(t.walk * 1.5, t.approach * .95) : t.walk * 1.5, dt); return; }
  }
  if (e.state === "sus") { e.tyaw = Math.atan2(dx, dy); return; }
  if (e.state === "spot") { chase(e, t, dx, dy, d, dt, t.approach * (settings.diff === "easy" ? .85 : 1) * (run.mode === "night" && run.minutes > NIGHT_DAWN ? 1.3 : 1)); return; }
  if (e.state === "lured") { walkTo(e, lure.x, lure.y, t.approach * 1.2, dt); return; }
  if (e.state === "nerd" && nerdLure) { if (Math.hypot(e.x - nerdLure.x, e.y - nerdLure.y) > .8) walkTo(e, Math.floor(nerdLure.x), Math.floor(nerdLure.y), t.approach, dt); return; }
  if (e.hunter) {
    // a declined caller searches for a while, but a safe room or a long hide makes them give up
    if (e.huntT != null && (e.huntT -= dt * (playerSafe() || player.hidden ? 4 : 1)) <= 0) { e.hunter = false; e.label.material.map = labelFor(t); e.label.material.needsUpdate = true; emote(e, "🤷"); }
    else { walkTo(e, Math.floor(player.x), Math.floor(player.y), t.walk * 1.1, dt); return; }
  }
  patrol(e, t, dt);
}
function updateHorde(dt) {
  if (!LEVELS[run.idx].horde || !level.spawns.length) return;
  level.spawnT -= dt;
  const active = level.enemies.filter(e => e.type === "Z" && !e.done).length;
  if (level.spawnT <= 0 && active < (settings.diff === "easy" ? 3 : 5)) {
    level.spawnT = 14 + Math.random() * 8;
    const sp = pick(level.spawns);
    if (Math.hypot(sp[0] + .5 - player.x, sp[1] + .5 - player.y) > 7) spawnEnemy(level, "Z", sp[0] + .5, sp[1] + .5);
  }
}
function updateTransports(dt) {
  for (const tr of level.transports) {
    // first time a car comes close: a clear warning that nobody here brakes for you
    if (!run.carWarned && mode === "play" && Math.hypot(player.x - tr.x, player.y - tr.y) < 5) { run.carWarned = true; setMsg("⚠ Autos bremsen hier nicht! Überfahren = −30 % Energie. Am Rand warten.", 5, true); sfx.car(); }
    const nx = tr.x + tr.dir[0] * tr.speed * dt, ny = tr.y + tr.dir[1] * tr.speed * dt;
    if (blockedAt(nx + tr.dir[0] * .9, ny + tr.dir[1] * .9)) tr.dir = [-tr.dir[0], -tr.dir[1]]; else { tr.x = nx; tr.y = ny; }
    if (Math.hypot(player.x - tr.x, player.y - tr.y) < .7 && player.inv <= 0) {
      player.inv = 2; flash(); sfx.honk();
      const kx = tr.dir[0] || Math.sign(player.x - tr.x) || 1, ky = tr.dir[1] || Math.sign(player.y - tr.y) || 1;
      for (let i = 0; i < 6; i++) { stepAxis(kx * .12, 0); stepAxis(0, ky * .12); }
      player.stun = .6;
      showToast("🚗", "#d4af37", "Parkhaus", pick(["ÜBERFAHREN. Der Chef setzt zurück. Er hat dich nicht gesehen. Er sieht nie jemanden.", "ÜBERFAHREN. Hupen! „Das ist MEIN Parkplatz!“ Es ist nicht seiner. Er fährt einfach weiter.", "ÜBERFAHREN. Der Oberarzt winkt aus dem Fenster. „Sorry, Kollege, Golfplatz!“ Er bremst nicht.", "ÜBERFAHREN. Der Fahrer telefoniert weiter. „Nein, nichts passiert. Nur ein Assistenzarzt.“"]), pen({ nerves: 1, energy: 15 }));
      updateHud(); checkDeath();
    }
  }
}
/* bedside monitors: the nearest one beeps with its patient's pulse (pitch = oxygen saturation), quieter with distance.
   At night, now and then, one goes flat for a few seconds. Then it beeps again. Probably. */
function monitorTick(dt) {
  if (!level || !level.monitors || !level.monitors.length || mode !== "play") return;
  let best = null, bd = 6.5; for (const m of level.monitors) { const d = Math.hypot(m.x - player.x, m.y - player.y); if (d < bd) { bd = d; best = m; } }
  if (!best) return;
  const vol = .03 * (1 - bd / 6.5) ** 1.5;
  if ((best.drawT = (best.drawT || 0) - dt) <= 0 && best.ctx) { best.drawT = .07; drawMonitor(best, level.t || 0); } // the screen lives while you are near
  if (best.flat > 0) { best.flat -= dt; if (!best.flatOn) { best.flatOn = true; tone(best.f * .9, 0, best.flat, "sine", vol * .8); } if (best.flat <= 0) { best.flatOn = false; best.t = .8; } return; }
  if ((best.t -= dt) <= 0) { best.t = 60 / best.hr * (1 + (Math.random() - .5) * .05); tone(best.f, 0, .085, "sine", vol); }
  if (run.mode === "night" && run.hour >= 2 && bd < 4.5 && (level.flatT = (level.flatT ?? 90) - dt) <= 0) { level.flatT = 140 + Math.random() * 120; best.flat = 2.6 + Math.random();
    setMsg(pick(["Der Monitor im Zimmer piept nicht mehr. Ein langer Ton. … Dann wieder: piep. Piep.", "Nulllinie. Drei Sekunden. Dann piept es weiter, als wäre nichts gewesen.", "Der Monitor zeigt kurz: HF 0. Der Patient schnarcht. Laut."]), 3.5, true); }
}
function updateHazards(dt) {
  for (const h of level.hazards) {
    h.cd = Math.max(0, h.cd - dt);
    const d = Math.hypot(player.x - h.x, player.y - h.y);
    if (h.kind === "z") {
      h.active = ((level.t + h.phase) % 3) < 1.25;
      if (h.active && d < .5 && h.cd <= 0 && player.inv <= 0) { h.cd = 1.5; player.stun = .7; flash("zap"); sfx.zap(); showToast("⚡", "#9fd8ff", "Stromschlag", "Kaputtes Kabel. Deine Haare stehen. Dein EKG auch.", pen({ energy: 20 })); makeNoise(5, .4); updateHud(); }
    } else if (h.kind === "o" && d < (h.small ? .26 : .55) && h.cd <= 0 && player.slip <= 0 && !(player.fallT > 0)) {
      const [f, s] = moveInput();
      if (h.small && Math.hypot(f, s) > .45 && player.moveMag !== .5) { // at night: you slip, fall on your back, stare at the ceiling and get up again. Slowly.
        const fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw), rx = Math.cos(player.yaw), ry = -Math.sin(player.yaw), m = Math.hypot(f, s);
        h.cd = 6; player.slip = .35; player.slipDir = [(fx * f + rx * s) / m, (fy * f + ry * s) / m]; sfx.slip(); nightFall(h.oil);
        if (h.oil) showToast("🛢️", "#c0322a", "Ausgerutscht · Öl", pick(["Öl. Auf Station. Der Hausmeister ölt nachts die quietschende Tür von Zi. 13. Die quietscht jetzt nicht mehr. Du schon.", "Du liegst auf dem Rücken. Irgendwo applaudiert jemand. Langsam.", "Öl? Hoffentlich Öl. Du riechst lieber nicht dran.", "Ein eleganter Pirouetten-Sturz. Die Kamera im Flur hat alles aufgenommen. Für die Weihnachtsfeier."]), pen({ energy: 10 }));
        else run.energy = Math.max(0, run.energy - 5);
        makeNoise(h.oil ? 7 : 5, .5); updateHud(); checkDeath();
      } else if (!h.small && Math.abs(f) > .6 && player.moveMag !== .5) { const fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw), sg = Math.sign(f); h.cd = 2.5; player.slip = .7; player.slipDir = [fx * sg, fy * sg]; sfx.slip(); if (h.oil) { player.slip = 1.1; showToast("🛢️", "#c0322a", "Ausgerutscht · Öl", pick(["Öl. Auf Station. Der Hausmeister ölt nachts die quietschende Tür von Zi. 13. Die quietscht jetzt nicht mehr. Du schon.", "Du schlitterst drei Meter auf dem Rücken. Irgendwo applaudiert jemand. Langsam.", "Öl? Hoffentlich Öl. Du riechst lieber nicht dran.", "Ein eleganter Pirouetten-Sturz. Die Kamera im Flur hat alles aufgenommen. Für die Weihnachtsfeier."]), pen({ energy: 10 })); makeNoise(7, .5); updateHud(); checkDeath(); } else { setMsg("Rutschgefahr! Schleichen wäre klüger gewesen.", 2.5, true); run.energy = Math.max(0, run.energy - 5); makeNoise(4, .3); } }
    }
  }
  for (const h of level.hazards) {
    if (h.kind !== "slip" || h.done || player.slip > 0 || Math.hypot(player.x - h.x, player.y - h.y) > .42) continue;
    if (player.moveMag === .5 || player.moveMag < .5 || player.inv > 0) { if (player.moveMag === .5 && !h.warned) { h.warned = true; setMsg(h.obj === "tube" ? "Vorsicht, Kortison-Tube. Schleichend drübersteigen." : "Vorsicht, Gurkenscheiben. Schleichend drübersteigen.", 2); } continue; }
    h.done = true; h.mesh.scale.set(1.4, .25, 1.4);
    const fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw); player.slip = .55; player.slipDir = [fx, fy];
    sfx.slip(); makeNoise(4, .3); slipFall(h);
    showToast(h.obj === "tube" ? "🧴" : "🥒", "#c0322a", h.obj === "tube" ? "Ausgerutscht · Kortison-Tube" : "Ausgerutscht · Gurkenscheibe", pick(h.obj === "tube"
      ? ["Mometason, 0,1 %. Zweimal täglich dünn auftragen. Nicht großflächig mit dem Hintern.", "Die Tube platzt. Dein Kittel ist jetzt entzündungshemmend. Dein Steißbein nicht.", "Kortison auf dem Boden. Dr. Glatt: „Ausschleichen, Liebling. Nicht ausrutschen.“"]
      : ["Bio-Gurke, Scheibe 3 von 40. Du landest auf dem Rücken. Dr. Glatt: „Gut für die Augenringe. Bleib liegen.“", "Die Gurkenscheibe hatte Vorfahrt. Du liegst im Wellness-Flur. Jemand zündet eine Duftkerze an.", "Ausgerutscht. Die Scheibe klebt dir jetzt im Gesicht. Wenigstens die Augenringe sind weg."]),
      pen({ energy: 12 }));
    updateHud(); checkDeath();
  }
  if (level.mrt) {
    const [mx, my] = level.mrt, d = Math.hypot(player.x - mx, player.y - my), metal = hasItem("2") || hasItem("8");
    if (d < 2.4 && metal) {
      const k = (2.4 - d) * 1.2 * dt; stepAxis((mx - player.x) / d * k, 0); stepAxis(0, (my - player.y) / d * k);
      if (msg.text.indexOf("MRT") < 0) setMsg("Das MRT zieht an deinem Metall! Weg hier!", 2, true);
      if (d < 1.35) { const lost = hasItem("2") ? "2" : "8"; takeItem(lost); flash(); sfx.slam(); showToast("🧲", "#7a0f0f", "MRT · 3 Tesla", `${ITEMS[lost].name} fliegt ins MRT. Es klebt jetzt da. Für immer. Die Radiologie berechnet 40.000 € Stillstand.`, pen({ energy: 10, tasks: ["MRT-Stillstand erklären (40.000 €)"] })); updateHud(); }
    }
  }
}
function pickupItem(it) {
  it.taken = true; it.mesh.visible = false; sfx.pick();
  (run.gone || (run.gone = [])).push(run.idx + ":" + Math.floor(it.x) + "," + Math.floor(it.y)); // so a resumed floor does not hand it out twice
  const def = ITEMS[it.kind]; run.picked.add(it.kind);
  if (def.mission) { run.flags.add(def.mission); showToast(def.emoji, "#f2b33d", def.name, it.kind === "&" ? "„…war stets bemüht…“ Hm. Reicht für die Industrie." : "Eingepackt.", [good("In der Tasche")]); }
  else { addItem(it.kind); showToast(def.emoji, "#f3f8f1", def.name, def.desc + ". Unten im Inventar antippen.", [good("Eingepackt")]); }
  updateHud();
}
function pickupPaper(p) {
  p.taken = true; p.mesh.visible = false; run.papers++; sfx.paper();
  const room = (LEVELS[run.idx].room || 0) + "." + String(1 + Math.floor(Math.random() * 24)).padStart(2, "0"), lab = $("lab");
  if (Math.random() < .35) {
    const pts = []; let v = 37; for (let i = 0; i < 14; i++) { v = Math.max(36.2, Math.min(40.5, v + (Math.random() - .35) * 1.1)); pts.push(v); }
    const poly = pts.map((t, i) => `${10 + i * 22},${(90 - (t - 36) * 18).toFixed(1)}`).join(" ");
    lab.innerHTML = `<h3>Kurve · Zi. ${room} · Hr. K., 74 J.</h3><svg viewBox="0 0 310 100" role="img" aria-label="Fieberkurve"><rect width="310" height="100" fill="#fff"/>${[37, 38, 39, 40].map(t => `<line x1="0" x2="310" y1="${90 - (t - 36) * 18}" y2="${90 - (t - 36) * 18}" stroke="#dde"/>`).join("")}<line x1="0" x2="310" y1="54" y2="54" stroke="#c0322a" stroke-dasharray="4 3"/><polyline points="${poly}" fill="none" stroke="#2d3f8f" stroke-width="2.5"/><text x="270" y="51" font-size="10" fill="#c0322a">38,0</text></svg><div class="foot">Fieber seit drei Tagen. Niemand hat's gesehen. Jetzt du. +5 Min</div>`;
    addTask(`Fieberkurve Zi. ${room} anschauen`);
  } else {
    const rows = LAB_POOL.slice().sort(() => Math.random() - .5).slice(0, 5);
    lab.innerHTML = `<h3>Laborbefund · Zi. ${room} · Eilt!</h3><table>${rows.map(r => `<tr><td>${r[0]}</td><td class="v">${r[1]}</td><td>${r[2]}</td><td class="f">${r[3]}</td></tr>`).join("")}</table><div class="foot">Du bist drübergestolpert. Jetzt ist es dein Problem. +5 Min</div>`;
    addTask(`Laborwerte Zi. ${room} nachverfolgen`);
  }
  lab.hidden = false; lab.classList.remove("pop"); void lab.offsetWidth; lab.classList.add("pop"); labT = 4;
  setMsg("Laborzettel aufgehoben. Reflex. Fehler.", 2.5, true); updateHud();
}

// ---------- calls ----------
// what accepting or declining a call actually does, printed on the buttons
function callHints(def) {
  const a = def.acc || {}, A = [];
  if (def.onAccept) return ["Auftrag übernehmen · Zeit läuft", "Ruhe · evtl. −15 % Energie"];
  if (a.mins) A.push(`+${a.mins} Min`); if (a.energy) A.push(`+${a.energy} % Energie`); if (a.nerves > 0) A.push("+15 % Energie"); if (a.nerves < 0) A.push("−15 % Energie"); if (a.duties) A.push(`+${a.duties} Dienst`); if (def.hunt) A.push(`${DEPT_NAME[def.hunt]} lässt dich 1× ziehen`);
  return [A.join(" · ") || "nichts", def.hunt ? `${DEPT_HUNT[def.hunt]} kommt dich suchen` : "keine Folgen"];
}
function startCall(def) {
  call = { def, t: 0, loud: false };
  $("callFrom").textContent = def.from; $("callSub").textContent = def.sub + " · ruft an…"; $("callAvatar").textContent = def.av; $("callText").textContent = def.text;
  const [ha, hd] = callHints(def); $("btnAccept").innerHTML = `Annehmen<small>${esc(ha)}</small>`; $("btnDecline").innerHTML = `Ablehnen<small>${esc(hd)}</small>`;
  const el = $("call"); el.hidden = false; el.classList.add("ring"); document.body.classList.add("calling"); el.classList.remove("loud", "offer");
  sfx.ring();
}
function endCall() { call = null; document.body.classList.remove("calling"); const el = $("call"); el.hidden = true; el.classList.remove("ring", "loud", "offer"); if (run) run.nextCall = 110 + Math.random() * 60; }
function applyEffect(eff, title, av) {
  let st = [];
  if (eff.mins) { run.minutes += eff.mins; st.push({ text: "+" + eff.mins + " Min" }); }
  if (eff.task) st = st.concat(pen({ tasks: [eff.task] }));
  if (eff.duties) st = st.concat(pen({ duties: eff.duties }));
  if (eff.nerves > 0 || eff.energy) st = st.concat(gain({ nerves: Math.max(0, eff.nerves || 0), energy: eff.energy }));
  if (eff.nerves < 0) st = st.concat(pen({ nerves: -eff.nerves }));
  if (!st.length) st.push(good("Aufgelegt"));
  showToast(av, "#e6ece9", title, eff.note || eff.task || "Aufgelegt.", st);
  updateHud(); checkDeath();
}
function acceptCall() {
  if (!call) return; const c = call.def;
  if (c.onAccept) { call = null; endCall(); c.onAccept(); return; } run.callsAcc++; endCall(); applyEffect(c.acc, c.from + " · angenommen", c.av);
  if (c.hunt) run.goodwill[c.hunt] = (run.goodwill[c.hunt] || 0) + 1;
}
/* declining (or ignoring) a call: whoever called now comes looking for you */
function missCall(c, verb) {
  run.callsDec++; endCall();
  if (!c.hunt || LEVELS[run.idx].safe || LEVELS[run.idx].final || run.mode !== "mission") { showToast(c.av, "#e6ece9", c.from + " · " + verb, (c.dec && c.dec.note) || "Aufgelegt. Erstaunlich folgenlos.", [good("Zeit gespart")]); updateHud(); return; }
  showToast(c.av, "#e2483d", c.from + " · " + verb, `${DEPT_HUNT[c.hunt]} lässt das nicht auf sich sitzen und kommt dich suchen. Versteck dich oder lauf.`, [{ text: "Gesucht" }]);
  setTimeout(() => {
    if (!run || mode !== "play" || !level) return;
    const h = spawnFar(c.hunt); if (!h) return;
    h.hunter = true; h.aw = .6; h.huntT = 50;
    h.label.material.map = labelTex("SUCHT DICH · " + (TYPES[c.hunt].label.split(" ")[0]), "#c0322a", "#fff"); h.label.material.needsUpdate = true;
    setMsg(`${DEPT_HUNT[c.hunt]} sucht dich. Rotes Schild über dem Kopf.`, 3.5, true);
  }, 3500);
  updateHud();
}
function declineCall() { if (!call) return; const c = call.def; if (c.onDecline) { endCall(); c.onDecline(); return; } missCall(c, "abgelehnt"); }
/* iOS gives no "click" to a second finger while the first one steers: these react to the finger lifting instead, once */
function onTap(el, fn) {
  let lastUp = -1e9, lastFire = -1e9;
  const fire = e => { const now = performance.now(); if (now - lastFire < 250) return; lastFire = now; fn(e); };
  el.addEventListener("pointerup", e => { if (e.pointerType === "mouse") return; lastUp = performance.now(); if (e.cancelable) e.preventDefault(); fire(e); });
  el.addEventListener("click", e => { if (performance.now() - lastUp < 1500) return; fire(e); }); // the click that follows a finger was already handled
}
onTap($("btnAccept"), acceptCall); onTap($("btnDecline"), declineCall);
function updateCalls(dt) {
  if (call && call.def.onAccept) { call.t += dt; if (call.t > 20) acceptCall(); return; } // pager jobs: silence counts as yes
  if (LEVELS[run.idx].safe || run.mode === "night" || isLastFloor()) return;
  if (call) {
    call.t += dt;
    if (call.t > 9 && !call.loud) { call.loud = true; $("call").classList.add("loud"); player.hidden = false; setMsg("Das Handy klingelt LAUT. Alle in der Nähe horchen auf.", 2.5, true); }
    if (call.loud && Math.floor(call.t * 2) !== Math.floor((call.t - dt) * 2)) { sfx.ring(); makeNoise(6, .25); }
    if (call.t > 18) { missCall(call.def, "verpasst"); }
  } else if (player.airplane <= 0) {
    run.nextCall -= dt;
    // at most two calls per floor, and never right after another message
    if (run.nextCall <= 0 && quiet() && (run.callsHere || 0) < 2) { run.callsHere = (run.callsHere || 0) + 1; startCall(pick(CALLS)); } else if (run.nextCall <= 0) run.nextCall = 10;
  }
}

// ---------- REA ----------
/* a small countdown for the resuscitation, out of the way: under the compass (landscape), above the bag (portrait) */
function reaClockTick() {
  const el = $("reaClock"), r = run && run.rea, on = !!(r && !r.done && !r.mandatory && mode === "play");
  if (el.hidden === on) el.hidden = !on; if (!on) return;
  const t = Math.max(0, Math.ceil(r.t)), m = Math.round(Math.hypot(r.x + .5 - player.x, r.y + .5 - player.y) * S);
  const txt = Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); if (el.dataset.t !== txt) { el.dataset.t = txt; el.querySelector(".rc-t").textContent = "REA " + txt; }
  el.querySelector(".rc-d").textContent = m + " m"; el.classList.toggle("hurry", t <= 20);
}
function clearRea() { if (run && run.rea && run.rea.mesh && level) level.group.remove(run.rea.mesh); if (run) run.rea = null; reaLight.intensity = 0; flatlineStop(); }
/* survival: while somebody has no pulse, the monitor alarms like on the ICU (red alarm, IEC high priority:
   ta-ta-ta – ta-ta … ta-ta-ta – ta-ta), and between the alarms runs the flatline itself: one long tone that wavers a little.
   Then the alarm again. Faint and muffled from far away, louder and clearer with every step closer, along the corridors
   rather than through the walls. It stops with the pulse. */
const ASY_PULSES = [0, .23, .46, .94, 1.17, 1.95, 2.18, 2.41, 2.89, 3.12], ASY_FLAT = [3.6, 8.6], ASY_EVERY = 9;
let asyWave = null, flatTone = null;
function asyVoice(dest) { // one monitor speaker: the alarm (a bright beep with a few overtones) and the flatline (a plain tone, wavering slightly)
  if (!asyWave) asyWave = actx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, .32, .2, .12, .07]));
  const o = actx.createOscillator(), env = actx.createGain(); o.setPeriodicWave(asyWave); o.frequency.value = 960; env.gain.value = 0; o.connect(env).connect(dest);
  const f = actx.createOscillator(), trem = actx.createGain(), fenv = actx.createGain(), wob = actx.createOscillator(), wobG = actx.createGain(), lfo = actx.createOscillator(), lfoG = actx.createGain();
  f.type = "sine"; f.frequency.value = 1000; wob.frequency.value = .23; wobG.gain.value = 5; wob.connect(wobG).connect(f.frequency); // the pitch drifts a few hertz
  lfo.frequency.value = .7; lfoG.gain.value = .12; trem.gain.value = 1; lfo.connect(lfoG).connect(trem.gain); // and the level breathes a little
  fenv.gain.value = 0; f.connect(trem).connect(fenv).connect(dest);
  for (const x of [o, f, wob, lfo]) x.start();
  return { o, env, fenv, stop: t => { for (const x of [o, f, wob, lfo]) x.stop(t); } };
}
function asyBurst(v, t0, flatTo = ASY_FLAT[1]) {
  const g = v.env.gain; for (const p of ASY_PULSES) { const t = t0 + p; g.setValueAtTime(0, t); g.linearRampToValueAtTime(1, t + .012); g.setValueAtTime(1, t + .135); g.linearRampToValueAtTime(0, t + .16); }
  const fl = v.fenv.gain, a = t0 + ASY_FLAT[0], b = t0 + flatTo; fl.setValueAtTime(0, a); fl.linearRampToValueAtTime(.5, a + .06); fl.setValueAtTime(.5, b); fl.linearRampToValueAtTime(0, b + .1);
}
function flatlineTick(dt) {
  const r = run && run.rea;
  if (!(r && !r.done && run.mode === "night" && actx && master)) { flatlineStop(); return; }
  if (!flatTone) {
    try { const lp = actx.createBiquadFilter(), g = actx.createGain(); lp.type = "lowpass"; lp.frequency.value = 1000; g.gain.value = 0; lp.connect(g).connect(master); flatTone = { ...asyVoice(lp), lp, g, next: actx.currentTime + .05, pathT: 0, dm: null }; } catch (e) { return; }
  }
  const f = flatTone, now = actx.currentTime;
  if (f.next < now) f.next = now + .05;
  while (f.next < now + .5) { asyBurst(f, f.next); f.next += ASY_EVERY; }
  if ((f.pathT -= dt) <= 0) { f.pathT = 1; f.dm = distMap(r.x, r.y, playerPass); } // the sound finds its way round the corners
  const pd = f.dm ? f.dm[Math.floor(player.y) * GW + Math.floor(player.x)] : -1, eu = Math.hypot(r.x + .5 - player.x, r.y + .5 - player.y);
  const d = pd >= 0 ? Math.max(eu, pd) : eu * 1.6, k = 1 / (1 + (Math.max(0, d - 1) / 3.2) ** 2); // 1 next to the patient, ~0.17 at 8 tiles, ~0.03 at 20
  f.g.gain.setTargetAtTime(.003 + .09 * k, now, .25); f.lp.frequency.setTargetAtTime(900 + 5200 * k, now, .25);
}
function flatlineStop() {
  if (!flatTone) return; const f = flatTone; flatTone = null;
  try { const t = actx.currentTime; f.env.gain.cancelScheduledValues(t); f.fenv.gain.cancelScheduledValues(t); f.g.gain.cancelScheduledValues(t); f.g.gain.setTargetAtTime(0, t, .03); f.stop(t + .25); } catch (e) {}
}

function startRea(x, y, timeout, mandatory) {
  const g = new THREE.Group();
  const p = makePerson({ skin: rnd(SKIN), hair: rnd(HAIR), hairStyle: "short", gown: true, shirt: 0x9cc6e6, noShadow: true });
  p.group.rotation.x = -Math.PI / 2; p.group.position.set(0, .15, .9); g.add(p.group);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: .25, depthWrite: false }); level.perMat.push(beamMat);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, WALL_H, 16, 1, true), beamMat); level.perGeo.push(beam.geometry); beam.position.y = WALL_H / 2; g.add(beam);
  g.add(at(sprite(labelTex("REA! KEIN PULS", "#e2483d", "#fff"), 1.5, .26), 0, 1.8, 0));
  g.position.set((x + .5) * S, 0, (y + .5) * S); level.group.add(g);
  run.rea = { x, y, t: timeout, mandatory, mesh: g, beam, done: false };
  reaLight.position.set((x + .5) * S, 2, (y + .5) * S);
  sfx.alarm(); naviT = 0;
  setMsg("REA-ALARM! Patient ohne Puls. Folge dem Wegpunkt.", 4, true);
  if (run.mode === "night") { reaScene(g); showToast("🚨", "#e2483d", "Reanimationsalarm", "Patient kollabiert. Du hast " + Math.round(timeout) + " Sekunden, sonst stirbt er. Solange du dich darum kümmerst, lässt dich jeder in Ruhe. Sogar Hildegard.", [{ text: "Niemand stirbt heute Nacht" }]); return; }
  showToast("🚨", "#e2483d", "Reanimationsalarm", mandatory ? "Im CT. Du bist der nächste Arzt. Das Notfallteam wurde 2021 eingespart. Lauf!" : "Patient kollabiert. Du hast " + Math.round(timeout) + " Sekunden.", [{ text: "Leben retten" }]);
}
function randomReaTile() {
  const dm = distMap(Math.floor(player.x), Math.floor(player.y), playerPass), c = [];
  for (let i = 0; i < dm.length; i++) if (dm[i] >= 5 && dm[i] <= 11 && grid[(i / GW) | 0][i % GW] === ".") c.push(i);
  if (!c.length) return null; const i = pick(c); return [i % GW, (i / GW) | 0];
}
let cpr = null;
function startCpr() {
  mode = "cpr"; clearInputs(); $("prompt").hidden = true; $("toast").hidden = true; toastT = 0;
  cpr = { t0: performance.now(), presses: 0, score: 0, total: 16, period: 60000 / 110 };
  $("cpr").hidden = false; $("cprInfo").textContent = "0 / 16"; $("cprJudge").textContent = "Los!";
  setTimeout(() => $("cprBtn").focus({ preventScroll: true }), 30);
}
function cprPress() {
  if (!cpr) return;
  const ph = (performance.now() - cpr.t0) % cpr.period, err = Math.min(ph, cpr.period - ph);
  cpr.presses++; sfx.cpr();
  let j; if (err < 120) { cpr.score += 1; j = "Perfekt"; } else if (err < 200) { cpr.score += .5; j = "Okay"; } else j = "Daneben";
  $("cprJudge").textContent = j; $("cprInfo").textContent = cpr.presses + " / " + cpr.total;
  if (cpr.presses >= cpr.total) finishCpr();
}
$("cprBtn").addEventListener("pointerdown", e => { e.preventDefault(); cprPress(); });
function finishCpr() {
  const ok = cpr.score >= (settings.diff === "easy" ? 8 : 10); cpr = null; $("cpr").hidden = true; mode = "play";
  if (!ok && run.mode === "night") { // nobody else is coming: again, until the pulse is back
    showToast("🫀", "#e2483d", "Kein Puls. Nochmal!", "Der Rhythmus war eher Techno als Bee Gees. Niemand sonst ist da. Drück weiter.", pen({ energy: 6 })); updateHud(); if (run.energy > 0) setTimeout(() => { if (run && run.rea && mode === "play") startCpr(); }, 1300); return; }
  if (run.mode === "night") { run.truceT = 10; run.reaCool = 120; run.taskT = Math.max(run.taskT || 0, 45 + Math.random() * 20); }
  if (LEVELS[run.idx].reaScript) run.flags.add("rea3");
  clearRea(); naviT = 0;
  if (ok) { run.lives++; showToast("💓", "#1f9d55", "ROSC!", "Puls ist zurück. Der Patient fragt als Erstes, wann er heim darf.", gain({ nerves: 1, energy: 15, text: "Leben gerettet" }).concat(pen({ mins: 10 }))); }
  else { run.reaFail = true; showToast("🫀", "#e2483d", "Das REA-Team übernimmt", "Du hast es versucht. Der Rhythmus war eher Techno als Bee Gees.", pen({ mins: 10 })); }
  updateHud();
}

// ---------- scares & storm ----------
function updateScares(dt) {
  scareCd -= dt;
  if (scare) {
    scare.t -= dt;
    const d = Math.hypot(scare.x - player.x, scare.y - player.y);
    if (scare.t <= 0 || d < 2.6) { level.group.remove(scare.mesh); scare = null; sfx.whisper(); if (d < 2.6) setMsg(pick(["… war da gerade jemand?", "Weg. Einfach weg.", "Das war bestimmt nur der Hausmeister. Bestimmt."]), 2.5, true); }
    return;
  }
  if (scareCd > 0 || !(inDarkness() || cellarDark())) return;
  scareCd = 22 + Math.random() * 20;
  const fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw);
  for (let dist = 6; dist >= 3.5; dist -= .5) {
    const x = player.x + fx * dist, y = player.y + fy * dist;
    if (cell(Math.floor(x), Math.floor(y)) === "." && los(player.x, player.y, x, y)) {
      const p = makePerson({ shadowFig: true, glowEyes: true, hairStyle: "messy", coat: true, scale: 1.08, noShadow: true });
      p.group.position.set((Math.floor(x) + .5) * S, 0, (Math.floor(y) + .5) * S); p.group.rotation.y = Math.atan2(player.x - x, player.y - y);
      level.group.add(p.group); scare = { mesh: p.group, x: Math.floor(x) + .5, y: Math.floor(y) + .5, t: 2.2 }; sfx.stinger();
      break;
    }
  }
}
/* a thunderstorm, rarely: the sky behind a window flashes white, twice, and a second or three later the thunder rolls in.
   Only when you are looking out of a window. Otherwise it waits for you. */
function windowInView() {
  for (const w of level.windows) {
    const wx = w.position.x / S, wy = w.position.z / S, d = Math.hypot(wx - player.x, wy - player.y); if (d > 4.5 || d < .3) continue; // close enough to look out
    _v3.set(w.position.x, 1.75, w.position.z).project(camera); if (Math.abs(_v3.x) > .45 || Math.abs(_v3.y) > .6 || _v3.z > 1) continue; // and really looking at it, not just past it
    const k = Math.min(.45, d) / d, tx = wx + (player.x - wx) * k, ty = wy + (player.y - wy) * k; // a step into the room, in front of the glass
    if (inView(w.position.x, 1.75, w.position.z, tx, ty)) return d;
  }
  return 0;
}
function updateStorm(dt) {
  if (!currentEnv().storm || !level.windows.length) return;
  if (boltT > 0) { boltT -= dt; if (boltT <= 0 && !level.bolt2) { level.bolt2 = true; applyEnv(true); setTimeout(() => { boltT = .14; applyEnv(true); }, 90 + Math.random() * 120); } else if (boltT <= 0) applyEnv(true); return; }
  if (!level.stormInit) { level.stormInit = true; nextBolt = Math.min(nextBolt, 2 + Math.random() * 3); } // on every floor: the first bolt soon
  nextBolt -= dt;
  level.winLook = windowInView() ? (level.winLook || 0) + dt : 0; // look out of a window for a moment: the storm answers
  if (level.winLook < 1.5 || nextBolt > 0) return;
  level.winLook = 0; nextBolt = 16 + Math.random() * 10; boltT = .24; level.bolt2 = false; if (level.boltCv) redrawBolt(level); applyEnv && applyEnv(true);
  const far = .6 + Math.random() * 1.4; setTimeout(() => sfx.thunder(far < 1.4), far * 1000); // the closer the storm, the sooner and the sharper
}

// ---------- main update ----------
function update(dt) {
  level.t += dt; run.minutes += dt * (run.mode === "night" ? 1.25 : CLOCK * (settings.diff === "easy" ? .8 : 1));
  player.inv = Math.max(0, player.inv - dt); player.coffee = Math.max(0, player.coffee - dt);
  if (run.pageT != null) { run.pageT -= dt; if (run.pageT <= 0) pageAnnounce(); }
  if (level.fireT > 0) { const b = Math.floor(level.fireT / 2.2); level.fireT -= dt; if (Math.floor(level.fireT / 2.2) !== b && level.fireT > 0) sfx.alarm(); }
  player.phoneT = Math.max(0, (player.phoneT || 0) - dt); player.noroT = Math.max(0, (player.noroT || 0) - dt); player.busy = Math.max(0, player.busy - dt); player.airplane = Math.max(0, player.airplane - dt);
  updateStink(dt); updateEmotes(dt); updateScenarios(dt); missionTick(dt);
  if (lure) { lure.t -= dt; if (lure.t <= 0) lure = null; }
  if (nerdLure) { nerdLure.t -= dt; if (nerdLure.t <= 0) { if (nerdLure.mesh) level.group.remove(nerdLure.mesh); nerdLure = null; for (const e of level.enemies) if (e.state === "nerd") e.state = "idle"; } }
  updatePlayer(dt);
  for (const p of level.papers) if (!p.taken && Math.hypot(player.x - p.x, player.y - p.y) < .24) pickupPaper(p);
  updateHazards(dt); updateTransports(dt); monitorTick(dt);
  if (mode !== "play") return;
  if (run.mode === "night") { updateNight(dt); if (mode !== "play") return; }
  updateHorde(dt);
  for (const e of level.enemies) { updateEnemy(e, dt); if (mode !== "play") return; }
  updateCalls(dt);
  const L = LEVELS[run.idx];
  if (run.reaScriptT != null) { run.reaScriptT -= dt; if (run.reaScriptT <= 0) { run.reaScriptT = null; startRea(level.reaSpot[0], level.reaSpot[1], 999, true); } }
  if (run.reaRandomT != null) { run.reaRandomT -= dt; if (run.reaRandomT <= 0) { run.reaRandomT = null; const t = randomReaTile(); if (t) startRea(t[0], t[1], 50, false); } }
  reaClockTick();
  if (run.rea && !run.rea.mandatory && run.mode === "night") { run.rea.t -= dt; if (run.rea.t <= 0) { nightDeath(); return; } if (run.rea.t < 20 && (run.reaWarn = (run.reaWarn || 0) - dt) <= 0) { run.reaWarn = 5; setMsg("Noch " + Math.ceil(run.rea.t) + " Sekunden! Lauf!", 2.5, true); sfx.beep(); } }
  else if (run.rea && !run.rea.mandatory) { run.rea.t -= dt; if (run.rea.t <= 0) { clearRea(); run.reaFail = true; showToast("🫀", "#7b8a85", "Zu spät", "Jemand anderes war schneller. Trotzdem: schlechtes Gewissen.", pen({ nerves: 1 })); updateHud(); checkDeath(); } }
  if ((L.blackouts || run.nightBlackouts) && !run.flags.has("power")) {
    if (blackout > 0) { blackout -= dt; if (blackout <= 0) setMsg("Licht ist wieder da. Sowas wie Licht.", 2); }
    else { run.nextBlackout -= dt; if (run.nextBlackout <= 0) { blackout = 9 + Math.random() * 4; run.nextBlackout = 50 + Math.random() * 30; sfx.powerDown(); setMsg("Stromausfall.", 3, true); } }
    if (Math.random() < dt * .012) (Math.random() < .3 ? sfx.creak : sfx.slam)();
  } else if (blackout > 0) blackout -= dt;
  const inDark = level.dark[Math.floor(player.y) * GW + Math.floor(player.x)] && !currentEnv().dark;
  zoneMsgT -= dt;
  if (inDark && !run.wasDark) { sfx.stinger(); if (zoneMsgT <= 0) { setMsg(pick(["Hier hat das Controlling die Beleuchtung gestrichen.", "Dieser Gang ist seit dem Sparprogramm 2019 unbeleuchtet.", "Irgendwo tropft etwas. Hoffentlich Wasser.", "Stromsparmodus. Patientenorientiert."]), 3, true); zoneMsgT = 8; } }
  run.wasDark = inDark;
  updateScares(dt); updateStorm(dt); updateSpook(dt); updateFloors(dt); autoSave(dt);
  applyEnv();
  if (mode !== "play") return;
  if (level.exit && exitOpen() && Math.floor(player.x) === level.exit[0] && Math.floor(player.y) === level.exit[1]) { nextFloor(); return; }
  updateNavi(dt);
  level.objT = (level.objT || 0) - dt; if (level.objT <= 0) { level.objT = .4; trackObjectives(); updateMissionHow(currentObjective()); updateRouteClock(); updateRouteChip(); }
  // ghosts announce themselves: cold screen edges, whispers, a shimmering aura
  { let gd = 99; for (const e of level.enemies) if (!e.gone && TYPES[e.type].ghost) { gd = Math.min(gd, Math.hypot(e.x - player.x, e.y - player.y)); if (e.aura) e.aura.material.opacity = .35 + Math.sin(level.t * 3 + e.x) * .15; if (e.ghostLight) e.ghostLight.intensity = .9 + Math.sin(level.t * 7) * .25; }
    $("frostFx").style.opacity = gd < 7 ? Math.min(1, (7 - gd) / 5).toFixed(2) : 0;
    if (gd < 6 && (level.whisperT = (level.whisperT || 0) - dt) <= 0) { level.whisperT = 2.5 + gd; sfx.whisper(); if (gd < 4) setMsg(pick(["Es wird kalt…", "Jemand atmet hinter dir.", "„Bleib doch…“"]), 1.6, true); } }
  level.buffT = (level.buffT || 0) - dt; if (level.buffT <= 0) { level.buffT = .2; updateBuffs(); }
  focus = findFocus();
  const ab = $("btnAct");
  if (player.channel) { $("actLabel").textContent = player.channel.label; $("actProg").style.height = (player.channel.t / player.channel.total * 100) + "%"; ab.classList.add("ready"); }
  else { $("actProg").style.height = "0"; $("actLabel").textContent = focus ? focus.label : "Aktion"; ab.classList.toggle("ready", !!focus); }
  const pr = $("prompt");
  if (focus && !player.channel) { pr.hidden = false; pr.innerHTML = `<b>${esc(focus.label)}</b> · ${esc(focus.name)}`; } else pr.hidden = true;
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $("toast").hidden = true; }
  if (labT > 0) { labT -= dt; if (labT <= 0) $("lab").hidden = true; }
  if (msg.t > 0) { msg.t -= dt; if (msg.t <= 0) setMsg(statusLine(), 0); } else { const s = statusLine(); if (s !== msg.text) setMsg(s, 0); }
  const glitch = run.glitchT > 0; $("hudClock").textContent = glitch ? "03:33" : fmtTime(run.minutes); $("hudClock").classList.toggle("glitch", glitch);
  $("chipBuff").hidden = true; // the effect bar shows all of this, with time left
  $("hideVeil").hidden = !player.hidden; $("tired").hidden = run.energy > 0;
  // stealth indicator
  let maxAw = 0; for (const e of level.enemies) if (!e.done && !e.static && !(e.type === "J" && Math.hypot(e.x - player.x, e.y - player.y) > 6)) maxAw = Math.max(maxAw, e.type === "J" ? .5 : e.state === "spot" ? 1 : e.aw);
  const sc = $("chipStealth"), safe = playerSafe() || player.hidden;
  sc.textContent = safe ? "SICHER" : maxAw >= 1 ? "ENTDECKT" : maxAw >= .35 ? "VERDACHT" : (player.moveMag === .5 ? "SCHLEICHT" : "UNBEMERKT");
  sc.className = "chip " + (safe ? "good" : maxAw >= 1 ? "bad" : maxAw >= .35 ? "warn" : "good");
  const edge = $("edge"); edge.style.opacity = safe ? 0 : Math.min(1, maxAw); edge.style.setProperty("--edge", maxAw >= 1 ? "rgba(226,72,61,.75)" : "rgba(242,179,61,.6)");
  updateEnergy(); gameTips(dt, maxAw, safe);
}
function statusLine() {
  if (player.hidden) return "Im Wäschewagen. Nicht bewegen.";
  if (playerSafe()) return "Sicherer Raum. Tür zu, hier kommt niemand rein.";
  if (onSafeTile() && run.mode === "night") { const r = safeRoomOf(Math.floor(player.x), Math.floor(player.y)); return r && r.occ > 0 ? "Jemand ist mit dir im Dienstzimmer!" : "Die Tür ist offen! Mach sie zu, sonst kommt jeder rein."; }
  if (run.rea && !run.rea.done) return "REA-ALARM! Folge dem Wegpunkt.";
  if (lure) return "Alle sind in der Cafeteria. Jetzt!";
  if (call) return "Handy klingelt: " + call.def.from;
  if (run.energy <= 0) return "Erschöpft. Du schleichst nur noch. Kaffee!";
  if (inDarkness() && player.lampOn && player.lamp <= 0) return "Taschenlampe leer. Batterie suchen!";
  const c = currentObjective();
  return c ? "Ziel: " + c.text : "Zum Auto!";
}
// gastro: standing in the stink fog costs energy, and every few seconds a nerve
function updateStink(dt) {
  const on = !!(level.stinkSet && !run.flags.has("vent") && !player.hidden && level.stinkSet.has(Math.floor(player.x) + "," + Math.floor(player.y)));
  $("stinkFx").style.opacity = on ? 1 : 0; $("stinkFx").classList.toggle("toxic", on);
  if (!on) { run.stinkT = Math.max(0, (run.stinkT || 0) - dt); return; }
  // toxic: drains fast, red screen, a warning beacon and an alarm while you stand in it
  run.energy = Math.max(0, run.energy - dt * 3.2); run.stinkT = (run.stinkT || 0) + dt;
  if ((run.gasBeep = (run.gasBeep || 0) - dt) <= 0) { run.gasBeep = 1.1; tone(880, 0, .16, "square", .035); tone(660, .2, .16, "square", .035); }
  if (Math.random() < dt * .8) { tone(110, 0, .25, "sawtooth", .02, 80); }
  updateEnergy(); checkDeath();
  if (run.stinkT > 6) { run.stinkT = 0; flash(); showToast("🤢", "#7a9a3a", "Stink-Alarm", pick(["Du atmest aus Versehen ein. Fehler.", "Dein Kittel riecht jetzt auch so. Für immer.", "Irgendwo hat jemand „nur kurz“ gelüftet. 2017.", "Die Augen tränen. Die Nase kündigt."]), pen({ nerves: 1 })); updateHud(); checkDeath(); }
  else if (Math.random() < dt * .25) setMsg(pick(["*hust*", "Bäh.", "Nicht durch die Nase atmen!", "Wer war das?!"]), 1.4);
}
function checkDeath() {
  if (run.energy > 0 || ["dying", "over", "win", "dialog"].includes(mode)) return;
  mode = "dying"; endCall(); clearInputs(); setTimeout(showGameOver, 1200);
}

// ---------- tricks ----------
function throwPen() {
  const fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw);
  let x = player.x, y = player.y;
  for (let i = 0; i < 40; i++) { const nx = x + fx * .15, ny = y + fy * .15; if (blockedAt(nx, ny)) break; x = nx; y = ny; }
  const pen = new THREE.Group(); pen.add(at(mesh(GEO.cyl, lambert(0x2b7bb9), .008, .14, .008), 0, .01, 0)); pen.children[0].rotation.z = Math.PI / 2; pen.position.set(x * S, .01, y * S); pen.rotation.y = Math.random() * 6;
  level.group.add(pen); setTimeout(() => level && level.group.remove(pen), 8000);
  tone(2600, .25, .03, "square", .05); tone(2100, .32, .03, "square", .04);
  let n = 0;
  for (const e of level.enemies) if (!e.static && !e.done && !e.gone && !TYPES[e.type].ghost && Math.hypot(e.x - x, e.y - y) < 5.5 && e.state !== "spot") { e.investigate = { x, y, t: 6 }; e.tyaw = Math.atan2(x - e.x, y - e.y); n++; }
  return n;
}
function toggleCoat() {
  player.civil = !player.civil;
  if (fpHand.children[0]) fpHand.children[0].material = lambert(player.civil ? 0x5a6a7a : 0xf4f4f0);
  sfx.tick(); updateHud();
}
function pageAnnounce() {
  run.pageT = null; if (!run.callbacks.length) return;
  tone(660, 0, .35, "sine", .06); tone(523, .4, .5, "sine", .06);
  showToast("📢", "#c0322a", "Durchsage im ganzen Haus", `„Die Ärztin oder der Arzt vom Dienst, bitte SOFORT ${run.callbacks[0]} zurückrufen!“ Jetzt weiß jeder: Du bist noch im Haus. Ein Oberarzt sucht dich.`, [{ text: "Gesucht" }]);
  for (const e of level.enemies) if (!e.static && !e.done) e.aw = Math.max(e.aw, .3);
  if (!LEVELS[run.idx].safe && !LEVELS[run.idx].final) {
    const [fx, fy] = farthestTile(); const h = spawnEnemy(level, "O", fx + .5, fy + .5); h.hunter = true;
    h.label.material.map = labelTex("SUCHT DICH", "#c0322a", "#fff"); h.label.material.needsUpdate = true;
  }
  setMsg("Du wirst ausgerufen. Ein Oberarzt sucht dich.", 4, true);
}
function workCallbacks() {
  const n = run.callbacks.length; if (!n) return;
  for (const from of run.callbacks) { const c = CALLS.find(c => c.from === from); if (c && c.dept) run.goodwill[c.dept] = (run.goodwill[c.dept] || 0) + 1; }
  run.callbacks = []; run.minutes += n * 3;
  showToast("☎️", "#1f9d55", "Rückrufe erledigt", `${n} Rückruf${n > 1 ? "e" : ""} abgearbeitet. ${n * 3} Minuten weg, dafür ist man dir jetzt wohlgesonnen.`, pen({}).concat([{ text: "+" + n * 3 + " Min" }, good("Goodwill")]));
  updateHud();
}
function fireAlarmDialog(p) {
  if (p.used) { showToast("🔥", "#c0322a", "Feuermelder", "Schon gezogen. Die Feuerwehr kennt dich jetzt beim Vornamen.", []); return; }
  openDialog({ av: "🔥", color: "#c0322a", name: "Feuermelder", role: "Nur im Notfall · Glas einschlagen", text: "Ein roter Kasten. „Nur im Brandfall.“ Darunter jemand mit Kuli: „oder bei Feierabend“. Wenn du ziehst, evakuieren alle für 20 Sekunden. Danach gibt es sehr viel Papierkram.",
    options: [
      opt("Ziehen", () => { p.used = true; const [x, y] = farthestTile(); lure = { x, y, t: 20 }; level.fireT = 20; sfx.alarm(); setTimeout(() => sfx.alarm(), 2100); flash("zap"); return say("RRRRING! Alle rennen zur Sammelstelle. Durch die Lautsprecher: „Bitte bewahren Sie Ruhe und vergessen Sie nicht, Ihre Überstunden einzutragen.“", pen({ mins: 15, tasks: ["Brandschutzbericht (3-fach)", "Gespräch mit der Feuerwehr"] }).concat([good("20 s freie Bahn")])); }, "+25 Min"),
      opt("Lieber nicht", () => say("Vernünftig. Langweilig, aber vernünftig."))] });
}

// ---------- night shift (survival) ----------
function spawnFar(type) {
  const dm = distMap(Math.floor(player.x), Math.floor(player.y), playerPass); let best = -1, bi = -1;
  for (let i = 0; i < dm.length; i++) { const x = i % GW, y = (i / GW) | 0; if (dm[i] > best && grid[y][x] === "." && level.zone[i] === 1) { best = dm[i]; bi = i; } }
  if (bi < 0) return null;
  const e = spawnEnemy(level, type, bi % GW + .5, ((bi / GW) | 0) + .5); if (type === "Q") e.label.visible = false; return e;
}
function nightHour(h) {
  const [time, title, text] = nightHours()[h];
  missionCard(time, title, text); if (h >= 2) sfx.stinger();
  if (h === 1 || h === 4 || h === 6) { if (!wakeWatcher()) spawnFar("Q"); if (!wakeWatcher()) spawnFar("Q"); }
  if (!nightER() && (h === 0 || h === 3 || (h === 5 && settings.diff !== "easy"))) spawnFar("Q"); // the ward got busier: two or three more sleepwalkers
  if (h === 2) spawnFar("g");
  if (h === 3) { const e = spawnFar("J"); if (e) { e.tri.material = TRI_MAT.spot; level.hilde = e; } }
  if (h === 4) { run.nightBlackouts = true; run.nextBlackout = 8; }
  if (h === 5) spawnFar("F");
  if (h === 6) run.zT = 4;
  if (h === 7) spawnFar("C");
  if (h === 8) { level.hildeFast = true; spawnFar("Q"); }
  if (h === 9) { level.dawnRush = true; sfx.ding(); }
}
/* one of the people asleep in the waiting hall wakes up: the decoration becomes a sleepwalker that looks for you */
function wakeWatcher() {
  const ws = level.watchers; if (!ws || !ws.length) return false;
  ws.sort((a, b) => Math.hypot(b.x - player.x, b.y - player.y) - Math.hypot(a.x - player.x, a.y - player.y));
  const w = ws.shift(); w.p.group.visible = false; if (w.p.group.parent) w.p.group.parent.remove(w.p.group);
  const e = spawnEnemy(level, "Q", w.x, w.y); e.label.visible = false; sfx.whisper && sfx.whisper();
  setMsg("In der Wartehalle steht jemand auf. „Nummer 312?“ Niemand hat aufgerufen.", 4, true); return true;
}
/* someone is actually there when the pager sends you: a patient on a stretcher with a monitor, waiting. Patiently. */
function taskScene(t) {
  const g = new THREE.Group(), st = stretcher(); g.add(st);
  const p = makePerson({ skin: rnd(SKIN), hair: rnd(HAIR), hairStyle: rnd(["short", "messy", "long", "bald"]), gown: true, shirt: 0x9cc6e6, noShadow: true, lowDetail: true, mood: rnd(["worried", "tired", "angry"]) });
  p.group.rotation.x = -Math.PI / 2; p.group.position.set(0, 1.02, .88); p.group.scale.setScalar(.96); g.add(p.group);
  g.add(at(boxMesh(.34, .26, .08, 0x22262a), .62, 1.25, -.5)); g.add(at(boxMesh(.3, .2, .01, 0x0a2a14), .62, 1.25, -.455)); g.add(at(mesh(GEO.cyl, phong(0x9aa3a6, 70), .02, 1.1, .02), .62, .55, -.5));
  g.add(at(sprite(labelTex("📟 WARTET AUF DICH", "#a6e38f", "#10221a"), 1.3, .22), 0, 1.9, 0));
  g.position.set((t.x + .5) * S, 0, (t.y + .5) * S); g.rotation.y = Math.random() * 6.28; level.group.add(g); t.mesh = g;
}
/* a resuscitation looks like one: crash cart, a monitor with a flat line, a nurse who has already started and is very glad to see you */
function reaScene(g) {
  g.add(at(boxMesh(.5, .9, .4, 0xc0322a), -.75, .45, .2)); g.add(at(boxMesh(.36, .22, .3, 0xf2c300), -.75, 1.02, .2)); for (const [a, b] of [[-.2, -.15], [.2, -.15], [-.2, .15], [.2, .15]]) g.add(at(mesh(GEO.cyl, lambert(0x1b1b1b), .04, .05, .04), -.75 + a, .03, .2 + b));
  g.add(at(boxMesh(.4, .3, .08, 0x22262a), .7, 1.3, .9)); const scr = at(boxMesh(.34, .22, .01, 0x061a0c), .7, 1.3, .945); g.add(scr); g.add(at(boxMesh(.3, .012, .012, 0x3dff8a), .7, 1.3, .952)); g.add(at(mesh(GEO.cyl, phong(0x9aa3a6, 70), .02, 1.15, .02), .7, .58, .9));
  const n = makePerson({ skin: rnd(SKIN), hair: rnd(HAIR), hairStyle: "bun", scrubs: true, shirt: 0x4fb3a9, pants: 0x4fb3a9, noShadow: true, lowDetail: true, mood: "worried" }); n.group.position.set(.55, 0, .25); n.group.rotation.y = -Math.PI / 2; g.add(n.group);
  g.add(at(sprite(labelTex("„ENDLICH! ICH DRÜCKE SEIT ZEHN MINUTEN!“", "#ffffff", "#c0322a"), 2, .22), .55, 2.25, .25));
}
const reaPlan = () => { if (run.reaSureH == null) run.reaSureH = 2 + Math.floor(Math.random() * 3); if (run.reaSureH2 == null) run.reaSureH2 = 5 + Math.floor(Math.random() * 3); };
const reaDue = () => { const n = run.reaCount || 0; return (n < 1 && run.hour >= run.reaSureH) || (n < 2 && run.hour >= run.reaSureH2); };
function newTask() {
  const doors = level.doors.filter(d => !d.safe && d.num); if (!doors.length) return;
  const d = pick(doors), inner = DIRS.map(([dx, dy]) => [d.x + dx, d.y + dy]).find(([x, y]) => level.zone[y * GW + x] === 2 && !solidMove(cell(x, y)));
  if (!inner) { run.taskT = 3; return; }
  const reaOk = run.hour >= 1 && !run.rea && !(run.reaCool > 0) && (run.reaCount || 0) < (nightER() ? 4 : 3);
  reaPlan(); // every night has at least two: one between 00:00 and 02:59, one between 03:00 and 05:59
  const mustRea = reaDue();
  if (reaOk && (mustRea || Math.random() < (nightER() ? .25 : .15))) { run.reaCount = (run.reaCount || 0) + 1; startRea(inner[0], inner[1], (nightER() ? 95 : 75) * (settings.diff === "easy" ? 1.25 : 1), false); run.taskT = 30; return; }
  // the pager asks first: you may accept the job or palm it off (with consequences)
  const named = LEVELS[run.idx].plates && d.plate, t = { x: inner[0], y: inner[1], room: named ? d.plate : d.num, text: pick(named && NIGHT_TASKS_ROOM[d.plate] || (nightER() ? NIGHT_TASKS_ER : NIGHT_TASKS)) };
  // most pages are about a patient: say so, instead of starting in the middle of the sentence
  if (/^(will|hat|ist|singt|hält) /.test(t.text)) t.text = pick(["Ein Patient ", "Eine Patientin "]) + t.text; else if (/^(wollen|haben) /.test(t.text)) t.text = "Die Angehörigen " + t.text;
  run.taskT = 9999; sfx.beep(); setTimeout(() => sfx.beep(), 220); setTimeout(() => sfx.beep(), 440);
  startCall({ from: "Pager · " + nightRoom(t.room), sub: nightPlace(), av: "📟", text: t.text + ". 72 Minuten.",
    onAccept: () => { run.declineRow = 0; run.task = Object.assign(t, { deadline: run.minutes + 72 }); taskScene(run.task); naviT = 0; showToast("📟", "#a6e38f", "Übernommen · " + nightRoom(t.room), t.text + ". Du hast 72 Minuten.", []); updateHud(); },
    onDecline: () => {
      run.taskT = 36 + Math.random() * 18; run.nightDeclined = (run.nightDeclined || 0) + 1; run.declineRow = (run.declineRow || 0) + 1;
      if (run.declineRow >= 2) { // twice in a row: now somebody comes to fetch you in person
        run.declineRow = 0;
        if (hildeHunt(40, null, true)) { showToast("🕯️", "#e2483d", "Zweimal abgelehnt", "„Arzt nicht erreichbar.“ Schwester Hildegard hat es gehört. Sie kommt dich holen. Auch ins Dienstzimmer: Sie hat einen Schlüssel. Schau sie an, dann bleibt sie stehen. Oder versteck dich im Bett oder Wäschewagen.", pen({ nerves: 1 })); sfx.stinger(); updateHud(); checkDeath(); return; }
        const h = spawnFar("N");
        if (h) { h.hunter = true; h.huntT = 50; h.label.material.map = labelTex("NACHTSCHWESTER · SUCHT DICH", "#c0322a", "#fff"); h.label.material.needsUpdate = true; }
        showToast("🙅", "#e2483d", "Zweimal abgelehnt", "„Arzt nicht erreichbar.“ Die Nachtschwester kommt dich holen. Persönlich. Sie hat einen Schlüssel für jede Tür.", pen({ nerves: 1 })); sfx.stinger(); updateHud(); checkDeath(); return;
      }
      if (Math.random() < .55) showToast("🙅", "#a6e38f", "Abgelehnt", pick(["Schwester Ayşe übernimmt. Ihr Seufzer kommt durch den Pager. In HD.", "Der Pager schweigt beleidigt. " + nightRoom(t.room) + " klingelt jetzt bei der Notaufnahme.", "Du tippst „Bin in REA“. Du bist auf dem Sofa. Niemand prüft das. Noch."]), [good("Ruhe")]);
      else showToast("🙅", "#e2483d", "Abgelehnt", pick([nightRoom(t.room) + " klingelt jetzt alle 30 Sekunden. Bis 7 Uhr.", "Die Stationsleitung notiert: „Arzt nicht erreichbar.“ Mit Datum. Und Uhrzeit. Und Smiley.", "Hildegard hat es gehört. Sie lächelt. Das ist schlimmer."]), pen({ nerves: 1 }));
      updateHud(); checkDeath();
    } });
}
function completeTask() {
  if (!run || !run.task) return; // the deadline ran out in the very second you finished: nothing left to complete
  if (run.task.mesh) level.group.remove(run.task.mesh); run.truceT = 10;
  run.nightDone++; run.task = null; run.taskT = 42 + Math.random() * 22; sfx.ding();
  // what a finished job is worth: energy, a stretch of undisturbed rest in the safe room, and every third one makes them forget they found you once
  run.campT = Math.min(run.campT || 0, 0) - 40; run.campW = 0;
  const forgiven = run.nightDone % 3 === 0 && (run.found || 0) > 0; if (forgiven) run.found--;
  setTimeout(() => { if (run && run.mode === "night") setMsg(forgiven ? "Dritte Aufgabe erledigt: Ein Fund ist vergessen. Du bist wieder bei " + (run.found || 0) + "/3." : "Verdient: 40 Sekunden ungestörte Ruhe " + nightSafeIn() + "." + (run.nightDone % 3 ? " Noch " + (3 - run.nightDone % 3) + " bis ein Fund gestrichen wird." : ""), 5); }, 2600);
  showToast("✅", "#1f9d55", "Erledigt", pick(["Es war nichts. Es ist nie etwas. Außer wenn doch.", "„Danke, Herr Doktor.“ Es ist 3 Uhr. Du bist gerührt.", "Problem gelöst. Ein neues ist schon unterwegs.", "Der Patient schläft wieder. Du nicht.", "Du schreibst es auf. Niemand wird es je lesen."]), gain({ energy: 12, text: "Aufgabe " + run.nightDone }));
  updateHud();
}
function failTask() {
  const room = run.task.room; if (run.task.mesh) level.group.remove(run.task.mesh); run.nightFail++; run.task = null; run.taskT = 38 + Math.random() * 18;
  // a missed page sends Hildegard (once she is around, with a key for the duty room), otherwise the night nurse
  setTimeout(() => { if (!run || run.mode !== "night" || mode !== "play") return; if (hildeHunt(40, "Hildegard sucht dich. Zi. " + room + " wartet noch. Sie hat einen Schlüssel fürs Dienstzimmer.", true)) { sfx.stinger(); return; } const h = spawnFar("N"); if (!h) return; h.hunter = true; h.huntT = 45; h.label.material.map = labelTex("NACHTSCHWESTER · SUCHT DICH", "#c0322a", "#fff"); h.label.material.needsUpdate = true; setMsg("Die Nachtschwester sucht dich. Zi. " + room + " wartet noch.", 4, true); }, 2500);
  showToast("⏰", "#c0322a", "Zu spät · " + nightRoom(room), pick([nightRoom(room) + " hat beim Chefarzt angerufen. Privat. Um 3 Uhr.", "Die Angehörigen haben eine Google-Bewertung geschrieben. Live.", "Der Patient hat sich selbst versorgt. Mit dem Defibrillator. Er ist okay. Der Defi nicht."]), pen({ nerves: 1 }));
  updateHud(); checkDeath();
}
/* found: they did not look for you all night for nothing. A short talk about the emergency that is none. It changes nothing; that is the point. */
/* the night announcements are not just jokes: someone up there is watching you, and what they say happens.
   Sometimes it helps (everyone freezes, cake lures them away), mostly it does not (they all come to where you are,
   Hildegard gets your location, the lights go out, every door slams). Never twice the same in one night. */
const NIGHT_PA_FLAVOR = ["„Es wurde ein Feierabend gefunden. Er kann an der Pforte abgeholt werden. Er ist von 2011 und sehr scheu.“",
  "„Der Hintergrunddienst ist erreichbar. Er schläft in einem Schrank im Keller. Klopfen Sie dreimal. Klopfen Sie nicht viermal.“",
  "„Die Uhren im Haus wurden aus Kostengründen gebeten, langsamer zu laufen. Sie haben zugestimmt. Die Nacht dauert jetzt elf Stunden.“",
  "„Achtung: Ein Schaf aus Zimmer 9 zählt jetzt die Patienten. Bei 34 schläft es ein. Wir sind bei 33.“",
  "„Wir bitten um Verständnis.“ (Mehr kam nicht. Das Mikrofon atmet noch.)",
  "„Der Pförtner meldet: Jemand will rein. Er klopft von innen.“",
  "„Wer im Aufzug steht: Bitte nicht in den Spiegel sehen. Der Aufzug hat keinen Spiegel.“"];
const NIGHT_PA_FLAVOR_ER = ["„Der Fahrer des Rettungswagens wird gebeten, seinen Patienten wieder mitzunehmen. Der Patient wird gebeten, nicht hinterherzulaufen.“",
  "„Die Wartezeit beträgt aktuell: ja.“",
  "„Das Notfall-CT bittet um Ruhe. Es versucht, sich an etwas zu erinnern.“"];
/* where you are, said out loud: the nearest door sign, or just "on the corridor" */
function paWhere() {
  let best = null, bd = 6.5;
  for (const d of level.doors) { const name = d.safe ? null : d.plate || (d.num ? nightRoom(d.num) : null); if (!name) continue; const dd = Math.hypot(d.x + .5 - player.x, d.y + .5 - player.y); if (dd < bd) { bd = dd; best = name; } }
  const inRoom = level.zone[Math.floor(player.y) * GW + Math.floor(player.x)] !== 1;
  return !best ? "auf dem Flur. Allein. Noch" : inRoom ? "in „" + best + "“" : "auf dem Flur, gleich bei „" + best + "“";
}
/* everyone of these kinds within reach walks to where you are standing right now. Fast. */
function paCall(types, secs, reach) {
  let n = 0;
  for (const e of level.enemies) if (!e.gone && types.includes(e.type) && Math.hypot(e.x - player.x, e.y - player.y) < reach) { e.investigate = { x: player.x, y: player.y, t: secs, fast: true }; e.stun = 0; n++; }
  return n;
}
const paEasy = () => settings.diff === "easy";
const NIGHT_PA_EVENTS = [
  { k: "ortung", bad: true, w: 3, ok: () => true, run() {
      const txt = pick([`„Kurze Durchsage für alle Patienten: Der diensthabende Arzt ist gerade ${paWhere()}. Er hat jetzt Zeit für Sie.“`,
        `„Gute Nachricht für alle mit einer Frage: Der Arzt ist ${paWhere()}. Er läuft nicht weg. Hoffentlich.“`,
        `„Der Diensthabende ist gefunden. Er ist ${paWhere()}. Bitte alle hin. Langsam. Er erschrickt leicht.“`]);
      const n = paCall(nightER() ? ["Q", "Z", "N"] : ["Q", "N"], paEasy() ? 12 : 18, 16); run.paHuntT = paEasy() ? 12 : 18;
      setTimeout(() => { if (mode !== "play") return; sfx.stinger(); setMsg(n ? "Überall Schlurfen. Sie kommen hierher. Weg da!" : "Schlurfen. Weit weg. Diesmal.", 4, true); }, 1800);
      return [txt, "bad"]; } },
  { k: "hilde", bad: true, w: 3, ok: () => level.hilde && !level.hilde.gone && !(level.hilde.hunt > 0), run() {
      const txt = pick([`„Schwester Hildegard, bitte zum Diensthabenden. Er ist ${paWhere()}.“ Eine Pause. „Sie weiß es schon.“`,
        `„Schwester Hildegard: Der Arzt ist ${paWhere()}. Bitte die Kurven gleich mitbringen. Alle.“`,
        `„Hildegard. Er ist ${paWhere()}.“ Niemand hat das Mikrofon angefasst.`]);
      setTimeout(() => { if (mode === "play" && hildeHunt(paEasy() ? 11 : 16, "Die Kerze dreht sich. Hildegard kommt. Schau sie an, dann bleibt sie stehen.")) sfx.stinger(); }, 1500);
      return [txt, "bad"]; } },
  { k: "hildeSoon", w: 2, once: true, ok: () => !level.hilde && run.hour < 3, run() {
      setTimeout(() => noise(0, 1.2, 1800, 1, .03), 2600);
      return ["„Schwester Hildegard meldet sich zum Dienst. Um 01:00 Uhr. Sie war noch nie zu spät. Sie war noch nie krank. Sie war noch nie …“ (Rauschen)", "bad"]; } },
  { k: "licht", bad: true, w: 2, ok: () => run.hour >= 1 && blackout <= 0, run() {
      setTimeout(() => { if (mode !== "play") return; blackout = Math.max(blackout, paEasy() ? 6 : 9); sfx.powerDown(); setMsg("Dunkel. Ganz dunkel. Irgendwo schlurft jemand los.", 3.5, true); }, 2600);
      return [pick(["„Aus Kostengründen schalten wir das Licht jetzt ab. Für zehn Sekunden. Bitte bleiben Sie, wo Sie sind. Wir finden Sie.“", "„Stromsparprogramm Nacht. In drei … zwei … eins …“"]), "bad"]; } },
  { k: "tueren", bad: true, w: 2, ok: () => level.doors.filter(d => d.open && !d.safe).length >= 3, run() {
      const ds = level.doors.filter(d => d.open && !d.safe && Math.hypot(d.x + .5 - player.x, d.y + .5 - player.y) > 2 && !level.enemies.some(e => Math.floor(e.x) === d.x && Math.floor(e.y) === d.y)).sort(() => Math.random() - .5).slice(0, 8);
      ds.forEach((d, i) => setTimeout(() => { if (mode !== "play" || !run || run.mode !== "night" || !d.open || (Math.floor(player.x) === d.x && Math.floor(player.y) === d.y) || level.enemies.some(e => Math.floor(e.x) === d.x && Math.floor(e.y) === d.y)) return; setDoor(d, false, true); sfx.slam(); }, 2200 + i * 260));
      return [pick(["„Brandschutzübung. Alle Türen schließen JETZT. Wer drin ist, bleibt drin. Wer draußen ist: viel Glück.“", "„Achtung, die Türen schließen. Bitte nicht dazwischen stehen. Und nicht dahinter. Und nicht davor.“"]), "bad"]; } },
  { k: "freeze", w: 3, ok: () => level.enemies.some(e => e.type === "Q" && !e.gone), run() {
      const secs = paEasy() ? 13 : 10;
      for (const e of level.enemies) if (e.type === "Q" && !e.gone) { e.stun = secs; e.aw = 0; e.state = "idle"; delete e.investigate; emote(e, "😴"); }
      run.paFreezeT = secs;
      setTimeout(() => mode === "play" && setMsg(`Auf dem ganzen Flur bleiben sie stehen. Mitten im Schritt. ${secs} Sekunden. Nutze sie.`, 4), 1200);
      setTimeout(() => mode === "play" && run && run.mode === "night" && setMsg("Sie gehen wieder. Ins Bett ist keiner gegangen.", 3, true), secs * 1000 + 1200);
      return [pick(["„Alle Patienten bitte SOFORT zurück in die Betten. Das ist keine Bitte.“", "„Achtung, Bettruhe! Wer jetzt noch läuft, bekommt Visite. Vom Chefarzt.“"]), "good"]; } },
  { k: "kuchen", w: 2, ok: () => !(lure && lure.t > 0), run() {
      setTimeout(() => { if (mode !== "play") return; const [x, y] = farthestTile(); lure = { x, y, t: paEasy() ? 16 : 13 }; setMsg("Alle drehen um. Richtung Kuchen. Jetzt!", 3.5, true); }, 1500);
      return [nightER() ? "„Gratis Kaffee am Automaten! Nur jetzt. Nur für Wartende. Bitte drängeln Sie nicht. Sie drängeln.“" : "„Gratis Kuchen in der Teeküche! Nur heute. Nur für Patienten. Und für Hildegard.“", "good"]; } },
  { k: "nummer", bad: true, w: 3, ok: () => nightER(), run() {
      const n = pick(["312", "666", "013", "000", "404"]);
      if (level.numBoard) { level.numBoard.material.map = textTex(["NUMMER", n], "#0a0a0a", "#ff3a2a", 256, 160, 64); level.numBoard.material.needsUpdate = true; }
      setTimeout(() => { if (mode !== "play") return; wakeWatcher(); const k = paCall(["Z", "Q"], paEasy() ? 10 : 15, 14); setMsg(`In der Wartehalle stehen sie auf. Alle haben einen Zettel. Auf allen steht ${n}.${k ? " Sie suchen den Arzt." : ""}`, 4.5, true); sfx.stinger(); }, 1800);
      return [pick([`„Wartenummer ${n}, bitte zum Diensthabenden. Er ist ${paWhere()}.“`, `„Nummer ${n}. Nummer ${n}. Nummer ${n}, bitte. Er wartet ${paWhere()}.“`]), "bad"]; } },
  { k: "hinter", bad: true, w: 2, ok: () => run.hour >= 2 && level.enemies.filter(e => e.type === "Q" && !e.gone).length < 12, run() {
      setTimeout(() => {
        if (mode !== "play") return; blackout = Math.max(blackout, .6); const fx = Math.sin(player.yaw), fy = Math.cos(player.yaw); // behind you
        for (let d = 5; d >= 3; d -= .5) { const tx = Math.floor(player.x + fx * d), ty = Math.floor(player.y + fy * d);
          if (cell(tx, ty) === "." && los(player.x, player.y, tx + .5, ty + .5)) { const e = spawnEnemy(level, "Q", tx + .5, ty + .5); e.label.visible = false; e.stun = 2.5; e.aw = .5; e.tyaw = Math.atan2(player.x - e.x, player.y - e.y); break; } }
        sfx.whisper(); setMsg("Hinter dir atmet jemand.", 3, true); }, 2400);
      return ["„B̷i̶t̴t̵e̷ ̴d̶r̸e̷h̴e̵n̶ ̸S̵i̶e̷ ̴s̸i̵c̷h̶ ̸j̵e̷t̸z̴t̵ ̷n̴i̶c̸h̵t̷ ̴u̶m̸.“", "bad glitch"]; } },
  { k: "lampe", bad: true, w: 3, ok: () => lampVisible(), run() {
      const n = paCall(["Q", "N", "Z"], 12, 12); setTimeout(() => mode === "play" && setMsg(n ? "Lampe aus! Sie haben das Licht gesehen." : "Lampe aus. Sicher ist sicher.", 3.5, true), 1500);
      return ["„Bitte schalten Sie Ihre Taschenlampe aus. Man sieht Sie sonst. Von überall.“", "bad"]; } },
  { k: "stand", w: 2, ok: () => true, run() {
      const n = run.found || 0;
      return [n ? `„Zwischenstand: Der Diensthabende wurde heute Nacht ${n === 1 ? "einmal" : "zweimal"} gefunden. Wer ihn als Nächstes findet, darf ihn behalten.“` : "„Zwischenstand: Der Diensthabende wurde noch nicht gefunden. Die Wetten stehen neun zu eins. Gegen ihn.“", ""]; } },
  { k: "flavor", w: 2, again: true, ok: () => true, run() { return [pick(nightER() && Math.random() < .5 ? NIGHT_PA_FLAVOR_ER : NIGHT_PA_FLAVOR), ""]; } },
];
function nightPA() {
  const calm = nightTruce() || playerSafe() || player.hidden || run.minutes >= NIGHT_END; // nobody gets hunted while saving a life (or while hiding: the hunt would be over before it began)
  let pool = NIGHT_PA_EVENTS.filter(v => !(run.paUsed || []).includes(v.k) && v.ok() && !(calm && v.bad));
  if (run.paLastBad && pool.some(v => !v.bad)) pool = pool.filter(v => !v.bad); // never two bad ones in a row
  if (!pool.length) { run.paUsed = (run.paUsed || []).filter(k => NIGHT_PA_EVENTS.find(v => v.k === k).once); pool = NIGHT_PA_EVENTS.filter(v => !run.paUsed.includes(v.k) && v.ok() && !(calm && v.bad)); }
  if (!pool.length) return false;
  let r = Math.random() * pool.reduce((a, v) => a + v.w, 0), ev = pool[pool.length - 1];
  for (const v of pool) if ((r -= v.w) < 0) { ev = v; break; }
  if (!ev.again) (run.paUsed = run.paUsed || []).push(ev.k);
  run.paLastBad = !!ev.bad;
  const [text, cls] = ev.run();
  sfx.pa(); paBanner(text, cls, cls && cls.includes("bad") ? "Durchsage · betrifft dich" : cls === "good" ? "Durchsage · gute Nachricht" : "Durchsage");
  return true;
}
const FOUND_TALKS = {
  Q: [["„Herr Doktor, meine Nase läuft. Aber nur links. Warum nicht rechts?“", ["„Das ist Zufall.“", "„Zufall gibt es nicht. Das hat mein Heilpraktiker gesagt.“ Er hält die rechte Nasenseite zu. Zur Sicherheit."], ["„Soll ich rechts nachsehen?“", "Er dreht dir die rechte Seite zu. Ihr schaut gemeinsam hinein. Da ist nichts. Das beunruhigt ihn am meisten."], ["„Seien Sie froh.“", "„Bin ich nicht.“ Er schlafwandelt beleidigt weiter."]],
    ["„Ich hab eine Zecke gesehen. Im Fernsehen. Seitdem juckt es.“", ["„Das ist psychosomatisch.“", "„Psycho was? Ich bin nicht verrückt. Ich hab nur ferngesehen.“"], ["„Welcher Sender?“", "„Arte.“ Du nickst ernst. Arte-Zecken sind die schlimmsten."], ["„Umschalten hilft.“", "Er probiert es mit der Fernbedienung, die er nicht dabei hat. Es hilft trotzdem."]],
["„Herr Doktor … ich kann nicht schlafen.“ Er schlafwandelt. Er schläft gerade.", ["„Sie schlafen doch.“", "„Ach so.“ Er schläft weiter. Im Stehen. Vor dir."], ["„Zählen Sie Schäfchen.“", "Er zählt. Laut. Bei 4.000 ist Frühdienst."], ["„Ich auch nicht.“", "Ihr schweigt gemeinsam. Es ist der schönste Moment der Nacht."]],
    ["„Mein Bettnachbar atmet.“", ["„Das ist gut.“", "„Aber so LAUT.“ Er macht es vor. Es ist wirklich laut."], ["„Soll er aufhören?“", "Er überlegt lange. „Nur nachts.“"], ["Ohrstöpsel versprechen", "Du hast keine. Du versprichst sie trotzdem. Lieferzeit laut Einkauf: 2031."]],
    ["„Wann ist eigentlich Visite?“ Es ist drei Uhr.", ["„Jetzt.“", "Du machst Visite. Um drei. Für einen. „Endlich nimmt sich mal jemand Zeit.“"], ["„Um sieben.“", "„Dann warte ich hier.“ Er wartet. Direkt hinter dir."], ["„Die war gestern.“", "Er nickt. „Dachte ich mir. Ich war nicht da. Ich war hier.“"]],
    ["„Ich wollte nur sagen: Das Essen war kalt.“ Das Essen war vor neun Stunden.", ["„Das tut mir leid.“", "„Es war Eis.“ Er wollte es nur gesagt haben."], ["„Ich gebe es weiter.“", "An wen? Du überlegst. Es gibt niemanden. Du nickst trotzdem."], ["„Meins auch.“", "Er legt dir die Hand auf die Schulter. Sie ist auch kalt."]]],
  Z: [["„Mein Hund hat meinen Nachbarn gebissen. Ich hab zugeschaut. Jetzt hab ich Angst vor Tollwut.“", ["„Sie wurden nicht gebissen.“", "„Aber ich hab es SEHR genau angeschaut.“ Er will trotzdem eine Spritze. Zur Sicherheit. In jeden Arm eine."], ["„Und der Nachbar?“", "„Der ist nicht mitgekommen. Der ist ja nicht krank. Nur gebissen.“"], ["„Wie geht es dem Hund?“", "„Gut. Der Hund ist geimpft.“ Er schaut dich an, als wäre das deine Schuld."]],
    ["„Mein Schuh ist zu eng. Wenn ich ihn anziehe, tut der Fuß weh. Ich brauche ein MRT.“", ["„Ziehen Sie den Schuh aus.“", "Er zieht ihn aus. „Jetzt tut es nicht mehr weh.“ Er ist entsetzt. „Das ist ja noch schlimmer. Das muss man abklären.“"], ["„Vom Fuß oder vom Schuh?“", "Er überlegt lange. „Von beidem. Im Vergleich.“"], ["„Größere Schuhe kaufen.“", "„Das hat mein Orthopäde auch gesagt. Deshalb bin ich ja hier. Zweitmeinung.“"]],
    ["„Ich hab gegähnt. Und es hat geknackt. Im Kiefer. Zweimal.“", ["„Das ist normal.“", "„Bei Ihnen vielleicht.“ Er gähnt demonstrativ. Es knackt. „DA! Haben Sie das gehört?“"], ["„Nicht mehr gähnen.“", "Er nickt. Er gähnt. Er schaut dich anklagend an."], ["„Wann haben Sie zuletzt geschlafen?“", "„Ich warte seit 14 Uhr. Wie soll ich da schlafen?“"]],
    ["„Ich hab Ibuprofen genommen. Jetzt tut gar nichts mehr weh. Ist das gefährlich?“", ["„Nein, das ist der Sinn.“", "„Und wenn was Schlimmes ist und ich merke es nicht?“ Er nimmt sicherheitshalber noch eine."], ["„Was hat denn vorher weh getan?“", "„Weiß ich nicht mehr. Deshalb bin ich ja beunruhigt.“"], ["„Warten Sie, bis es wieder weh tut.“", "„Wie lange?“ „Etwa 14 Stunden.“ Er setzt sich in die Wartehalle. Das passt."]],
["„Ich hab das seit 2019. Aber HEUTE Nacht dachte ich: Jetzt reicht's.“", ["„Was genau haben Sie?“", "Er weiß es nicht mehr. Aber es war schlimm. Er will bleiben, bis es ihm wieder einfällt."], ["„Warum nachts?“", "„Tagsüber ist es hier immer so voll.“"], ["„Und Ihr Hausarzt?“", "„Der hat gesagt, ich soll zum Arzt gehen.“"]],
    ["„Ich hab gegoogelt. Es ist entweder ein Schnupfen oder etwas Tropisches.“", ["„Waren Sie in den Tropen?“", "„Im Gartencenter.“"], ["„Ein Schnupfen.“", "„Das sagt Google auch. Aber Google ist kein Arzt.“ Du gleich auch nicht mehr."], ["„Etwas Tropisches.“", "Er strahlt. Endlich nimmt ihn jemand ernst. Er ruft seine Mutter an. Um drei."]],
    ["„Ich brauche nur eine Krankmeldung. Für letzte Woche.“", ["„Waren Sie letzte Woche krank?“", "„Nein. Aber müde.“ Du verstehst ihn besser, als dir lieb ist."], ["„Das geht nicht rückwirkend.“", "„Dann für nächste Woche.“ Er plant voraus. Respekt."], ["„Für mich bitte auch eine.“", "Er lacht. Du nicht."]],
    ["„Mein Finger. Schauen Sie.“ Du schaust. Es ist ein Finger.", ["„Was ist damit?“", "„Eben. Früher hat der wehgetan.“"], ["„Sieht gut aus.“", "„Das sagen alle. Deshalb bin ich ja hier.“"], ["Den Finger fotografieren", "Er hat schon 40 Fotos. Er zeigt sie dir. Alle. Chronologisch."]]],
  N: [["„Bett 7 klingelt seit einer Stunde. Ich hab gesagt, der Arzt kommt gleich. Das war um zehn.“", ["„Was will Bett 7?“", "„Wissen, wann der Arzt kommt.“"], ["„Ich komme gleich.“", "Sie schreibt es auf. Mit Uhrzeit. Zum vierten Mal."], ["„Ich war nie hier.“", "„Das sagen Sie jede Nacht.“"]],
    ["„Nur kurz abzeichnen: 41 Kurven, die Betäubungsmittel, und hier, das ist eine Glückwunschkarte.“", ["Alles unterschreiben", "Du hast gerade Tante Renate zum 80. gratuliert. Herzlich. Mit Stempel."], ["„Wer hat Geburtstag?“", "„Niemand. Die Karte ist für die Kündigung von Schwester Biggi.“"], ["Nur die Karte unterschreiben", "Sie seufzt. Die Kurven warten. Die Kurven warten immer."]]],
  F: [["„Wir haben nur drei Fragen. Erstens: Warum ist es hier nachts so dunkel?“", ["„Weil es Nacht ist.“", "Sie notieren es. „Zweitens: Wer hat das entschieden?“"], ["„Sparmaßnahme.“", "„Das dachten wir uns.“ Sie fotografieren die Lampe."], ["„Was ist die dritte Frage?“", "„Die kommt nach der zweiten.“ Die zweite hat Unterpunkte."]],
    ["„Opa sagt, ihm geht es gut. Das macht uns Sorgen.“", ["„Das ist doch schön.“", "„So ist er sonst nie.“ Alle sieben nicken."], ["„Soll ich nach ihm sehen?“", "„Nein, er schläft. Wir wollten es nur mal gesagt haben.“ Um halb vier."], ["„Mir geht es auch gut.“", "Jetzt machen sie sich auch um dich Sorgen. Zu Recht."]]],
  C: [["„Ah. Sie sind ja noch da. Gut. Ich hätte da einen Gedanken zur Visitenkultur.“ Es ist fünf Uhr.", ["Zuhören", "Der Gedanke hat eine Einleitung. Und ein Fazit. Dazwischen liegt Davos."], ["„Um diese Zeit?“", "„Die besten Ideen habe ich im Stehen.“ Er hat sie alle im Stehen. Vor dir."], ["„Ich bin eigentlich im Notfall.“", "„Das hier ist wichtiger.“ Es ist nicht wichtiger."]]],
  g: [["„Ich suche meinen Feierabend. Hast du ihn gesehen? 2009 war er noch da.“", ["„Nein. Meinen auch nicht.“", "Er nickt langsam. „Dann suchen wir zusammen.“ Bitte nicht."], ["„Vielleicht im Keller?“", "„Da komme ich ja her.“"], ["„Geh nach Hause, Ewig.“", "„Ich BIN zu Hause.“ Das ist das Traurigste, was du heute gehört hast."]]],
};
/* more of them: nobody should hear the same story twice in a row (bagPick goes through all of them first) */
FOUND_TALKS.Q.push(
  ["„Herr Doktor, ich hab geträumt, ich wäre wach. Jetzt weiß ich nicht mehr, was stimmt.“", ["„Sie schlafen.“", "„Dann ist das hier ein Traum?“ Er kneift dich. Nicht sich. Dich."], ["„Sie sind wach.“", "„Dann ist das hier echt?“ Er schaut auf deinen Kittel. „Oh nein.“"], ["„Ich weiß es auch nicht.“", "Ihr steht eine Weile da. Keiner von euch wacht auf."]],
  ["„Ich hab geklingelt. Um zehn. Wegen dem Licht.“ Er zeigt nach oben. Das Licht ist aus.", ["„Es ist doch aus.“", "„Eben. Ich wollte es AN haben.“"], ["„Soll ich es anmachen?“", "„Nein, jetzt hab ich mich dran gewöhnt.“"], ["„Ich notiere es.“", "Er schaut zu, wie du nichts schreibst. Er nickt zufrieden."]],
  ["„Mein Gebiss ist weg. Es war im Glas. Jetzt ist nur noch das Glas da.“", ["„Wir suchen es morgen.“", "„Es sucht MICH. Ich hör es klappern.“ Du hörst es jetzt auch."], ["„Haben Sie es verschluckt?“", "Er denkt nach. Er lächelt. Zahnlos. Das beantwortet nichts."], ["Unter das Bett schauen", "Da ist es nicht. Aber ein zweites Glas. Mit einem fremden Gebiss. Es grinst."]],
  ["„Ist das hier die Kantine?“ Es ist der Flur. Es ist drei Uhr.", ["„Die Kantine hat zu.“", "„Seit wann?“ – „Seit 1994.“ Er nickt. „Das erklärt das Schnitzel.“"], ["„Ja.“", "Er bestellt ein Schnitzel. Bei dir. Du nimmst die Bestellung auf. Was soll's."], ["„Sie sind nüchtern.“", "„Seit wann?“ – „Seit gestern.“ Er sieht dich an wie einen Verräter."]],
  ["„Ich muss mal. Aber ich weiß nicht mehr, wo.“", ["„Den Flur runter, links.“", "Er geht rechts. Das ist jetzt das Problem des Frühdienstes."], ["„Haben Sie einen Katheter?“", "Er schaut an sich herunter. „Jetzt ja.“ Er ist überrascht. Du auch."], ["„Ich bring Sie hin.“", "Er nimmt deine Hand. Seine ist eiskalt. Nach zwei Metern findet er den Weg allein."]],
  ["„Meine Infusion piept. In meinem Kopf. Seit Dienstag.“", ["„Sie haben keine Infusion.“", "„Dann piept was anderes.“ Ihr lauscht. Es piept. Leise. Irgendwo."], ["„Ich stell sie ab.“", "Du drückst auf seinen Ellbogen. Es hört auf. Er ist beeindruckt. Du auch."], ["„Hier piept alles.“", "„Ich weiß.“ Er seufzt. „Ich wollte nur nicht allein piepen.“"]],
  ["„Ich hab die Schwester gefragt, wann ich entlassen werde. Sie hat gelacht. Seitdem lacht sie, wenn sie mich sieht.“", ["„Bald.“", "Jetzt lachst du auch. Er schaut dich enttäuscht an."], ["„Wer ist Ihr Arzt?“", "Er zeigt auf dich. Du hast ihn noch nie gesehen. Er dich seit drei Wochen."], ["„Morgen.“", "„Das hat sie auch gesagt.“ Vor zwölf Tagen."]],
  ["„Haben Sie meinen Zimmernachbarn gesehen? Er war gestern noch da. Und heute auch. Aber anders.“", ["„Wie anders?“", "„Stiller.“ Er schaut dich lange an. Du gehst lieber nicht nachsehen."], ["„Er wurde verlegt.“", "„Wohin?“ – „Intensiv.“ – „Er liegt aber noch da.“ Ihr schweigt beide."], ["„Er schläft.“", "„Mit offenen Augen?“ Er macht es vor. Rote Augen. Sehr offen."]],
  ["„Die Wand hat mit mir geredet. Sie will auch nach Hause.“", ["„Was hat sie gesagt?“", "„Dass Sie schon wieder Überstunden machen.“ Die Wand hat recht."], ["„Wände reden nicht.“", "Die Wand räuspert sich. Ihr dreht euch beide langsam um."], ["„Grüßen Sie sie.“", "Er grüßt. Die Wand grüßt zurück. Du wirst das nicht dokumentieren."]],
  ["„Ich glaub, ich hab Fieber.“ Er hält dir die Stirn hin. Sie ist eiskalt.", ["„Sie sind eiskalt.“", "„Ja. Fieber nach innen.“ Er nickt fachkundig."], ["„Messen wir.“", "Das Thermometer zeigt 31,2. Dann zeigt es kurz gar nichts mehr. Vermutlich ein Defekt."], ["Decke holen", "Du deckst ihn zu. Im Stehen. Mitten auf dem Flur. Er schnarcht sofort."]],
  ["„Herr Doktor, sind Sie echt? Die letzten drei waren es nicht.“", ["„Ich bin echt.“", "„Das haben die anderen auch gesagt.“ Er pikst dich mit dem Finger. Er ist nicht überzeugt."], ["„Welche drei?“", "Er zeigt den Flur hinunter. Dort steht niemand. Noch."], ["„Nein.“", "„Wusste ich's doch.“ Er geht zufrieden weiter. Du bist ein bisschen beleidigt."]],
  ["„Darf ich rauchen?“ Er hat keine Zigarette. Er hat einen Holzspatel.", ["„Hier nicht.“", "„Wo dann?“ – „Nirgends.“ Er steckt den Spatel enttäuscht hinters Ohr."], ["„Sie haben Sauerstoff.“", "„Eben. Dann brennt es besser.“ Du nimmst ihm den Spatel weg."], ["„Seit wann rauchen Sie?“", "„Seit gerade eben. Ich wollte mal was Neues ausprobieren.“"]],
  ["„Ich hab Hunger. Aber nur auf Pudding. Vanille. Von 1987.“", ["„Es gibt nur Schokolade.“", "Er weint kurz. Eine Träne. Rot. Dann ist er wieder ruhig."], ["„Morgen gibt's Pudding.“", "„Das sagen Sie seit 1987.“ Du warst 1987 noch nicht hier. Glaubst du."], ["Einen Keks anbieten", "Er nimmt ihn. „Für später.“ Unter seinem Kissen liegen schon 40 Kekse."]],
  ["„Ich such meine Brille.“ Er trägt sie. Zwei Stück. Übereinander.", ["„Die haben Sie auf.“", "„Die sind für nah und fern. Ich such die für mittel.“"], ["„Welche Farbe?“", "„Unsichtbar.“ Ihr sucht beide. Ihr findet sie nicht. Logisch."], ["„Nehmen Sie meine.“", "Du hast keine. Er setzt trotzdem deine Hand auf. Er sieht jetzt alles. Sagt er."]]);
/* the emergency department: the ones asleep in the waiting hall, with their numbers */
FOUND_TALKS.QE = [
  ["„Bin ich jetzt dran?“ Er hält dir seinen Zettel hin. Nummer 312. Die Anzeige zeigt 000.", ["„Gleich.“", "„Das hat die Anzeige um 14 Uhr auch gesagt.“"], ["„Sie waren schon dran.“", "„Wann?“ – „Gestern.“ Er setzt sich wieder. Zufrieden. Irgendwie."], ["„Was haben Sie denn?“", "Er überlegt. „Hunger. Inzwischen.“"]],
  ["„Ich warte seit vierzehn Stunden. Ich weiß gar nicht mehr, warum ich gekommen bin.“", ["„Dann geht es Ihnen besser?“", "„Nein. Jetzt hab ich Rücken. Vom Stuhl.“"], ["„Steht auf Ihrem Zettel.“", "Auf dem Zettel steht: „Wartezeit: ja.“ Ihr nickt beide."], ["„Gehen Sie nach Hause.“", "„Dann verliere ich meinen Platz.“ Er bleibt. Natürlich."]],
  ["„Kann man hier irgendwo das Handy laden? Es ist bei zwei Prozent. Ich auch.“", ["„An der Anmeldung.“", "„Da sitzt keiner.“ Ihr schaut beide hin. Da sitzt jetzt doch jemand. Mit Haube."], ["„Sie sehen gut aus.“", "„Danke. Ich bin jetzt bei einem Prozent.“ Er sackt ein Stück zusammen."], ["„Ich auch.“", "Ihr teilt euch eine Steckdose. Es ist der schönste Moment der Nacht. Fast."]],
  ["„Ich bin nur zur Begleitung hier. Seit drei Tagen. Wen begleite ich nochmal?“", ["„Das weiß ich nicht.“", "„Ich auch nicht. Aber er war nett.“"], ["„Fragen Sie an der Anmeldung.“", "„Da war ich. Die haben mir eine Nummer gegeben.“ 313. Jetzt ist er auch Patient."], ["„Begleiten Sie mich.“", "Er läuft hinter dir her. Dicht. Sehr dicht. Du bereust es sofort."]],
  ["„Der Automat hat meine Münzen gegessen. Und meinen Arm.“ Er hat beide Arme.", ["„Sie haben doch beide.“", "„Jetzt ja. Er hat ihn wieder ausgespuckt.“"], ["„Ich ruf den Hausmeister.“", "„Der steckt auch drin.“ Ihr schaut zum Automaten. Er summt satt."], ["Einen Euro anbieten", "Er wirft ihn sofort in den Automaten. Es kommt nichts. Es kommt nie was."]],
  ["„Ich hab mir den Zeh gestoßen. Vor drei Wochen. Heute hatte ich Zeit.“", ["„Und jetzt?“", "„Jetzt tut er nicht mehr weh. Aber ich hab ja jetzt gewartet.“"], ["„Zeigen Sie mal.“", "Er zieht den Socken aus. Es riecht nach drei Wochen. Und nach Wartehalle."], ["„Röntgen?“", "Er strahlt. „Endlich mal einer, der zuhört.“ Er wartet jetzt aufs Röntgen. Bis Ostern."]],
  ["„Ist das hier die Notaufnahme? Ich will mich nur beschweren. Über die Wartezeit.“", ["„Ja.“", "„Gut. Dann warte ich mal.“ Er zieht eine Nummer. Zum Beschweren."], ["„Die Beschwerdestelle hat zu.“", "„Wann macht sie auf?“ – „Wenn Sie dran sind.“ Er hat verstanden."], ["„Ich auch.“", "Ihr beschwert euch gemeinsam. Bei der Wand. Die Wand nickt. Irgendwie."]],
  ["„Mein Arm ist eingeschlafen. Der Rest von mir auch. Nur der Mund nicht.“", ["„Das merkt man.“", "„Danke!“ Er hat es als Kompliment verstanden."], ["„Schütteln Sie ihn.“", "Er schüttelt. Den Arm. Dich. Den Wasserspender. Jetzt sind alle wach. Leider."], ["„Wecken Sie den Rest.“", "„Den will ich nicht wecken. Der Rest ist schlecht gelaunt.“"]],
  ["„Die Frau an der Anmeldung sagt, ich bin nicht dringend. Wie dringend muss man denn sein?“", ["„Dringender.“", "Er nickt. Er geht. Draußen läuft er gegen die Schiebetür. Absichtlich."], ["„Welche Frau?“", "„Die mit der Haube. Und der Kerze.“ Ihr seht beide zur Anmeldung. Sie lächelt."], ["„Sie sind sehr dringend.“", "Er strahlt. Endlich. Er setzt sich wieder in die Wartehalle. Dringend."]],
  ["„Ich hab gegoogelt, was ich habe. Jetzt hab ich alles.“", ["„Was zum Beispiel?“", "Er liest vor. Es dauert. Lepra, Pest, Schwangerschaft. Er ist 74."], ["„Handy weg.“", "Er gibt dir das Handy. Es ist seit Stunden aus. Er hat trotzdem weitergelesen."], ["„Klingt ernst.“", "Er ist so glücklich wie nie. Er ruft seine Tochter an. Um vier."]],
  ["„Wird das Warten hier eigentlich bezahlt?“", ["„Nein.“", "„Dann geh ich in die Gewerkschaft.“ Er zieht eine Nummer. Für die Gewerkschaft."], ["„Nur bei mir.“", "„Sie werden bezahlt?“ Er lacht. Laut. Lange. Es tut ein bisschen weh."], ["„In Punkten.“", "„Was für Punkte?“ – „Treuepunkte.“ Ab 1.000 gibt es einen Stuhl mit Lehne."]],
  ["„Ich bin der Begleiter vom Begleiter. Der Patient ist schon zu Hause.“", ["„Und warum sind Sie noch hier?“", "„Wir haben doch schon so lange gewartet.“ Ein starkes Argument."], ["„Wollen Sie nicht auch heim?“", "„Hab ich ein Zuhause?“ Er überlegt lange. Zu lange."], ["„Dann sind Sie jetzt dran.“", "Er strahlt. Ihm fehlt nichts. Er will trotzdem untersucht werden. Gründlich."]],
  ["„Nummer 666 ist aufgerufen worden. Ich hab die 666. Ich trau mich nicht.“", ["„Gehen Sie ruhig.“", "„Gehen SIE doch.“ Er drückt dir den Zettel in die Hand. Er ist warm. Sehr warm."], ["„Tauschen wir.“", "Du hast jetzt die 666. Die Anzeige springt um. Auf deine Nummer. Na toll."], ["„Das ist nur eine Zahl.“", "„Sagen Sie das der Zahl.“ Die Anzeige flackert. Ihr geht beide einen Schritt zurück."]],
  ["„Herr Doktor, schlafe ich?“ Seine Augen sind offen. Rot. Sehr offen.", ["„Ja.“", "„Gut. Dann muss ich nicht warten.“ Er wartet trotzdem. Im Schlaf. Er ist sehr geübt."], ["„Nein.“", "„Schade.“ Er schließt die Augen. Sie leuchten durch die Lider."], ["„Bin ich wach?“", "Er mustert dich lange. „Eher nicht.“ Das Ehrlichste, was dir heute jemand gesagt hat."]]];
FOUND_TALKS.Z.push(
  ["„Ich wollte nur wissen, ob ich wirklich krank bin. Oder nur müde. Oder beides.“", ["„Müde.“", "„Und dafür hab ich neun Stunden gewartet?“ Er ist empört. Und müde."], ["„Krank.“", "Er strahlt. Endlich bestätigt. Er geht. Morgen kommt er wieder. Mit Nachweis."], ["„Wie ich.“", "„Sie sehen schlimmer aus.“ Er hat recht. Er bietet dir seinen Stuhl an."]],
  ["„Meine Krankenkasse sagt, ich soll mal ein Röntgen machen. Einfach so. Zur Sicherheit.“", ["„Von was?“", "„Das wollte ich Sie fragen.“"], ["„Wir röntgen nicht einfach so.“", "„Dann eben kompliziert. Ich hab Zeit.“"], ["„Dann vom Kopf.“", "„Warum vom Kopf?“ – „Zur Sicherheit.“ Er nickt. Das leuchtet ihm ein."]],
  ["„Mein Pflaster ist ab. Können Sie ein neues draufmachen? Auf die Stelle, wo nichts ist?“", ["„Da ist doch nichts.“", "„Eben. Damit das so bleibt.“"], ["Pflaster draufkleben", "Er ist begeistert. Er will noch eins. Für die andere Stelle, wo auch nichts ist."], ["„Eins mit Motiv?“", "„Dinosaurier!“ Es gibt keine. Die Nacht wird nicht besser."]],
  ["„Mein Hausarzt hat gesagt, ich soll in die Notaufnahme. Weil er Feierabend hat.“", ["„Was fehlt Ihnen?“", "„Ein Hausarzt mit längeren Öffnungszeiten.“"], ["„Und jetzt?“", "„Jetzt hab ich auch Feierabend. Und warte.“ Er lehnt sich zurück."], ["„Ich hab keinen Feierabend.“", "„Das sieht man.“ Er klopft dir mitleidig auf die Schulter."]],
  ["„Ist das normal, dass hier alle rote Augen haben?“ Seine sind auch rot.", ["„Das ist die Beleuchtung.“", "„Welche Beleuchtung?“ Es ist dunkel. Da hat er recht."], ["„Ihre auch.“", "Er holt einen Taschenspiegel raus. Er schaut rein. Er schreit nicht. Er seufzt. „Na gut.“"], ["„Das ist die Müdigkeit.“", "„Ah.“ Er mustert dich. „Dann haben Sie die schlimmsten.“"]]);
FOUND_TALKS.N.push(
  ["„Da sind Sie ja. Zimmer 3 will ein Schlafmittel. Zimmer 4 will, dass Zimmer 3 keins kriegt.“", ["„Beide kriegen eins.“", "„Zimmer 5 fragt, ob es auch eins gibt.“ Eine Kettenreaktion."], ["„Was will Zimmer 4?“", "„Dass Zimmer 3 nicht mehr schnarcht.“ Der Kreis schließt sich."], ["„Ich war nie hier.“", "Sie schreibt es auf. „Arzt war nie hier. 03:12.“ Mit Unterschrift."]],
  ["„Haben Sie den Kaffee getrunken? Der war für die Übergabe. Von gestern.“", ["„Nein.“", "„Dann war es Hildegard.“ Sie bekreuzigt sich. Mit der Kanne."], ["„Ja. Sorry.“", "„Dann sind Sie jetzt drin.“ – „Wo drin?“ Sie antwortet nicht."], ["„Welcher Kaffee?“", "„Genau.“ Sie nickt langsam. „Welcher Kaffee.“"]],
  ["„Unterschreiben Sie das mal. Nur eine Formalität. Für Bett 9.“", ["Lesen", "„Hiermit bestätigt der Arzt, dass er bis 07:30 im Haus bleibt.“ Du legst den Stift langsam weg."], ["Blind unterschreiben", "Du hast gerade den Dienst am Samstag übernommen. Und Sonntag. Glückwunsch."], ["„Was hat Bett 9?“", "„Bett 9 ist leer.“ – „Seit wann?“ – „Seit Sie da sind.“"]],
  ["„Bett 12 fragt nach Ihnen. Mit Namen. Den hat ihm niemand gesagt.“", ["„Was will er?“", "„Er sagt, Sie wissen es.“ Du weißt es nicht. Hoffst du."], ["„Ich geh gleich hin.“", "„Lieber nicht.“ Sie hält dich am Ärmel fest. Kurz. Fest."], ["„Wir haben kein Bett 12.“", "„Eben.“ Sie schaut auf die Uhr. „Er klingelt trotzdem.“"]],
  ["„22 Jahre Nachtdienst. Ich hab alles gesehen. Fast alles. Das da drüben noch nicht.“", ["„Was da drüben?“", "Sie zeigt in den Flur. Ihr schaut beide hin. Es schaut zurück."], ["„Ich auch nicht.“", "„Dann sind wir schon zwei.“ Sie gibt dir einen Keks. Für die Nerven."], ["„Wollen wir tauschen?“", "„Mit Ihnen? Nein danke. Ich hab nur zwölf Stunden.“"]]);
/* Schwester Hildegard has her own stories (she used to borrow the patients') */
FOUND_TALKS.J = [
  ["Eine Kerze. Eine Haube. Ein Klemmbrett. „Sie haben die Kurven nicht abgezeichnet. Seit 1978 nicht.“", ["„Ich bin erst seit drei Jahren hier.“", "„Das sagen alle.“ Sie blättert um. Dein Name steht schon auf der nächsten Seite."], ["„Ich zeichne jetzt ab.“", "Sie reicht dir einen Füller. Er schreibt rot. Er schreibt von allein."], ["„Wer sind Sie?“", "„Die Nachtwache.“ Sie lächelt. „Immer noch.“"]],
  ["„Sie laufen auf meinem Flur.“ Die Stimme kommt nicht aus ihrem Mund.", ["„Entschuldigung.“", "„Schon gut. Sie bleiben ja jetzt.“ Das war keine Frage."], ["„Der Flur gehört allen.“", "Sie lacht. Es klingt wie eine Tür, die seit 1978 nicht geölt wurde."], ["Wegsehen", "Ein Fehler. Als du wieder hinsiehst, steht sie näher."]],
  ["„Der Arzt von 1983 war auch so nett. Er ist noch hier. Im Keller. Er zeichnet ab.“", ["„Dr. Ewig?“", "„Sie kennen ihn!“ Sie freut sich. Das ist schlimmer als jede Drohung."], ["„Ich muss los.“", "„Alle müssen los.“ Sie notiert die Uhrzeit. Auf deinem Unterarm. Mit Kerzenwachs."], ["„Wie geht es ihm?“", "„40 Jahre Überstunden.“ Sie streicht über deinen Kittel. „Sie schaffen mehr.“"]],
  ["„Haben Sie Bett 7 gesehen? Bett 7 hat Sie gesehen.“", ["„Wir haben kein Bett 7.“", "„Jetzt schon.“ Irgendwo rollt ein Bett. Es quietscht deinen Namen."], ["„Ich seh nach.“", "„Nein.“ Ihre Hand ist kalt. „Das macht Bett 7 selbst.“"], ["„Bett 7 soll schlafen.“", "Sie bläst die Kerze aus. Eine Sekunde ist alles dunkel. Dann wieder nicht."]],
  ["„Übergabe ist um 07:30. Ich hab seit 1978 keine Übergabe gehabt.“", ["„Sie dürfen gehen.“", "Sie bleibt stehen. Lange. „Wohin?“ Darauf hast du keine Antwort."], ["„Ich übergebe an Sie.“", "Eine Träne aus Wachs läuft ihr über die Wange. „Endlich.“"], ["„Übergaben sind überbewertet.“", "„Sagen Sie das dem Frühdienst.“ Der Frühdienst kommt nie. Behauptet sie."]],
  ["„Psst. Die Patienten schlafen.“ Hinter ihr stehen sieben. Alle wach. Alle mit roten Augen.", ["„Die sind wach.“", "„Nicht, wenn ich es sage.“ Sie hebt die Kerze. Alle schließen gleichzeitig die Augen."], ["Flüstern", "„Gute Nacht“, flüsterst du. Sieben Stimmen flüstern es zurück. Und eine achte."], ["Rückwärts gehen", "Gute Idee. Du stößt gegen etwas. Ein Wäschewagen. Glaubst du."]]];
FOUND_TALKS.F.push(
  ["„Wir wollten nur Bescheid sagen: Oma ist jetzt auch da. Ihr fehlt nichts. Sie wollte nur mal gucken.“", ["„Wo ist Oma?“", "Alle zeigen in verschiedene Richtungen. Oma ist überall. Das beunruhigt nur dich."], ["„Die Besuchszeit ist vorbei.“", "„Wir sind ja keine Besucher. Wir sind Angehörige.“ Ein feiner Unterschied. Sagen sie."], ["„Schön, dass Sie da sind.“", "Sie bleiben bis zum Frühdienst. Sie haben Brote dabei. Für alle. Außer dich."]],
  ["„Dirk filmt das nur für die Familie. Und für YouTube. Gucken Sie mal kompetent.“", ["Kompetent gucken", "Dirk zoomt auf deine Augenringe. „Das wird viral.“"], ["„Bitte nicht filmen.“", "„Ist nur für die Familie.“ Die Familie hat 41.000 Abonnenten."], ["In die Kamera winken", "Dirk winkt zurück. Seine Augen leuchten rot. Nur im Display. Hoffentlich."]]);
FOUND_TALKS.C.push(
  ["„Sie hier? Um diese Zeit? Das wird Ihnen hoch angerechnet. Von niemandem.“", ["„Danke?“", "„Das war kein Lob. Das war eine Bestandsaufnahme.“"], ["„Ich hab Dienst.“", "„Eben. Deshalb wundert es mich, dass Sie hier stehen und nicht arbeiten.“"], ["„Und Sie?“", "„Ich bin nur kurz da. Seit gestern früh.“ Er lächelt. Er sieht nicht gut aus."]],
  ["„Ich habe die Wartezeiten gesehen. Ich habe eine Idee: Wir nennen sie ab sofort ‚Verweildauer‘.“", ["„Genial.“", "„Ich weiß.“ Er schreibt es auf. Auf deinen Kittel. Mit Edding."], ["„Ändert das was?“", "„Für die Statistik alles.“ Für die Wartenden nichts. Sie verweilen."], ["„Und die Patienten?“", "„Die verweilen dann. Gern.“ Er geht zufrieden. Er hat heute viel geschafft."]]);
FOUND_TALKS.g.push(
  ["„Ich hab deinen Spind aufgemacht. Da war ein Butterbrot drin. Ich hab es aufbewahrt. Für 2045.“", ["„Danke.“", "„Gern. Ich bewahre alles auf. Dich auch, wenn du willst.“"], ["„Das war mein Abendessen.“", "„Abendessen.“ Er sagt das Wort, als hätte er es sehr lange nicht gehört."], ["„Behalt es.“", "Er weint ein bisschen. Vor Rührung. Oder wegen der Zwiebeln."]],
  ["„Weißt du, wie spät es ist? Meine Uhr steht seit 2009 auf 16:59.“", ["„Gleich Feierabend.“", "Er lacht. Es hallt. Es hört nicht auf zu hallen."], ["„Kurz nach drei.“", "„Morgens? Oder 2009?“ Du schaust auf deine Uhr. Sie zeigt 16:59."], ["„Zeit ist relativ.“", "„Nicht im Dienstplan.“ Er tippt auf ein Blatt. Dein Name. In jeder Zeile."]],
  ["„Ich war mal wie du. Jung. Motiviert. Mit Kaffee.“", ["„Und dann?“", "„Dann kam noch ein Dienst.“ Er seufzt. Die Wand seufzt mit."], ["„Was ist passiert?“", "„Ich hab ‚Ja‘ gesagt. Einmal zu oft.“ Merk dir das."], ["„Mein Kaffee ist alle.“", "„Dann geht es schon los.“ Er legt dir eine Hand auf die Schulter. Durch dich durch."]]);
const FOUND_MSG = [["Gefunden. Versteck dich. Sie vergessen schnell. Du nicht.", "Gefunden. Atme. Dann lauf.", "Eins von drei. Sie lassen dich gehen. Diesmal.", "Gefunden. Jetzt kennen sie dein Gesicht. Weg hier."],
  ["Noch einmal gefunden, und die Nacht ist vorbei.", "Zwei von drei. Beim nächsten Mal bleibst du. Für immer.", "Noch einer. Dann gehörst du zu ihnen."]];
function foundTalk(e) {
  const t = TYPES[e.type], key = e.type === "Q" && nightER() ? "QE" : FOUND_TALKS[e.type] ? e.type : e.type === "O" ? "C" : "Q", [text, ...ans] = bagPick("talk-" + key, FOUND_TALKS[key]);
  openDialog({ sp: e.person.sp, av: t.av, color: t.color, name: e.name, role: (t.role || t.label) + " · hat dich gefunden", text,
    options: ans.map(([label, reply]) => opt(label, () => say(reply))), onClose: () => { player.inv = 4; } });
}
/* night shift: whoever finds you counts. Three times and the night is over. */
/* while you treat an emergency (from the alarm to the last compression, while you tend to a patient, and a few seconds after) nobody hunts you */
const nightTruce = () => !!run && run.mode === "night" && ((run.rea && !run.rea.done) || !!(player.channel && player.channel.task) || (run.truceT || 0) > 0);
function nightDeath() { if (mode === "dying" || mode === "over") return; clearRea(); run.died = true; mode = "dying"; clearInputs(); sfx.stinger(); setMsg("Zu spät. Der Monitor zeigt eine Linie. Sie ist gerade.", 3, true); setTimeout(() => showGameOver(), 1600); }
/* found: for a moment the skulls stand big in the top-left corner (2 von 3), the newest one last */
function foundFlash(n) {
  document.querySelectorAll(".found-flash").forEach(x => x.remove());
  const el = document.createElement("div"); el.className = "found-flash"; let h = "";
  for (let i = 0; i < 3; i++) h += i < n ? `<span class="dead${i === n - 1 ? " new" : ""}">☠&#xFE0E;</span>` : '<span class="alive">♥&#xFE0E;</span>';
  el.innerHTML = `<div class="ff-row">${h}</div><b>${n} von 3 gefunden</b>`;
  document.body.appendChild(el); const life = n >= 3 ? 1450 : 3800;
  setTimeout(() => el.classList.add("out"), life - 500); setTimeout(() => el.remove(), life);
}
function nightCaught(e) {
  if (nightTruce()) return;
  run.found = (run.found || 0) + 1; const n = run.found, t = TYPES[e.type];
  flash("zap"); sfx.stinger(); sfx.hit(); noise(0, .45, 1400, .7, .22); tone(70, 0, .6, "sawtooth", .08, 40);
  if (navigator.vibrate) try { navigator.vibrate([90, 40, 180]); } catch (_) {}
  const sc = document.createElement("div"); sc.className = "jumpscare"; const url = portraitFor(e.person.sp);
  sc.innerHTML = `${url ? `<img src="${url}" alt="">` : `<span class="js-emo">${t.av}</span>`}<b>GEFUNDEN ${n}/3</b><small>${esc(e.name)}: „${esc(e.type === "Q" && nightER() && t.barksER ? bagPick("bark-QE", t.barksER) : bagPick("bark-" + e.type, t.barks))}“</small>`;
  document.body.appendChild(sc); setTimeout(() => sc.remove(), 1500);
  foundFlash(n);
  player.inv = 4; e.stun = 6; e.aw = 0; e.state = "idle"; e.hunter = false;
  { const [x, y] = farthestTile(); e.x = x + .5; e.y = y + .5; e.tx = x; e.ty = y; } // they shuffle off somewhere else
  if (n >= 3) { mode = "dying"; clearInputs(); setTimeout(() => showGameOver(), 1500); }
  else setTimeout(() => { if (run && run.mode === "night" && mode === "play") foundTalk(e); }, 1550); // and now they tell you why they were looking for you
  if (n < 3) setMsg(pick(FOUND_MSG[n - 1]), 4, true);
  updateHud();
}
function nightHorror() {
  const opts = ["phone", "steps", "steps", "whisper"]; if (nightER()) opts.push("er", "er"); const far = level.doors.filter(d => d.open && Math.hypot(d.x - player.x, d.y - player.y) > 3 && !level.enemies.some(e => Math.floor(e.x) === d.x && Math.floor(e.y) === d.y));
  if (far.length) opts.push("slam", "slam");
  const k = pick(opts);
  if (k === "er") { const v = pick([
      ["door", "Die Schiebetür geht auf. Kalte Luft. Niemand kommt herein. Sie geht nicht wieder zu."],
      ["step", "Ein Rollstuhl rollt allein durch den Flur. Er bremst vor dir. Er wartet."], ["ring", "Das rote Telefon im Schockraum klingelt. Es ist seit 2016 nicht angeschlossen."],
      ["whisper", "Alle Wartenden drehen gleichzeitig den Kopf. Zu dir."], ["whisper", "Die Wartenummer-Anzeige springt auf 000. Niemand steht auf. Noch nicht."]]);
    if (v[0] === "door") { noise(0, 1.2, 500, .8, .05); tone(180, 0, 1.1, "sine", .02, 140); } else if (v[0] === "step") { for (let i = 0; i < 5; i++) setTimeout(() => noise(0, .08, 900, 3, .03), i * 300); } else if (v[0] === "ring") sfx.ring(); else sfx.whisper();
    setMsg(v[1], 4.5, true); }
  else if (k === "phone") { sfx.ring(); setMsg("Irgendwo klingelt ein Telefon. In einem leeren Zimmer.", 3.5, true); }
  else if (k === "steps") { for (let i = 0; i < 4; i++) setTimeout(() => sfx.step(), i * 420); setMsg("Schritte. Hinter dir. Du drehst dich um. Nichts.", 3.5, true); }
  else if (k === "whisper") { sfx.whisper(); blackout = Math.max(blackout, 1.2); setMsg("… hat da jemand deinen Namen geflüstert?", 3.5, true); }
  else { const d = pick(far); setDoor(d, false, true); sfx.slam(); setMsg("Eine Tür knallt zu. Niemand ist da.", 3.5, true); }
}
/* who is standing in which duty room right now (an open door lets them in, a shut one keeps them there) */
function safeRoomTick() {
  const sr = safeRooms(); if (!sr) return;
  for (const r of sr.rooms) r.occ = 0;
  for (const e of level.enemies) if (!e.gone) { const r = safeRoomOf(Math.floor(e.x), Math.floor(e.y)); if (r) r.occ++; }
}
/* nobody hides in the safe room all night: first a knock, then a key in the lock, then you are found */
function updateCamping(dt) {
  if (run.minutes >= NIGHT_END || nightTruce()) return;
  const k = settings.diff === "easy" ? 1.4 : 1;
  if (playerSafe()) run.campT = (run.campT || 0) + dt; else { if (run.campT > 0) run.campT = Math.max(0, run.campT - dt * 2); if (run.campT < 10) run.campW = 0; } // below zero = rest you earned with finished jobs
  const t = run.campT / k, w = run.campW || 0;
  if (t > 35 && w < 1) { run.campW = 1; for (let i = 0; i < 3; i++) setTimeout(() => sfx.knock(), i * 260); setMsg("Es klopft. Dreimal. „Herr Doktor? Sind Sie da drin?“ Du atmest nicht.", 4.5, true); }
  else if (t > 52 && w < 2) { run.campW = 2; noise(0, .25, 3200, 3, .06); noise(.35, .2, 2600, 3, .06); tone(900, .6, .05, "square", .03); setMsg("Ein Schlüssel im Schloss. Sie hat einen Generalschlüssel. Raus hier!", 4.5, true); sfx.stinger(); }
  else if (t > 66 && w < 3) { run.campT = 22 * k; run.campW = 0; if (typeof sfx.door === "function") sfx.door();
    const e = spawnFar("N"); if (e) { e.name = "Nachtschwester"; nightCaught(e); setTimeout(() => setMsg(nightSafe() + ": gefunden. Hier schläft niemand eine ganze Nacht. Schon gar kein Arzt.", 4.5, true), 1600); } }
}
function updateNight(dt) {
  typeof creepTick === "function" && creepTick(dt); // things that move when you are not looking
  if (run.truceT > 0) run.truceT -= dt;
  safeRoomTick(); flatlineTick(dt);
  updateCamping(dt);
  if (level.watchers && level.watchers.length) for (const w of level.watchers) { // their heads, and the rest, turn after you. Slowly.
    const g = w.p.group, want = Math.atan2(player.x - w.x, player.y - w.y); let d = want - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * .9); }
  if (nightER() && (run.ctT = (run.ctT ?? 50) - dt) <= 0) { run.ctT = 70 + Math.random() * 50; // the CT starts on its own
    tone(55, 0, 3.2, "sawtooth", .03, 110); tone(110, .4, 2.8, "sine", .03, 220); noise(.2, 3, 700, 1.5, .02); blackout = Math.max(blackout, .5);
    setMsg(pick(["Das Notfall-CT fährt an. Niemand hat etwas angemeldet. Zum ersten Mal seit 2019 tut es etwas ohne Formular.", "Im CT brennt Licht. Die Liege fährt rein. Und wieder raus. Leer. Diesmal.", "Das CT summt. Auf dem Monitor: ein Befund. Für dich. „Klinisch korrelieren.“"]), 5, true);
    if (level.numBoard) { const n = pick(["000", "312", "666", "999", "0,5", "∞"]); level.numBoard.material.map = textTex(["NUMMER", n], "#0a0a0a", "#3dff8a", 256, 160, 64); level.numBoard.material.needsUpdate = true; } }
  const h = Math.floor((run.minutes - NIGHT_START) / 60);
  // 07:30: the morning shift arrives. You win once you make it to the handover in the doctors' room.
  if (run.minutes >= NIGHT_END) { if (onSafeTile()) { nightWin(); return; } if ((run.handT = (run.handT || 0) - dt) <= 0) { run.handT = 5; setMsg(`07:30! Die Ablösung ist da. Ab ${nightSafeTo()} zur Übergabe!`, 4, true); sfx.beep(); } }
  if (h !== run.hour && h < NIGHT_HOURS.length) { run.hour = h; nightHour(h); }
  if (run.reaCool > 0) run.reaCool -= dt;
  if (run.task) { if (run.minutes > run.task.deadline && !(player.channel && player.channel.task)) failTask(); } // whoever is already at the bedside gets to finish
  else if (!(run.rea && !run.rea.done)) { if (run.reaSureH != null && reaDue() && !(run.reaCool > 0)) run.taskT = Math.min(run.taskT, 6); /* the night's resuscitation is due: soon */ run.taskT -= dt * 1.25; if (run.taskT <= 0) newTask(); } // nothing new while you resuscitate
  run.horrorT -= dt; if (run.horrorT <= 0) { run.horrorT = 34 + Math.random() * 30; nightHorror(); }
  if ((run.paT = (run.paT ?? 45 + Math.random() * 15) - dt) <= 0 && paReady() && toastT <= 0) { run.paT = 70 + Math.random() * 35; nightPA(); } // the loudspeaker: four or five times a night, and it always means something
  if (run.paHuntT > 0) run.paHuntT -= dt; if (run.paFreezeT > 0) run.paFreezeT -= dt;
  // your own heartbeat: faster the closer something is that has noticed you; sleepwalkers groan nearby
  // (the heartbeat lives in music.js now, for all modes)
  if (Math.random() < dt * .1) { const z = level.enemies.find(e => e.type === "Q" && !e.gone && Math.hypot(e.x - player.x, e.y - player.y) < 7); if (z) { tone(90 + Math.random() * 30, 0, .9, "sawtooth", .018, 60); noise(0, .8, 300, 2, .03); } }
  if (run.zT != null) { run.zT -= dt; if (run.zT <= 0) { run.zT = 28; if (level.enemies.filter(e => e.type === "Z" && !e.done).length < 4) spawnFar("Z"); } }
}
/* Schwester Hildegard only moves while you are not looking at her.
   Normally she just does her round through the ward. She comes for YOU only when she has noticed you
   (close by, or your lamp in her face), when you declined the pager twice in a row, or when she hears a decline.
   What helps: look at her, a safe room, hiding, the clipboard, a coffee (she smells it and forgets you), Noro (she keeps away), a lure. */
function hildeHunt(secs, why, hard) {
  const e = level && level.hilde; if (!e || e.gone) return false;
  const was = e.hunt > 0; e.hunt = Math.max(e.hunt || 0, secs); if (hard) e.hard = true; // hard: you let someone down. Then the duty room is no hiding place.
  if (!was) { emote(e, "🕯️"); if (e.label) { e.label.material.map = labelTex("HILDEGARD · SUCHT DICH", "#c0322a", "#fff"); e.label.material.needsUpdate = true; } if (why) setMsg(why, 4, true); }
  return true;
}
function hildeCalm(e, why) {
  if (!(e.hunt > 0)) return; e.hunt = 0; e.hard = false; emote(e, "…");
  if (e.label) { e.label.material.map = labelFor(TYPES.J); e.label.material.needsUpdate = true; }
  if (why) setMsg(why, 3.5);
}
function updateHildegard(e, t, dt) {
  if (e.stun > 0) { e.stun -= dt; e.moving = false; return; }
  const dx = player.x - e.x, dy = player.y - e.y, d = Math.hypot(dx, dy) || .001;
  const fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw), dot = (-dx * fx - dy * fy) / d;
  const half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + .1;
  const seeLine = d < 16 && los(player.x, player.y, e.x, e.y);
  const seen = dot > Math.cos(half) && seeLine && blackout <= 0 && mode === "play";
  e.frozen = seen; e.aw = e.hunt > 0 ? 1 : .3; e.state = e.hunt > 0 ? "spot" : "idle";
  if (seen) { e.moving = false; if (!e.wasSeen) { e.wasSeen = true; if (d < 6) sfx.stinger(); } }
  else e.wasSeen = false;
  // she notices you: right next to her, or your lamp in her face from further off. Hidden, invisible or safe: never.
  const safeNow = playerSafe() && !e.hard, unseeable = safeNow || player.hidden || player.busy > 0 || nightTruce();
  if (!(e.hunt > 0) && !unseeable && seeLine && d < (lampVisible() ? 8 : 3.5)) hildeHunt(24, "Die Kerze dreht sich zu dir. Hildegard hat dich bemerkt. Schau sie an, dann bleibt sie stehen.");
  else if (!(e.hunt > 0) && !unseeable && player.sprint && player.moveMag > 1 && d < 7) hildeHunt(18, "Schritte auf dem Flur. Laute. Deine. Hildegard hat sie gehört.");
  // what makes her forget
  if (e.hunt > 0) {
    if (player.noroT > 0) { hildeCalm(e, "Hildegard riecht Noro. Sie bekreuzigt sich und geht. Rückwärts."); e.stun = 4; }
    else if (player.coffee > 0 && !e.coffeeSeen) { e.coffeeSeen = true; hildeCalm(e, "Hildegard riecht deinen Kaffee. Sie bleibt stehen. „Damals gab es noch Filterkaffee…“ Sie hat vergessen, wen sie gesucht hat."); e.stun = 6; }
    else e.hunt -= dt * (unseeable ? 4 : 1);
    if (e.hunt <= 0) hildeCalm(e, "Die Haube verschwindet um eine Ecke. Hildegard macht wieder ihre Runde.");
  }
  if (player.coffee <= 0) e.coffeeSeen = false;
  if (seen) return;
  if (safeNow && e.hunt > 0) { e.moving = false; return; } // she waits at the door. Unless you let someone down: then she has a key.
  const sp = (e.hunt > 0 ? 1.45 : .85) * (level.hildeFast ? 1.15 : 1) * (settings.diff === "easy" ? .8 : 1);
  let gx, gy;
  if (lure && lure.t > 0) { gx = lure.x; gy = lure.y; } // the cake in the cafeteria: even Hildegard
  else if (e.hunt > 0 && !player.hidden) { gx = Math.floor(player.x); gy = Math.floor(player.y); }
  else { // her round: a far corner, then the next
    if (!e.round || (Math.floor(e.x) === e.round[0] && Math.floor(e.y) === e.round[1]) || (e.roundT = (e.roundT || 0) - dt) <= 0) { e.round = [Math.floor(e.x), Math.floor(e.y)]; const towards = Math.random() < .55; // her round often leads past where you are
      for (let k = 0; k < 60; k++) { const x = (Math.random() * GW) | 0, y = (Math.random() * grid.length) | 0; if (enemyPass(x, y) && grid[y][x] !== "_" && Math.hypot(x - e.x, y - e.y) > 6 && (!towards || Math.hypot(x - player.x, y - player.y) < 7)) { e.round = [x, y]; break; } } e.roundT = 25; }
    if (!(e.hunt > 0) && d < 7 && !e.nearSaid && Math.random() < dt * .3) { e.nearSaid = true; setMsg(pick(["Ganz in der Nähe: „Kurven… abzeichnen…“", "Eine Kerze flackert um die Ecke. Hildegard ist auf ihrer Runde.", "Schlurfende Schritte. Nicht deine."]), 3, true); }
    if (d > 10) e.nearSaid = false;
    [gx, gy] = e.round;
  }
  walkTo(e, gx, gy, sp, dt, e.hard && e.hunt > 0 ? keyPass : undefined);
  if (e.hunt > 0 && d < 8 && Math.random() < dt * 1.2) tone(160 + Math.random() * 40, 0, .06, "sine", .03);
  if (d < .45 && player.inv <= 0 && !nightTruce() && !player.hidden && !safeNow) { hildegardCatch(e); hildeCalm(e); e.stun = 5; }
}

// ---------- active protection: what is working right now ----------
const EFFECT_FX = { invis: "UNSICHTBAR", noro: "ABSTAND", phone: "TELEFONAT", hidden: "VERSTECKT", coffee: "" };
function updateBuffs() {
  const B = []; // [icon, label, seconds left (or null), share left (or null), screen effect]
  if (player.busy > 0) B.push(["📋", "Unsichtbar", player.busy, player.busy / 12, "invis"]);
  if (player.hidden) B.push(["🙈", "Versteckt", null, null, "hidden"]);
  if (nightTruce()) B.push(["🚨", "Notfall: Alle lassen dich in Ruhe", run.truceT > 0 && !(run.rea && !run.rea.done) ? run.truceT : null, null, null]);
  if (player.noroT > 0) B.push(["😷", "Alle halten Abstand", player.noroT, player.noroT / 15, "noro"]);
  if (player.phoneT > 0) B.push(["📱", "Telefonat: Personal dreht ab", player.phoneT, player.phoneT / 10, "phone"]);
  if (player.civil) B.push(["🥼", "Ohne Kittel: Personal erkennt dich nicht", null, null, null]);
  if (player.coffee > 0) B.push(["☕", "Koffein: keine Ermüdung", player.coffee, player.coffee / 20, "coffee"]);
  if (player.airplane > 0) B.push(["✈️", "Keine Anrufe", player.airplane, player.airplane / 60, null]);
  if (lure && lure.t > 0) B.push(["📢", "Alle sind abgelenkt", lure.t, Math.min(1, lure.t / 12), null]);
  if (run.mode === "night" && run.paHuntT > 0) B.push(["📢", "Sie kommen zu der Stelle, wo du warst", run.paHuntT, run.paHuntT / 18, null]);
  if (run.mode === "night" && run.paFreezeT > 0) B.push(["😴", "Alle Patienten stehen still", run.paFreezeT, run.paFreezeT / 12, null]);
  if (nerdLure && nerdLure.t > 0) B.push(["📕", "Nerds lesen", nerdLure.t, Math.min(1, nerdLure.t / 16), null]);
  if (level.fireT > 0) B.push(["🔥", "Feueralarm: Flure leer", level.fireT, level.fireT / 20, null]);
  if (player.inv > 0 && mode === "play" && player.inv < 5) B.push(["😌", "Atempause", player.inv, player.inv / 5, null]);
  $("buffs").innerHTML = B.map(([i, t, sec, k]) => `<div class="buff${sec != null && sec < 3 ? " ending" : ""}"><i>${i}</i><span>${esc(t)}${sec != null ? ` <b>${Math.ceil(sec)} s</b>` : ""}${k != null ? `<s style="width:${Math.round(Math.max(0, Math.min(1, k)) * 100)}%"></s>` : ""}</span></div>`).join("");
  const fx = mode === "play" ? (B.find(b => b[4] && b[4] !== "coffee") || B.find(b => b[4])) : null, el = $("effectFx");
  el.className = fx ? "on " + fx[4] : ""; el.dataset.label = fx ? EFFECT_FX[fx[4]] + (fx[2] != null && EFFECT_FX[fx[4]] ? " · " + Math.ceil(fx[2]) + " s" : "") : "";
  $("shieldFx").style.opacity = 0;
}
