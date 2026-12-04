/* Hospital Escape 3D · story intro, briefing, level flow, endings, settings, rendering and boot. */
const OVERLAYS = ["ovTitle", "ovSelect", "ovBrief", "ovIntro", "ovPause", "ovEnd", "ovMC", "ovBoard", "ovGuide", "ovFeedback", "ovInstall", "ovAccount", "ovWelcome", "ovLegal", "ovAbout"];
function show(id) { for (const o of OVERLAYS) $(o).hidden = o !== id; }
function hidePopups() { for (const id of ["toast", "lab", "hideVeil", "prompt", "dlg", "cpr", "tired", "wp", "story", "hint"]) $(id).hidden = true; toastT = labT = 0; }

// ---------- story in the doctors' room ----------
let story = null, ceilT = 0, titleT = 0, fxOff = false;
let lastMode = "mission", lastRoute = "stay", lastPlace = "ward";
function startStory(m, route, place) {
  m = m === "night" ? "night" : "mission"; lastMode = m; if (m === "night") typeof track === "function" && track("night_start", { place }); if (route) lastRoute = route; if (place) lastPlace = place;
  initAudio(); hidePopups(); show(null); clearInputs();
  newRun(m, lastRoute, lastPlace); loadFloor(run.idx); $("hudClock").textContent = fmtTime(m === "night" ? NIGHT_START - 2 : -20);
  mode = "story"; story = { i: -1, shown: 0, full: "", t: 0, yaw0: player.yaw, lines: m === "night" ? (nightER() ? STORY_NIGHT_ER : STORY_NIGHT) : STORY_OPEN.concat(mission().story) };
  $("story").hidden = false; document.body.classList.add("cine");
  // the intro plays every time; whoever knows it taps „Überspringen“
  storyNext();
  setTimeout(() => $("btnStoryNext").focus({ preventScroll: true }), 50);
}
function storyNext() {
  if (!story) return;
  if (story.shown < story.full.length) { story.shown = story.full.length; $("storyText").textContent = story.full; return; }
  story.i++;
  if (story.i >= story.lines.length) { endStory(); return; }
  const [time, text, shot, ui] = story.lines[story.i];
  story.full = text; story.shown = 0; story.t = 0; story.shot = shot != null ? shot : story.i; story.clock = lineMinutes(time); story.cam = null;
  $("storyTime").textContent = time; $("storyText").textContent = "";
  $("btnStoryNext").textContent = story.i === story.lines.length - 1 ? (run.mode === "night" ? "Dienst beginnen" : "Zur Mission") : "Weiter";
  storyPhone(run.mode === "night" ? null : ui);
  // the clock shot: say plainly what the clock means, a countdown to the pick-up
  const sc = $("storyCount"), lastShot = run.mode === "mission" && story.i === story.lines.length - 1;
  sc.hidden = !lastShot;
  if (lastShot) { const R = mission(), dl = routeDeadline(run.route), h = Math.floor(dl / 60), m = dl % 60;
    sc.innerHTML = `<small>Ab jetzt läuft die Uhr</small><b>17:00<i>→</i>${fmtTime(dl)}</b><span>Noch ${h} Stunde${h === 1 ? "" : "n"}${m ? ` ${m} Min` : ""}, dann ${run.route === "stay" ? "musst du an deinem Auto sein" : ("fährt " + R.ride + " ab. Mit oder ohne dich")}.</span>`; }
  if (run.mode === "night") { if (story.i === 2) { sfx.stinger(); setTimeout(() => sfx.beep(), 500); } return; }
  if (story.i === 1) { sfx.knock(); setTimeout(() => sfx.beep(), 400); }
  if (ui) { sfx.ring(); }
  if (story.i === story.lines.length - 1) { sfx.tick(); setTimeout(() => sfx.ding(), 500); }
}
/* after the intro: once more, big and clear, the advice to turn the phone. Gone when you turn it or tap on. */
function landNudge(next) {
  const portrait = innerWidth < innerHeight && !document.body.classList.contains("land");
  if (!portrait || !matchMedia("(pointer: coarse)").matches) { next(); return; }
  const prev = mode; mode = "landhint"; clearInputs(); window.__landHint = true;
  const d = document.createElement("div"); d.id = "landNudge";
  d.innerHTML = `<div class="ln-card"><div class="ln-phone">📱</div><b>Dreh dein Handy quer</b><p>Im Querformat siehst du viel mehr vom Flur, die Steuerung liegt besser in der Hand, und niemand schleicht sich so leicht von der Seite an.</p><button type="button">Weiter im Hochformat</button></div>`;
  document.body.appendChild(d);
  let done = false;
  const finish = () => { if (done) return; done = true; clearInterval(iv); d.classList.add("out"); setTimeout(() => d.remove(), 350); if (mode === "landhint") mode = prev; next(); };
  const iv = setInterval(() => { if (innerWidth > innerHeight) { clearInterval(iv); setTimeout(finish, 450); } }, 250); // turned: on we go, no tap needed
  d.querySelector("button").addEventListener("click", finish);
}
function endStory() {
  if (!story) return;
  story = null; $("story").hidden = true; storyPhone(null); $("storyCount").hidden = true; document.body.classList.remove("cine");
  player.yaw = level.startYaw; player.pitch = 0;
  // missions: the trailer and the fly-in come first; the nudge waits for the real start (startPlaying)
  if (run.mode !== "night") { if (run.quick) beginMission(); else showBrief(false); return; } // played before: the fly-in says it all
  landNudge(() => {
    mode = "play"; blackout = 0; updateHud(); hudIntro(); let seenN = false; try { seenN = !!localStorage.getItem("hospital-escape-tour-night"); } catch (e) {} if (!seenN) { setTimeout(() => { if (mode === "play") startTour(TOUR_NIGHT); }, 700); return; } const h = $("hint"); h.textContent = `Regel 1: nicht gefunden werden · Regel 2: niemand stirbt (🚨 sofort hin) · ${nightSafe()} ist sicher`; h.hidden = false; setTimeout(() => { h.hidden = true; }, 9000);
  });
}
$("btnStoryNext").addEventListener("click", () => { if (mode === "outro") { if (outro && outro.shown < outro.full.length) { outro.shown = outro.full.length; $("storyText").textContent = outro.full; } else endOutro(); } else storyNext(); });
$("btnSkip").addEventListener("click", endStory);
function updateStory(dt) {
  story.t += dt;
  if (story.shown < story.full.length) { story.shown = Math.min(story.full.length, story.shown + dt * 46); $("storyText").textContent = story.full.slice(0, Math.floor(story.shown)); if (Math.random() < .25) sfx.tick(); }
  // film shots in the doctors' room: each line has its own camera, eased in, with a slow push
  const shots = run.mode === "night" ? nightShots() : STORY_SHOTS, sh = shots[Math.min(story.shot, shots.length - 1)];
  if (sh) {
    const push = Math.min(1, story.t / 7) * .25, [cx, cy, ch] = sh.cam, [lx, ly, lz] = sh.look;
    const tp = new THREE.Vector3(cx * S, ch, cy * S), tl = new THREE.Vector3(lx * S, ly, lz * S);
    tp.lerp(tl, push * (sh.push || 1) * .3);
    if (sh.shake) { const a = Math.max(0, Math.sin(story.t * 3)) * .02; tp.x += (Math.random() - .5) * a; tp.y += (Math.random() - .5) * a; }
    if (!story.cam) story.cam = { p: tp.clone(), l: tl.clone(), fov: sh.fov || 60 };
    const e = Math.min(1, dt * 2.2);
    story.cam.p.lerp(tp, e); story.cam.l.lerp(tl, e); story.cam.fov += ((sh.fov || 60) - story.cam.fov) * e;
    player.x = story.cam.p.x / S; player.y = story.cam.p.z / S;
  }
  if (story.shot === 4 && run.mode !== "night") { const d = doorAt(3, 4); if (d && d.mesh) d.mesh.rotation.z = Math.sin(story.t * 40) * .004 * (Math.sin(story.t * 2.3) > .2 ? 1 : 0); }
}
// [camera tile x, tile y, height m] → [look tile x, height m, tile y]
const STORY_SHOTS = [
  { cam: [4.55, 1.25, 2.4], look: [1.6, .7, 3.1], fov: 66 },          // establishing: the whole room
  { cam: [2.05, 3.05, 1.3], look: [1.12, 1.12, 3.55], fov: 38, cut: 1 },  // the screen: 23 letters
  { cam: [3.5, 2.55, 1.75], look: [3.5, 2.72, 3.95], fov: 30, cut: 1 },   // the wall clock jumps to 17:00
  { cam: [3.7, 3.05, 1.45], look: [4.75, .8, 3.4], fov: 42, cut: 1 },     // the desk: the note from Dr. Kurz
  { cam: [2.5, 2.0, 1.55], look: [3.5, 1.1, 4.0], fov: 50, cut: 1, shake: 1 }, // the door: voices outside
  { cam: [3.9, 1.5, 1.35], look: [2.6, 3.15, 2.2], fov: 58, cut: 1 },     // the flickering lamp
  { cam: [3.6, 2.6, 1.6], look: [4.5, 1.65, 1.05], fov: 48, cut: 1 },     // the whiteboard: Frau Bozkurt's plan
];
/* night maps differ, so the night film looks out from wherever the shift starts */
function nightShots() {
  const [sx, sy] = level.start, yaw = level.startYaw, at = (a, d) => [sx + .5 - Math.sin(yaw + a) * d, sy + .5 - Math.cos(yaw + a) * d];
  const c0 = at(Math.PI, .3), l0 = at(0, 4), c1 = at(.4, .2), l1 = at(-.5, 3), c2 = at(0, .6), l2 = at(.15, 6);
  return [{ cam: [c0[0], c0[1], 1.5], look: [l0[0], 1.2, l0[1]], fov: 66 }, { cam: [c1[0], c1[1], 1.35], look: [l1[0], 1.1, l1[1]], fov: 50, cut: 1 }, { cam: [c2[0], c2[1], 1.4], look: [l2[0], 1.4, l2[1]], fov: 58, cut: 1 }];
}
const STORY_SHOTS_NIGHT = [
  { cam: [4.55, 1.25, 2.4], look: [1.6, .7, 3.1], fov: 66 },
  { cam: [2.5, 2.0, 1.55], look: [3.5, 1.1, 4.0], fov: 50, cut: 1 },
  { cam: [3.9, 1.5, 1.35], look: [2.6, 3.15, 2.2], fov: 58, cut: 1 },
];

// ---------- mission cards (GTA style) and the dispatcher ----------
let mcardT = null;
function missionCard(eyebrow, title, sub, done) {
  const el = $("mcard"); $("mcEyebrow").textContent = eyebrow; $("mcTitle").textContent = title; $("mcSub").textContent = sub || "";
  el.classList.toggle("done", !!done); el.hidden = false; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
  clearTimeout(mcardT); mcardT = setTimeout(() => { el.hidden = true; }, 3700);
  if (done) { tone(523, 0, .15, "triangle", .07); tone(659, .14, .15, "triangle", .07); tone(784, .28, .35, "triangle", .07); }
  else { tone(196, 0, .25, "sawtooth", .04); tone(294, .2, .45, "sawtooth", .04); }
}
function announceObjective() {
  if (run.mode === "night") return;
  const c = currentObjective(); if (!c) return;
  missionCard(c.isExit ? "Weiter" : c.route ? "Exit-Liste · " + c.route : c.main ? "Mission" : "Nebenjob", c.title || c.text, c.text);
  if (!run.briefed) run.briefed = new Set();
  if (c.brief && (c.route || c.boss) && !run.briefed.has(c.id)) { run.briefed.add(c.id); setTimeout(() => { if (mode === "play") showToast("🧹", "#7ec8a0", "Pager · Frau Bozkurt", c.brief, []); }, 1800); }
}
function trackObjectives() {
  if (run.mode === "night") return;
  if (!run.objDone) run.objDone = new Set();
  let changed = false;
  for (const o of objectives()) {
    const k = run.idx + ":" + o.id;
    if (o.done && !run.objDone.has(k)) {
      run.objDone.add(k); changed = true;
      if (typeof successJingle === "function") successJingle(o.route ? "big" : "small");
      if (o.main) missionCard("Mission erfüllt", o.title || o.text, "", true);
      else { missionCard("Nebenjob erledigt", o.title || o.text, "+10 Energie", true); run.energy = Math.min(100, run.energy + 10); }
    }
  }
  if (changed) { updateHud(); setTimeout(() => { if (mode === "play") announceObjective(); }, 3900); }
}

function showIntro(bonus) {
  const L = LEVELS[run.idx];
  $("introEyebrow").textContent = `${L.floor} · Etappe ${run.step + 1} von ${missionFloors().length} · ${fmtTime(run.minutes)} · Frist ${fmtTime(routeDeadline(run.route))}`;
  $("introName").textContent = L.name; $("introTip").textContent = L.tip;
  $("introObj").innerHTML = objectives().filter(o => !o.isExit).map(o => `<li><span class="ico" style="background:${o.route ? mission().color : o.boss ? "#e2483d" : "#f2b33d"};color:#fff">${o.route ? mission().av : o.boss ? "⚔" : "!"}</span><span><b>${o.route ? "Unter-Mission" : o.boss ? "Endgegner" : "Hindernis"}</b> · ${esc(o.title ? o.title + ": " : "")}${esc(o.text)}</span></li>`).join("") || "<li><span class='ico'>→</span><span>Nur durch. Unbemerkt, wenn’s geht.</span></li>";
  $("introBonus").hidden = !bonus; $("introBonus").textContent = bonus || "";
  $("btnGo").firstElementChild.textContent = L.env === "radio" || L.env === "cellar" ? "Taschenlampe an" : L.safe ? "Durchatmen" : L.final ? "Zum Auto" : "Weiter";
  mode = "intro"; show("ovIntro");
  setTimeout(() => $("btnGo").focus({ preventScroll: true }), 50);
}
$("btnGo").addEventListener("click", () => { initAudio(); show(null); const go = () => { mode = "play"; run.clockSeen = run.minutes; trackObjectives(); announceObjective(); }; if (window.__landHint) go(); else landNudge(go); }); // a saved game: the nudge once, right as play starts
function nextFloor() {
  if (document.getElementById("form") || mode !== "play" && mode !== "dialog") return;
  typeof track === "function" && track("floor", { route: run.route, from: run.idx });
  if (run.mode === "mission" && isLastFloor()) { finale(); return; }
  endCall(); hidePopups(); clearInputs();
  run.tasks = [];
  // the stairwell is never empty: someone or something holds you up there, as a quick mini-game
  if (run.mode === "mission" && stairDue()) { stairGame(res => enterFloor(res)); return; }
  enterFloor(pick(["Leeres Treppenhaus. Verdächtig leer.", "Niemand im Treppenhaus. Du nimmst zwei Stufen auf einmal.", "Das Treppenhaus ist frei. Nur das Notlicht summt."]));
}
function enterFloor(note) {
  const before = run.energy; run.energy = Math.min(100, run.energy + 20);
  sfx.floor(); run.step++; run.idx = missionFloors()[run.step];
  loadFloor(run.idx); run.clockSeen = run.minutes; saveCheckpoint();
  showIntro(note + (run.energy > before ? ` Im Treppenhaus durchgeatmet: +${Math.round(run.energy - before)} % Energie.` : ""));
}

// ---------- endings ----------
function finale() {
  const R = mission(), k = run.route;
  const lines = { stay: "Du sitzt im Auto. Motor an. Das Radio spielt „Highway to Hell“. Du schaltest um. „Stayin' Alive“. Wie passend. Kim schreibt: „Und?“", pharma: "Fr. Goldmann lehnt an der Limousine und tippt auf ihre Uhr. „Approbation? Zeugnis? Studie? Wunderbar. Unterschreiben Sie hier. Und hier. Und da, das ist nur die Seele.“", botox: "Dr. Glatt hupt aus dem pinken Cabrio. Das Verdeck ist offen. Es regnet. Sie lächelt trotzdem. „Steig ein, Frau oder Herr Kollege. Gurkenwasser im Handschuhfach.“", consult: "Die Limousine von McKinny gleitet vor den Haupteingang. Kevin lässt die Scheibe runter. „Krasse Fotos. Folie 12 wird legendär. Steig ein, wir billen ab jetzt.“", ship: "Der Hafen-Shuttle hupt dreimal. Der Fahrer trägt Hawaiihemd. „Leinen los, Doc! Die Karibik wartet nicht. Der Kapitän schon gar nicht.“", influ: "Ein pinker Van mit Ringlicht auf dem Dach. Die Schiebetür geht auf. „OMG, du bist es! Wir drehen gleich im Auto ein Reel. Smile!“" };
  openDialog({ av: R.av, color: R.color, name: R.client.split(" · ")[0], role: fmtTime(run.minutes) + " · " + (LEVELS[run.idx].final ? "Parkhaus P2" : "Haupteingang") + " · der letzte Schritt",
    text: lines[k] || lines.stay,
    options: [{ label: k === "stay" ? "Losfahren. Heim." : `Einsteigen: ${R.title}`, hint: `vor ${fmtTime(routeDeadline(k))} · geschafft!`, act: () => { showEnd(k); return { end: true }; } }] });
}
const rankFor = over => over < 60 ? "Legende der Pünktlichkeit" : over < 120 ? "Fast pünktlich" : over < 200 ? "Typische Assistenzärztin, typischer Assistenzarzt" : over < 300 ? "Wohnt im Bereitschaftsraum" : "Gehört zum Inventar";
function buildRoster(ending) {
  const now = new Date();
  const y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear(), m = (now.getMonth() + 1) % 12;
  const days = new Date(y, m + 1, 0).getDate(), first = (new Date(y, m, 1).getDay() + 6) % 7;
  const cells = new Array(days + 2).fill(null), overflow = [];
  for (const code of run.duties) {
    let ok = false;
    if (code === "WE") { for (let d = 1; d < days && !ok; d++) if ((first + d - 1) % 7 === 5 && !cells[d] && !cells[d + 1]) { cells[d] = cells[d + 1] = "WE"; ok = true; } }
    else if (code === "ST") { for (let d = 1; d <= days && !ok; d++) if ((first + d - 1) % 7 === 5 && !cells[d]) { cells[d] = "ST"; ok = true; } }
    else { const free = []; for (let d = 1; d <= days; d++) if (!cells[d] && (first + d - 1) % 7 < 5) free.push(d); if (free.length) { cells[pick(free)] = code; ok = true; } }
    if (!ok) overflow.push(code);
  }
  let revenge = 0;
  if (run.rosterRevenge) { // lost: the roster takes revenge. Something at least every four days.
    let last = 0;
    for (let d = 1; d <= days; d++) {
      if (cells[d]) { last = d; continue; }
      if (d - last < 4) continue;
      const dd = last + 1 + Math.floor(Math.random() * (d - last)), wd = (first + dd - 1) % 7;
      if (wd === 5 && dd < days && !cells[dd + 1]) { cells[dd] = cells[dd + 1] = "WE"; last = dd + 1; }
      else { cells[dd] = wd >= 5 ? pick(["WE", "24"]) : pick(["N", "N", "24", "RB"]); last = dd; }
      d = last; revenge++;
    }
  }
  const monthName = new Date(y, m, 1).toLocaleDateString("de-DE", { month: "long", year: "numeric" });
  const quit = ending && ending !== "stay";
  let html = `<h3>${quit ? "Dein alter Dienstplan" : "Dein Dienstplan"} · ${monthName}</h3><div class="cal">`;
  html += ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(d => `<div class="hd">${d}</div>`).join("");
  for (let i = 0; i < first; i++) html += '<div class="blank"></div>';
  for (let d = 1; d <= days; d++) { const wd = (first + d - 1) % 7, c = cells[d]; html += `<div class="${wd >= 5 ? "we" : ""}">${d}${c ? `<b class="d-${c}">${c}</b>` : ""}</div>`; }
  html += "</div>";
  const cnt = run.duties.length;
  if (quit) html += `<div class="legend-line">${cnt ? `Gekündigt. Diese ${cnt} Dienst${cnt > 1 ? "e macht" : " macht"} jetzt Dr. Kurz. Sorry, Dr. Kurz.` : "Gekündigt, ohne offene Dienste. Dr. Kurz weint trotzdem."}</div>`;
  else if (!cnt) html += '<div class="legend-line">Komplett leer. Das gab es noch nie. Mach einen Screenshot.</div>';
  else html += `<div class="legend-line">${Object.entries(DUTIES).map(([k, v]) => `<span><b class="d-${k}">${k}</b> ${v}</span>`).join("")}${overflow.length ? `<span>+${overflow.length} weitere im Folgemonat</span>` : ""}${revenge ? `<span>+${revenge} nachgetragen von der Personalabteilung</span>` : ""}</div>`;
  $("roster").innerHTML = html;
}
function fillStats(ending) {
  $("stOver").textContent = fmtDur(run.minutes); $("stLives").textContent = run.lives; $("stTasks").textContent = run.tasksTotal;
  $("stDuty").textContent = run.duties.length; $("stCalls").textContent = run.callsAcc + " / " + run.callsDec; $("stTalks").textContent = run.talks; $("stPapers").textContent = run.coauthor;
  $("endRank").textContent = rankFor(run.minutes); buildRoster(ending);
}
const BEST_KEY = "hospital-escape-3d-best";
const getBest = () => { try { const v = parseFloat(localStorage.getItem(BEST_KEY)); return isFinite(v) ? v : null; } catch (e) { return null; } };
const setBest = v => { try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) {} };
/* losing is loud: a big GAME OVER with the reason first, then the stats card with the same reason on top */
function endOverBanner(reason, why) {
  const b = $("endOver"); b.hidden = !reason; $("endFree").hidden = true;
  if (reason) { $("endOverWhy").textContent = reason; $("endOverHow").textContent = why || ""; }
}
function showGameOverCard(reason, why) {
  endOverBanner(reason, why); hidePopups();
  const old = document.getElementById("overSplash"); if (old) old.remove();
  const sp = document.createElement("div"); sp.id = "overSplash";
  sp.innerHTML = `<b>GAME OVER</b><span>${esc(reason)}</span>${why ? `<small>${esc(why)}</small>` : ""}<em>Antippen</em>`;
  document.body.appendChild(sp); sfx.stinger();
  const go = () => { if (!sp.isConnected) return; sp.remove(); show("ovEnd"); setTimeout(() => $("btnAgain").focus({ preventScroll: true }), 50); };
  setTimeout(() => sp.addEventListener("click", go), 600); setTimeout(go, 3600);
}
function showGameOver() {
  hidePopups(); clearInputs();
  const L = LEVELS[run.idx];
  run.duties.push("N"); run.rosterRevenge = true;
  if (run.mode === "night") {
    typeof track === "function" && track("night_lost", { place: run.place, tasks: run.nightDone, found: run.found || 0 });
    $("endEyebrow").textContent = nightPlace() + " · " + fmtTime(run.minutes); $("endTitle").textContent = (run.found || 0) >= 3 ? "Gefunden" : "Eingeschlafen";
    $("endText").textContent = (run.found || 0) >= 3 ? `Um ${fmtTime(run.minutes)} haben sie dich zum dritten Mal gefunden. Du bist jetzt einer von ihnen. Du schlurfst über den Flur. Deine Augen leuchten rot. Morgen früh fragt der Frühdienst: „Ruhige Nacht?“ ${run.nightDone} Pager-Aufgaben erledigt.` : `Um ${fmtTime(run.minutes)} bist du eingeschlafen. Auf dem Flur. Ein Schlafwandler hat dich zugedeckt. ${run.nightDone} Aufgaben erledigt. Schwester Hildegard hat die Kurven für dich abgezeichnet. Mit deinem Namen.`;
    fillStats(); $("endRank").textContent = (run.found || 0) >= 3 ? "Neuer Schlafwandler" : "Eingeschlafen"; $("stOver").textContent = "Nachtdienst bis " + fmtTime(run.minutes); $("endBest").hidden = true; $("endTicker").hidden = true; $("endScore").hidden = true; $("btnShare").hidden = $("btnNightNow").hidden = true; $("btnAgain").firstElementChild.textContent = "Noch eine Nacht";
    mode = "over";
    if (run.died) { $("endTitle").textContent = "Nicht alle haben die Nacht überlebt"; $("endRank").textContent = "Zu spät gekommen"; $("endText").textContent = `Um ${fmtTime(run.minutes)} kam der Reanimationsalarm. Du warst nicht rechtzeitig da. Niemand sonst war im Haus. Der Frühdienst fragt: „Ruhige Nacht?“ Du sagst nichts. ${run.lives} Leben gerettet, ${run.nightDone} Pager-Aufgaben erledigt.`; showGameOverCard("Ein Patient ist gestorben.", "Jede Reanimation ist Pflicht: Lauf sofort los, wenn der Alarm kommt. Solange du dich um den Notfall kümmerst, lässt dich jeder in Ruhe."); return; }
    if ((run.found || 0) >= 3) showGameOverCard("Dreimal gefunden.", "Die Nachtgestalten haben dich dreimal erwischt. Bleib im Dunkeln, Lampe aus, und behalte Hildegard im Blick.");
    else showGameOverCard("Eingeschlafen: Deine Energie ist auf 0 %.", "Schreck, Laufen und verpasste Pager-Aufgaben kosten Energie. Im " + nightSafe() + " lädst du sie wieder auf.");
    return;
  }
  typeof track === "function" && track("burnout", { route: run.route, idx: run.idx, minutes: Math.round(run.minutes) });
  $("endEyebrow").textContent = "Pager · " + fmtTime(run.minutes); $("endTitle").textContent = run.mode === "night" ? "Eingeschlafen" : "Burnout";
  $("endText").textContent = `Zusammengebrochen in ${L.name} um ${fmtTime(run.minutes)}. Du bleibst gleich zum Nachtdienst. Die Personalabteilung nennt das „Flexibilität“.`;
  fillStats(); $("endRank").textContent = "Nicht geschafft · Burnout"; clearCheckpoint(); $("endScore").hidden = true; $("endTicker").hidden = false; $("endTicker").innerHTML = "<b>EILMELDUNG</b><span>Klinikum St. Sparen meldet Rekord: 100 % Dienstplanabdeckung. Der Arzt dazu: „…“ (schläft)</span>";
  $("endBest").hidden = false; $("endBest").textContent = "Mission: " + mission().name + " · Energie lädst du mit Kaffee, Donuts, Energydrinks, dem Sofa im sicheren Raum und im Treppenhaus wieder auf.";
  $("btnAgain").firstElementChild.textContent = "Nochmal versuchen"; $("btnShare").hidden = true; $("btnNightNow").hidden = false;
  mode = "over"; showGameOverCard("Burnout: Deine Energie ist auf 0 %.", "Gespräche, Extra-Arbeit, Gestank, Unfälle und Schreck haben sie leergesaugt. Tipp: Kaffee und Snacks einsammeln, Leuten mit gelbem Dreieck ausweichen, im sicheren Raum aufs Sofa.");
}
function showEnd(key, n) { playOutro(key, () => showEndScreen(key, n)); }
function nightWin() { run.nightWon = true; playOutro("night", showNightEnd); }
const NIGHT_BEST = "hospital-escape-night-best";
function showNightEnd() {
  mode = "win"; clearInputs(); hidePopups(); endCall();
  let best = null; try { best = parseInt(localStorage.getItem(NIGHT_BEST), 10); } catch (e) {}
  const isBest = !(best >= run.nightDone); if (isBest) try { localStorage.setItem(NIGHT_BEST, String(run.nightDone)); } catch (e) {}
  submitNight(run.place, run.nightDone); typeof track === "function" && track("night_win", { place: run.place, tasks: run.nightDone });
  endOverBanner(); $("endEyebrow").textContent = nightPlace() + " · 07:30"; $("endTitle").textContent = "Übergabe";
  $("endText").textContent = `Du hast die Nacht überlebt. Und alle anderen auch: ${run.lives} Leben gerettet, niemand gestorben. ${run.nightDone} Pager-Aufgaben erledigt, ${run.nightFail} verpasst. Der Frühdienst fragt: „Ruhige Nacht?“ Du lachst. Es klingt ein bisschen wie Hildegard.`;
  fillStats(); $("stOver").textContent = "9 h (Nachtdienst)"; $("stTasks").textContent = run.nightDone;
  $("endRank").textContent = run.nightDone >= 10 ? "Nachtschicht-Legende" : run.nightDone >= 6 ? "Unkaputtbar" : run.nightDone >= 3 ? "Hat überlebt. Irgendwie." : "Hat sich im " + nightSafe() + " versteckt";
  $("endTicker").hidden = true; $("endBest").hidden = false; $("endBest").textContent = isBest ? "Neuer Nachtdienst-Rekord." : "Bester Nachtdienst: " + best + " Aufgaben";
  $("btnAgain").firstElementChild.textContent = "Noch eine Nacht"; $("btnShare").hidden = $("btnNightNow").hidden = true; $("endScore").hidden = true; sfx.floor(); show("ovEnd"); setTimeout(() => $("btnAgain").focus({ preventScroll: true }), 50);
}
function showEndScreen(key, n) {
  const E = ENDINGS[key], R = ROUTES[key];
  mode = "win"; clearInputs(); hidePopups(); endCall(); clearCheckpoint();
  endOverBanner(); $("endEyebrow").textContent = E.eyebrow + " · " + fmtTime(run.minutes); $("endTitle").textContent = E.title;
  $("endText").textContent = E.text + (typeof FREE_SUB !== "undefined" && FREE_SUB[key] ? " Kleingedrucktes: " + FREE_SUB[key] : "");
  $("endTicker").hidden = false; $("endTicker").innerHTML = `<b>EILMELDUNG</b><span>${esc(R.ticker)}</span>`;
  fillStats(key);
  const sc = renderScore(key); run.final = sc; $("endRank").textContent = "Rang " + sc.rank + " · " + sc.rankName;
  { const n = { S: 3, A: 3, B: 2 }[sc.rank] || 1, f = $("endFree"); f.hidden = false; f.innerHTML = `<div class="ef-stars">${[0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}" style="animation-delay:${.3 + i * .35}s">★</i>`).join("")}</div><b>DU BIST FREI!</b><small>${n === 3 ? "Drei Sterne. Das Controlling hat Tränen in den Augen." : n === 2 ? "Zwei Sterne. Für den dritten: schneller raus, weniger auffallen." : "Ein Stern. Raus ist raus."}</small>`; }
  $("endBest").hidden = false; $("endBest").textContent = `Geschafft um ${fmtTime(run.minutes)}, Frist war ${fmtTime(routeDeadline(key))}. Verlorene Zeit: ${fmtSpan(run.lostMin || 0)}.`;
  $("btnAgain").firstElementChild.textContent = "Nochmal spielen"; $("btnShare").hidden = false; $("btnNightNow").hidden = true;
  submitScore(key, sc.total, run.minutes, sc.rank); typeof track === "function" && track("mission_win", { route: key, minutes: Math.round(run.minutes), score: sc.total, rank: sc.rank });
  setMsg("Pager aus.", 0); sfx.floor(); if (typeof successJingle === "function") successJingle("big"); show("ovEnd"); $("ovEnd").scrollTop = 0; setTimeout(() => $("btnAgain").focus({ preventScroll: true }), 50);
}

// ---------- pause & settings ----------
/* very rarely the pause menu flickers and says what it really thinks. Then it is the pause menu again. */
function pauseGlitch(done) {
  const r = $("btnResume").firstElementChild, q = $("btnQuitT"), r0 = r.textContent, q0 = q.textContent;
  setTimeout(() => {
    if (mode !== "pause") return;
    document.getElementById("ovPause").classList.add("glitch"); tone(55, 0, .9, "sawtooth", .05, 40); noise(0, .5, 900, 2, .04);
    r.textContent = pick(["Du kannst nicht gehen.", "Du kommst hier nie mehr raus.", "Weiter. Immer weiter.", "Es gibt kein Danach."]);
    q.textContent = pick(["Es gibt kein Hauptmenü.", "Feierabend: nicht gefunden.", "Hauptmenü wurde eingespart."]);
    setTimeout(() => { document.getElementById("ovPause").classList.remove("glitch"); r.textContent = r0; q.textContent = q0; done && done(); }, 1100 + Math.random() * 500);
  }, 700 + Math.random() * 1200);
}
function pause() { if (mode !== "play") return; const glitch = Math.random() < .4; { const t = $("btnQuitT"); if (t) t.textContent = run && run.mode === "night" ? "Nachtdienst beenden, zum Hauptmenü" : "Speichern und zum Hauptmenü"; } saveCheckpoint(); mode = "pause"; clearInputs();
  if (glitch) { held = true; pauseGlitch(() => { if (held && mode === "pause") audioHold(true); }); } else audioHold(true); /* the glitch still gets its sound, then everything stops */ openSettingsUi(false); show("ovPause"); try { if (document.exitPointerLock) document.exitPointerLock(); } catch (_) {} setTimeout(() => $("btnResume").focus({ preventScroll: true }), 30); }
function resume() { if (mode === "settings") { document.body.classList.remove("set-title"); mode = "title"; show("ovTitle"); refreshTitle(); return; } if (mode !== "pause") return; show(null); mode = "play"; audioHold(false); }
/* paused means paused: the audio clock stops too, so rain, voices and every sound already on its way wait exactly where they are.
   Trying a sound in the settings wakes it up again (initAudio). */
let held = false;
function audioHold(on) { held = on; try { if (!actx) return; if (on && actx.state === "running") actx.suspend(); else if (!on && actx.state !== "running") actx.resume(); } catch (e) {} }
/* the same settings card serves the pause menu and the title screen */
let fpsNow = 0;
function openSettingsUi(fromTitle) {
  document.body.classList.toggle("set-title", fromTitle);
  $("pauseEyebrow").textContent = fromTitle ? "Klinikum St. Sparen · Haustechnik" : "Pause · Pager auf lautlos";
  $("btnResume").firstElementChild.textContent = fromTitle ? "Fertig" : "Weiter";
  syncGfx(); $("gfxFps").textContent = fpsNow ? `Zuletzt gemessen: ${Math.round(fpsNow)} Bilder pro Sekunde · 3D-Auflösung ${renderer.domElement.width}×${renderer.domElement.height}` : "";
}
/* the sound library in the settings: every sound in the game, with where you hear it */
const SND_LIB = [["Unterwegs", [["step", "👣", "Schritt", "Beim Laufen"], ["door", "🚪", "Tür", "Auf und zu"], ["creak", "🚪", "Knarrende Tür", "Nachts, ohne dass jemand drückt"], ["slam", "💥", "Tür knallt", "Irgendwo. Weit weg. Oder nicht."], ["lift", "🛗", "Aufzug", "Ding-dong, Etage erreicht"], ["pick", "🎒", "Aufheben", "Item eingepackt"], ["paper", "📄", "Papier", "Kurve, Befund, Zettel"], ["spray", "🧴", "Spray", "Desinfektion"], ["slip", "🍌", "Ausrutschen", "Gurke, Kortison, Wischwasser"], ["floor", "🧽", "Nasser Boden", "Frisch gewischt"]]],
  ["Gefahr", [["sus", "❓", "Verdacht", "Jemand schaut misstrauisch"], ["spot", "😮‍💨", "Entdeckt", "Ein scharfer Atemzug und ein tiefes Anschwellen"], ["stinger", "🎻", "Schreck", "Wenn jemand plötzlich nah ist"], ["hit", "🥊", "Treffer", "Ein dumpfer Schlag, drei Varianten"], ["knock", "✊", "Daneben", "Fehlversuch, Klopfen"], ["alarm", "🚨", "Alarm", "Reanimation, Feuer"], ["cpr", "❤️", "Herzdruck", "Bei der Reanimation"]]],
  ["Pager & Telefon", [["ring", "📞", "Anruf", "Das Krankenhaus will dich behalten"], ["beep", "📟", "Pager", "Neuer Auftrag"], ["tick", "⏱️", "Ticken", "Zeit läuft"], ["ding", "✅", "Erledigt", "Geschafft"], ["pa", "📢", "Durchsage", "Gong vor jeder Lautsprecherdurchsage"]]],
  ["Technik", [["zap", "⚡", "Funken", "Strom, Defi, Sicherung"], ["powerDown", "🌑", "Stromausfall", "Kurzschluss, Funken, der Trafo stirbt"], ["thunder", "🌩️", "Donner", "Gewitter draußen"], ["asystole", "📉", "Nulllinie", "Asystolie-Alarm bei der Reanimation im Nachtdienst"], ["car", "🚗", "Auto", "Feierabend! Der Motor springt an"], ["honk", "📯", "Hupe", "Autos bremsen hier nicht"], ["spa", "🧖", "Wellness", "Die Liege"]]],
  ["Nachts", [["whisper", "🤫", "Flüstern", "Hat da jemand deinen Namen gesagt?"], ["undead", "💀", "Untoter", "Ein Stöhnen aus dem Dunkel, manchmal klappern Knochen"], ["thump", "🧱", "Klopfen", "Drei Schläge hinter der Wand"], ["moan", "👻", "Stimme", "Eine Stimme ohne Körper"], ["chime", "🎶", "Spieluhr", "Nachts zu jeder vollen Stunde. Verstimmt."], ["breath", "🫁", "Atmen", "Rasselnd. Ganz nah. Ganz leise."]]]];
function fillSndLib() {
  const g = $("sndGrid"); if (!g || g.childElementCount) return;
  g.innerHTML = SND_LIB.map(([h, list]) => `<h4>${esc(h)}</h4>` + list.filter(([k]) => typeof sfx[k] === "function").map(([k, i, n, d]) => `<button type="button" data-k="${k}"><i>${i}</i><b>${esc(n)}</b><small>${esc(d)}</small></button>`).join("")).join("");
}
$("sndLib").addEventListener("toggle", fillSndLib);
$("sndGrid").addEventListener("click", e => { const b = e.target.closest("button[data-k]"); if (!b) return; initAudio(); try { sfx[b.dataset.k](); } catch (err) {} b.classList.add("play"); setTimeout(() => b.classList.remove("play"), 700); });
$("setTabs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; for (const x of $("setTabs").children) x.classList.toggle("on", x === b); for (const pn of document.querySelectorAll(".set-pane")) pn.classList.toggle("on", pn.dataset.p === b.dataset.p); });
$("btnSettingsTitle").addEventListener("click", () => { if (mode !== "title") return; mode = "settings"; openSettingsUi(true); show("ovPause"); $("ovPause").scrollTop = 0; });
onTap($("btnPause"), pause); $("btnResume").addEventListener("click", resume);
$("btnPlan").addEventListener("click", () => { if (run.mode === "mission") openMC(); });
$("btnTour").addEventListener("click", () => { resume(); setTimeout(() => startTour(run && run.mode === "night" ? TOUR_NIGHT : TOUR), 50); });
$("btnGuidePause").addEventListener("click", () => showItemGuide(null));
$("btnGuide").addEventListener("click", () => showItemGuide(null));
$("btnQuit").addEventListener("click", () => { if (run && run.mode === "night" && !confirm("Den Nachtdienst abbrechen? Ein Nachtdienst lässt sich nicht speichern.")) return; saveNow(); hidePopups(); endCall(); audioHold(false); newRun(); loadFloor(0); mode = "title"; show("ovTitle"); refreshTitle(); });
onTap($("mission"), () => { if (!$("mission").classList.contains("open")) { freshNote(); sfx.tick(); } else if (run.mode === "mission") openMC(); });
/* each game starts with the pager open; after 5 seconds it folds away by itself. A tap brings it back. */
let hudFoldT = null;
function hudIntro() { document.body.classList.remove("hudmin"); clearTimeout(hudFoldT); hudFoldT = setTimeout(() => { if (mode === "play") { document.body.classList.add("hudmin"); settings.hudmin = true; saveSettings(); } }, 5000); }
const toggleHud = () => { clearTimeout(hudFoldT); document.body.classList.toggle("hudmin"); settings.hudmin = document.body.classList.contains("hudmin"); saveSettings(); sfx.tick && sfx.tick(); };
onTap($("btnHud"), toggleHud);
onTap(document.querySelector(".pager"), () => { if (mode === "play") toggleHud(); }); // tap the pager: small, tap again: big

let mapSel = null;
function openMap() { if (mode !== "play") return; mode = "map"; clearInputs(); mapSel = null; $("mapInfo").innerHTML = "👆 Tipp auf einen Punkt, eine Tür oder einen Raum: Dann steht hier, wer oder was das ist."; $("mapView").hidden = false; drawBigMap(); }
/* tap the map: who is that dot, what is behind that door, what does this room do for you */
function mapTap(ev) {
  const cv = $("mapBig"), rc = cv.getBoundingClientRect(), W = cv.width, c = W / Math.max(GW, GH), oy = (W - GH * c) / 2;
  const mx = (ev.clientX - rc.left) / rc.width * W / c, my = ((ev.clientY - rc.top) / rc.height * W - oy) / c;
  const fog = LEVELS[run.idx].fogOfWar && !run.flags.has("power"), seen = (x, y) => !fog || nearVisited(Math.floor(x), Math.floor(y));
  const C = []; // [x, y, reach, html]
  for (const e of level.enemies) { if (e.gone || e.done || TYPES[e.type].ghost) continue; if (!e.static && Math.hypot(e.x - player.x, e.y - player.y) > 8) continue; const t = TYPES[e.type];
    C.push([e.x, e.y, 1.3, `${t.av} <b>${esc(e.name)}</b> · ${esc(t.role || t.label)} · ${e.static ? "steht dir im Weg" : e.state === "spot" ? "<i class='bad'>hat dich entdeckt</i>" : e.state === "sus" ? "<i class='warn'>ist misstrauisch</i>" : "hat dich nicht bemerkt"}`]); }
  for (const f of level.friends) if (seen(f.x, f.y)) { const F = FRIENDS[f.kind]; C.push([f.x, f.y, 1.3, `${F.av} <b>${esc(F.name)}</b> · ${esc(F.role)} · <i class='ok'>hilft dir</i>`]); }
  for (const it of level.items) if (!it.taken && seen(it.x, it.y)) { const I = ITEMS[it.kind]; C.push([it.wx, it.wy, 1.1, `${I.emoji} <b>${esc(I.name)}</b> · ${esc((I.desc || "").split(". ")[0].replace(/\.$/, ""))}.`]); }
  for (const p of level.props) { if (!seen(p.x, p.y)) continue;
    if (p.kind === "lift") C.push([p.x, p.y, 1.2, "🛗 <b>Aufzug</b> · bringt dich ins nächste Stockwerk, dauert aber"]);
    if (p.kind === "brew") C.push([p.x, p.y, 1, "☕ <b>Kaffeemaschine</b> · füllt Energie auf"]);
    if (p.kind === "sofa") C.push([p.x, p.y, 1, `🛋️ <b>${p.bed ? "Bereitschaftsliege" : "Sofa"}</b> · ausruhen füllt Energie auf, kostet aber Zeit`]); }
  if (run.task) C.push([run.task.x + .5, run.task.y + .5, 1.4, `📟 <b>Pager-Aufgabe</b> · ${esc(nightRoom(run.task.room))}: ${esc(run.task.text)}`]);
  if (run.rea && !run.rea.done) C.push([run.rea.x + .5, run.rea.y + .5, 1.5, run.mode === "night" ? "🚨 <b>Reanimation</b> · Pflicht: Wer nicht rechtzeitig da ist, verliert die Nacht. Bis du fertig bist, lässt dich jeder in Ruhe" : "🚨 <b>Reanimation</b> · hin und drücken, sonst wird es teuer"]);
  if (level.exit) C.push([level.exit[0] + .5, level.exit[1] + .5, 1.2, `🚪 <b>Treppenhaus</b> · ${exitOpen() ? "offen" : "noch zu: erst die Aufgaben dieses Stockwerks"}`]);
  for (const d of level.doors) if (seen(d.x, d.y)) C.push([d.x + .5, d.y + .5, .8, d.safe ? "🚪 <b>Sicherer Raum</b> · hier findet dich erst mal niemand" : `🚪 <b>${esc(d.plate || "Zimmer")}</b> · ${esc(d.num || "")}`]);
  let best = null; for (const k of C) { const dd = Math.hypot(k[0] - mx, k[1] - my); if (dd <= k[2] && (!best || dd < best[4])) best = [...k, dd]; }
  if (!best) { const rg = level.safeRooms.find(r => r.tiles.some(([x, y]) => x === Math.floor(mx) && y === Math.floor(my)));
    if (rg) best = [mx, my, 0, `🛋️ <b>${esc(rg.name[0])}</b> · sicher${run.mode === "night" ? ", aber nicht ewig: nach einer Weile klopft es. Erledigte Aufgaben verlängern die Ruhe" : ""}`];
    else if (Math.hypot(player.x - mx, player.y - my) < 1.3) best = [player.x, player.y, 0, "▲ <b>Du</b> · der helle Keil zeigt, wohin du schaust"]; }
  mapSel = best ? [best[0], best[1]] : null; $("mapInfo").innerHTML = best ? best[3] : "Hier ist nichts Besonderes. Nur Flur."; drawBigMap();
}
function closeMap() { if (mode !== "map") return; $("mapView").hidden = true; mode = "play"; }
$("mini").addEventListener("click", openMap); $("btnMapClose").addEventListener("click", closeMap); $("mapBig").addEventListener("click", mapTap); $("mapView").addEventListener("click", e => { if (e.target.id === "mapView") closeMap(); });
function applyShadows() {
  renderer.shadowMap.enabled = !!settings.shadows;
  const dark = run && ENV[LEVELS[run.idx].env].dark;
  sun.castShadow = !!settings.shadows && !dark; flashlight.castShadow = !!settings.shadows && !!dark;
  scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); });
}
const bindSet = (id, key, prop = "checked", cast = v => v) => { const el = $(id); el[prop] = settings[key]; el.addEventListener(prop === "checked" ? "change" : "input", () => { settings[key] = cast(el[prop]); saveSettings(); if (key === "sound" && master) master.gain.value = settings.sound ? 1 : 0; if (key === "navi") naviT = 0; }); };
$("setGfx").addEventListener("change", () => { settings.gfx = $("setGfx").value; if (settings.gfx === "auto") settings.autoTier = guessTier(); applyGfx(); });
bindSet("setVol", "vol", "value", Number); bindSet("setMus", "mus", "value", Number); $("setVol").addEventListener("input", syncSound); $("setVol").addEventListener("change", () => { initAudio(); sfx.ding && sfx.ding(); });
bindSet("setSens", "sens", "value", Number); bindSet("setInvert", "invert"); bindSet("setSound", "sound"); bindSet("setBob", "bob"); bindSet("setNavi", "navi");
// sound on/off from the HUD and the title (the pause menu has the same switch)
function syncSound() { const on = !!settings.sound; for (const id of ["btnSound", "btnSoundTitle"]) { $(id).textContent = on ? "🔊" : "🔇"; $(id).setAttribute("aria-pressed", String(!on)); } $("setSound").checked = on; if (master) master.gain.value = on ? (settings.vol ?? .9) : 0; if (actx && typeof unlockPlayback === "function") unlockPlayback(); }
for (const id of ["btnSound", "btnSoundTitle"]) $(id).addEventListener("click", ev => { ev.stopPropagation(); settings.sound = !settings.sound; saveSettings(); initAudio(); syncSound(); if (settings.sound) sfx.ding(); });
$("setSound").addEventListener("change", syncSound); syncSound();
const lookSel = $("setLook"); lookSel.value = settings.look; lookSel.addEventListener("change", () => { settings.look = lookSel.value; saveSettings(); });
// difficulty: "Leicht" or "Brutal · normaler Stationsalltag"; a two-way switch on the title, a select in the settings
function setDiff(v) {
  settings.diff = v === "normal" ? "normal" : "easy"; saveSettings(); $("setDiff").value = settings.diff;
  for (const b of $("setDiffTitle").querySelectorAll("[data-diff]")) b.setAttribute("aria-checked", String(b.dataset.diff === settings.diff));
  if (run) updateHud();
}
$("setDiff").addEventListener("change", () => setDiff($("setDiff").value));
$("setDiffTitle").addEventListener("click", ev => { const b = ev.target.closest("[data-diff]"); if (b) { setDiff(b.dataset.diff); sfx.tick(); } });
setDiff(settings.diff);
$("btnStart").addEventListener("click", () => { initAudio(); showSelect(); });
let legalReturn = "title";
function openLegal() { legalReturn = mode === "about" ? "title" : mode; mode = "legal"; show("ovLegal"); $("ovLegal").scrollTop = 0; }
$("btnAbout").addEventListener("click", () => { if (mode !== "title") return; mode = "about"; show("ovAbout"); $("ovAbout").scrollTop = 0; });
$("btnAboutClose").addEventListener("click", () => { mode = "title"; show("ovTitle"); refreshTitle(); });
$("btnLegal").addEventListener("click", openLegal); $("btnLegal2").addEventListener("click", openLegal);
$("btnLegalClose").addEventListener("click", () => { if (legalReturn === "account") openAccount(acctReturn); else { mode = "title"; show("ovTitle"); refreshTitle(); } });
$("btnNight").addEventListener("click", () => { initAudio(); showNightSelect(); });
$("btnAgain").addEventListener("click", () => startStory(lastMode));
$("btnEndMenu").addEventListener("click", () => { hidePopups(); newRun(); loadFloor(0); if (lastMode === "mission") showSelect(); else { mode = "title"; show("ovTitle"); } });
$("btnNightNow").addEventListener("click", () => startStory("night"));

// ---------- render ----------
const mini = $("mini"), mctx = mini.getContext("2d");
const comp = $("compass"), cctx = comp.getContext("2d");
const nearVisited = (x, y) => level.visited[y * GW + x] || DIRS.some(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < GW && ny < GH && level.visited[ny * GW + nx]; });
const tileColor = (x, y, fog) => {
  if (fog && !nearVisited(x, y)) return null;
  const ch = grid[y][x], z = level.zone ? level.zone[y * GW + x] : 1;
  if (ch === "#" || ch === "H") return "#26332d";
  if (ch === "d" || ch === ",") return "#b8895a";
  if (ch === "l") return "#7a2f28";
  if (ch === "^") return "#9aa3a8";
  if ("BTMLYGXvmWa=jtUKk".includes(ch)) return "#6b7f78";
  if (ch === "w") return "#3f6fb3"; if (ch === "z") return "#c9b24a"; if (ch === "o") return "#7fa3b5";
  if (z === 3 || ch === "_") return "#c9a77a";
  if (z === 2) return "#a9b8b0";
  return level.dark[y * GW + x] && !currentEnv().dark ? "#8a9a92" : "#cfdcd4";
};
function mapMarks(ctx, c, fog, blink, scaleMark) {
  const mark = (x, y, col, r = .42) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x * c, y * c, c * r * scaleMark, 0, 7); ctx.fill(); ctx.strokeStyle = "#111"; ctx.lineWidth = 1.5; ctx.stroke(); };
  for (const it of level.items) if (!it.taken && (!fog || nearVisited(it.x, it.y))) mark(it.wx, it.wy, "#f2b33d", .28);
  for (const f of level.friends) if (!fog || nearVisited(Math.floor(f.x), Math.floor(f.y))) mark(f.x, f.y, "#6fcf97");
  if (run.rea && !run.rea.done && blink) mark(run.rea.x + .5, run.rea.y + .5, "#e2483d", .55);
  for (const e of level.enemies) {
    if (e.gone || e.done) continue;
    if (TYPES[e.type].ghost) { if (Math.hypot(e.x - player.x, e.y - player.y) < 7 && blink) { ctx.fillStyle = "rgba(160,190,255,.55)"; ctx.beginPath(); ctx.arc(e.x * c, e.y * c, c * .7 * scaleMark, 0, 7); ctx.fill(); } continue; }
    if (!e.static && Math.hypot(e.x - player.x, e.y - player.y) > 8) continue;
    const col = e.static ? "#f2b33d" : e.state === "spot" ? "#e2483d" : e.state === "sus" ? "#f2b33d" : "#dfe6e3";
    if (!e.static) { ctx.fillStyle = col + "55"; ctx.beginPath(); ctx.moveTo(e.x * c, e.y * c); const a = Math.atan2(Math.cos(e.yaw), Math.sin(e.yaw)), w = Math.acos(Math.max(-1, Math.min(1, TYPES[e.type].fov || .5))); ctx.arc(e.x * c, e.y * c, c * 2.2, a - w, a + w); ctx.closePath(); ctx.fill(); }
    mark(e.x, e.y, col, .36);
  }
  for (const tr of level.transports) if (Math.hypot(tr.x - player.x, tr.y - player.y) < 7) mark(tr.x, tr.y, "#e8682a");
  // elevator: blue square with arrows, so you always know where it is
  for (const p of level.props) if (p.kind === "lift" && (!fog || nearVisited(Math.floor(p.x), Math.floor(p.y)))) {
    const s = c * .62 * scaleMark; ctx.fillStyle = "#2d6fd8"; ctx.fillRect(p.x * c - s / 2, p.y * c - s / 2, s, s); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.strokeRect(p.x * c - s / 2, p.y * c - s / 2, s, s);
    ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(s * .8)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("⇅", p.x * c, p.y * c + 1);
  }
}
/* GTA-style radar: centred on you, rotating with your view, your view cone in front */
function drawMini(time) {
  const W = mini.width, R = W / 2, c = W / 16, fog = LEVELS[run.idx].fogOfWar && !run.flags.has("power"), blink = Math.sin(time * 6) > 0;
  const fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw), rot = -Math.PI / 2 - Math.atan2(fy, fx);
  mctx.save(); mctx.clearRect(0, 0, W, W);
  mctx.beginPath(); mctx.arc(R, R, R - 2, 0, 7); mctx.clip();
  mctx.fillStyle = "#0b1513"; mctx.fillRect(0, 0, W, W);
  mctx.translate(R, R); mctx.rotate(rot); mctx.translate(-player.x * c, -player.y * c);
  const x0 = Math.max(0, Math.floor(player.x - 12)), x1 = Math.min(GW - 1, Math.ceil(player.x + 12)), y0 = Math.max(0, Math.floor(player.y - 12)), y1 = Math.min(GH - 1, Math.ceil(player.y + 12));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const col = tileColor(x, y, fog); if (!col) continue; mctx.fillStyle = col; mctx.fillRect(x * c, y * c, c + .6, c + .6); }
  if (level.exit && (!fog || nearVisited(level.exit[0], level.exit[1]))) { mctx.fillStyle = exitOpen() ? "#1f9d55" : "#7b8a85"; mctx.fillRect(level.exit[0] * c, level.exit[1] * c, c, c); }
  mapMarks(mctx, c, fog, blink, 1);
  mctx.restore();
  // view cone + player arrow (always pointing up)
  mctx.save(); mctx.translate(R, R);
  const half = (camera.fov * camera.aspect) * Math.PI / 360;
  const g = mctx.createRadialGradient(0, 0, 4, 0, 0, R); g.addColorStop(0, "rgba(255,255,255,.38)"); g.addColorStop(1, "rgba(255,255,255,0)");
  mctx.fillStyle = g; mctx.beginPath(); mctx.moveTo(0, 0); mctx.arc(0, 0, R, -Math.PI / 2 - Math.min(1.1, half), -Math.PI / 2 + Math.min(1.1, half)); mctx.closePath(); mctx.fill();
  mctx.fillStyle = "#fff"; mctx.strokeStyle = "#0f6b4f"; mctx.lineWidth = 3; mctx.beginPath(); mctx.moveTo(0, -c * .9); mctx.lineTo(c * .6, c * .6); mctx.lineTo(0, c * .25); mctx.lineTo(-c * .6, c * .6); mctx.closePath(); mctx.fill(); mctx.stroke();
  // target diamond, clamped to the rim
  if (naviTarget) {
    const dx = naviTarget[0] - player.x, dy = naviTarget[1] - player.y, cr = Math.cos(rot), sr = Math.sin(rot);
    let sx = (dx * cr - dy * sr) * c, sy = (dx * sr + dy * cr) * c; const d = Math.hypot(sx, sy), lim = R - 12;
    if (d > lim) { sx = sx / d * lim; sy = sy / d * lim; }
    mctx.save(); mctx.translate(sx, sy); mctx.rotate(Math.PI / 4); mctx.fillStyle = blink ? "#f2b33d" : "#fff6d8"; mctx.strokeStyle = "#111"; mctx.lineWidth = 2; mctx.fillRect(-8, -8, 16, 16); mctx.strokeRect(-8, -8, 16, 16); mctx.restore();
  }
  // north marker on the rim
  const na = -Math.PI / 2 + rot; mctx.fillStyle = "#e2483d"; mctx.font = "800 22px sans-serif"; mctx.textAlign = "center"; mctx.textBaseline = "middle"; mctx.fillText("N", Math.cos(na) * (R - 14), Math.sin(na) * (R - 14));
  mctx.restore();
  mctx.strokeStyle = "#26332d"; mctx.lineWidth = 4; mctx.beginPath(); mctx.arc(R, R, R - 2, 0, 7); mctx.stroke();
  if (fog) { mctx.fillStyle = "rgba(166,227,143,.85)"; mctx.font = "700 18px monospace"; mctx.textAlign = "center"; mctx.fillText("KEIN NETZ", R, W - 26); }
}
function drawBigMap() {
  const cv = $("mapBig"), ctx = cv.getContext("2d"), W = cv.width, c = W / Math.max(GW, GH), oy = (W - GH * c) / 2, fog = LEVELS[run.idx].fogOfWar && !run.flags.has("power");
  ctx.fillStyle = "#0b1513"; ctx.fillRect(0, 0, W, W); ctx.save(); ctx.translate(0, oy);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const col = tileColor(x, y, fog); if (!col) continue; ctx.fillStyle = col; ctx.fillRect(x * c, y * c, c + .5, c + .5); }
  if (level.exit) { ctx.fillStyle = exitOpen() ? "#1f9d55" : "#7b8a85"; ctx.fillRect(level.exit[0] * c, level.exit[1] * c, c, c); ctx.fillStyle = "#fff"; ctx.font = `800 ${c * .6}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("↓", (level.exit[0] + .5) * c, (level.exit[1] + .5) * c); }
  for (const rg of level.safeRooms) { const [x, y] = rg.tiles[0]; ctx.fillStyle = "#2a1c00"; ctx.font = `700 ${Math.max(10, c * .32)}px sans-serif`; ctx.textAlign = "left"; ctx.fillText(rg.name[0], x * c + 3, y * c + c * .4); }
  mapMarks(ctx, c, fog, true, 1);
  if (mapSel) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mapSel[0] * c, mapSel[1] * c, c * .85, 0, 7); ctx.stroke(); ctx.strokeStyle = "#f2b33d"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(mapSel[0] * c, mapSel[1] * c, c * 1.05, 0, 7); ctx.stroke(); }
  if (naviTarget) { ctx.save(); ctx.translate(naviTarget[0] * c, naviTarget[1] * c); ctx.rotate(Math.PI / 4); ctx.fillStyle = "#f2b33d"; ctx.fillRect(-c * .35, -c * .35, c * .7, c * .7); ctx.restore(); }
  const px = player.x * c, py = player.y * c, fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw);
  ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.moveTo(px, py); const a = Math.atan2(fy, fx); ctx.arc(px, py, c * 3, a - .6, a + .6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#0f6b4f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(px + fx * c * .7, py + fy * c * .7); ctx.lineTo(px - fx * c * .4 + fy * c * .4, py - fy * c * .4 - fx * c * .4); ctx.lineTo(px - fx * c * .4 - fy * c * .4, py - fy * c * .4 + fx * c * .4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#f3f8f1"; ctx.font = "800 24px sans-serif"; ctx.textAlign = "left"; ctx.fillText(LEVELS[run.idx].name, 14, 30);
}
function drawCompass() {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = comp.clientWidth, h = comp.clientHeight;
  if (!w) return;
  if (comp.width !== Math.round(w * dpr)) { comp.width = Math.round(w * dpr); comp.height = Math.round(h * dpr); }
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0); cctx.clearRect(0, 0, w, h);
  const head = -player.yaw, fov = Math.PI * .75, pxr = w / fov;
  const norm = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  cctx.font = "600 13px 'Barlow Condensed', sans-serif"; cctx.textAlign = "center"; cctx.textBaseline = "middle";
  for (let deg = 0; deg < 360; deg += 15) {
    const a = norm(deg * Math.PI / 180 - head); if (Math.abs(a) > fov / 2) continue;
    const x = w / 2 + a * pxr, lbl = { 0: "N", 90: "O", 180: "S", 270: "W" }[deg];
    if (lbl) { cctx.fillStyle = lbl === "N" ? "#e2483d" : "#f3f8f1"; cctx.fillText(lbl, x, h / 2); }
    else { cctx.fillStyle = "rgba(243,248,241,.45)"; cctx.fillRect(x - .5, deg % 45 ? h * .38 : h * .28, 1, deg % 45 ? h * .24 : h * .44); }
  }
  cctx.fillStyle = "#a6e38f"; cctx.fillRect(w / 2 - 1, 2, 2, 5);
  if (naviTarget) {
    const dx = naviTarget[0] - player.x, dy = naviTarget[1] - player.y, a = norm(Math.atan2(dx, -dy) - head);
    const x = w / 2 + Math.max(-fov / 2, Math.min(fov / 2, a)) * pxr;
    cctx.save(); cctx.translate(x, h / 2); cctx.rotate(Math.PI / 4); cctx.fillStyle = "#f2b33d"; cctx.fillRect(-6, -6, 12, 12); cctx.restore();
    if (Math.abs(a) > fov / 2) { cctx.fillStyle = "#f2b33d"; cctx.font = "800 14px 'Barlow Condensed', sans-serif"; cctx.fillText(a < 0 ? "◀" : "▶", a < 0 ? 10 : w - 10, h / 2); }
  }
}
const tmpV = new THREE.Vector3();
function drawWaypoint() {
  const wp = $("wp");
  if (!naviTarget || mode !== "play") { wp.hidden = true; return; }
  tmpV.set(naviTarget[0] * S, 2.3, naviTarget[1] * S);
  const dist = Math.hypot(naviTarget[0] - player.x, naviTarget[1] - player.y) * S;
  tmpV.applyMatrix4(camera.matrixWorldInverse);
  const behind = tmpV.z > 0;
  tmpV.applyMatrix4(camera.projectionMatrix);
  let x = tmpV.x, y = tmpV.y;
  if (behind) { x = -x; y = -1; }
  const W = innerWidth, H = innerHeight, m = 34;
  let sx = (x * .5 + .5) * W, sy = (-y * .5 + .5) * H;
  const clamped = behind || sx < m || sx > W - m || sy < 200 || sy > H - 220;
  sx = Math.max(m, Math.min(W - m, sx)); sy = Math.max(200, Math.min(H - 220, sy));
  wp.hidden = false; wp.style.left = sx + "px"; wp.style.top = sy + "px";
  $("wpDist").textContent = Math.round(dist) + " m";
  const arr = $("wpArr"); arr.hidden = !clamped;
  if (clamped) { const ang = Math.atan2(sy - H / 2, sx - W / 2) + Math.PI / 2; arr.style.transform = `rotate(${ang}rad)`; }
}
const angLerp = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
function friendNeeds(f) {
  switch (f.kind) {
    case "b": return !run.flags.has("secret1");
    case "k": return !run.flags.has("key");
    case "h": return !run.flags.has("fuse");
    case "e": return !run.flags.has("spa") || !run.offers.has("botox");
    case "i": return !f.selfie;
    default: return f.talked === 0;
  }
}
/* graphics level: applied at once for resolution and shadows; finer surfaces and extra detail are built with the next floor.
   On "Automatisch" the game watches the frame rate and steps down one level at a time if the device cannot keep up. */
let gfxDirty = false;
function applyGfx(silent) {
  const old = Q; Q = tierQ(gfxId()); settings.shadows = Q.shadow > 0; settings.hires = Q.pr > 1.25;
  applyRes(); resize();
  if (sun.shadow.mapSize.x !== (Q.shadow || 1024)) { sun.shadow.mapSize.set(Q.shadow || 1024, Q.shadow || 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  sun.shadow.radius = Q.detail >= 2 ? 3.5 : 2; applyShadows(); saveSettings();
  if (old.ts !== Q.ts || old.ts2 !== Q.ts2 || old.detail !== Q.detail) gfxDirty = !!(run && level && mode !== "title" && mode !== "settings");
  syncGfx(); if (!silent) GFX.t = GFX.n = 0;
}
function syncGfx() {
  const sel = $("setGfx"); if (!sel) return; sel.value = settings.gfx;
  sel.options[0].textContent = "Automatisch (jetzt: " + GFX_TIERS[settings.autoTier].name + ")";
  const d = { low: "Am flüssigsten. Keine Schatten, einfache Oberflächen.", mid: "Schatten, feinere Wände und Böden, Lichtschein.", high: "Volle Auflösung, weiche Schatten, Lichtkegel, mehr Details an Figuren.", ultra: "Alles auf Anschlag: schärfste Oberflächen, größte Schatten. Braucht ein schnelles Gerät." }[Q.id];
  $("gfxHint").textContent = d + (settings.gfx === "auto" ? " Passt sich an, wenn es ruckelt." : "") + (gfxDirty ? " Oberflächen und Details gelten ab dem nächsten Stockwerk." : "");
}
const GFX = { t: 0, n: 0, good: 0 };
function autoGraphics(dt) {
  if (mode !== "play" || settings.gfx !== "auto") return;
  GFX.t += dt; GFX.n++;
  if (GFX.t < 6) return;
  const fps = GFX.n / GFX.t, i = GFX_ORDER.indexOf(settings.autoTier); GFX.t = 0; GFX.n = 0;
  if (fps >= 16 || i <= 0) return; // only when it really does not work: under 16 frames a second for 6 seconds
  settings.autoTier = GFX_ORDER[i - 1]; applyGfx(true);
  setMsg("Grafik auf „" + Q.name + "“ gestellt, damit es flüssiger läuft. Ändern: Pause → Grafik.", 4);
  typeof track === "function" && track("gfx_auto", { fps: Math.round(fps), to: settings.autoTier });
}
function render(time, dt) {
  if (!level) return;
  autoGraphics(dt); if (dt > 0) fpsNow += (1 / dt - fpsNow) * .05;
  const bob = settings.bob && mode === "play" ? Math.sin(player.bob) * (player.moveMag === .5 ? .025 : .05) : 0, shake = player.stun > 0 ? (Math.random() - .5) * .06 : 0;
  const crouch = mode === "play" && player.moveMag === .5 ? .18 : 0;
  camera.position.set(player.x * S + shake, EYE + bob - crouch - (player.hidden ? .7 : 0), player.y * S);
  camera.rotation.y = player.yaw; camera.rotation.x = player.pitch; camera.rotation.z = 0;
  if (player.fallT > 0 && mode === "play") { // slipped: down on your back, looking at the ceiling, then up again
    const D = player.fallDur || 2.1, slow = D > 3, t = 1 - player.fallT / D, a = slow ? .09 : .2, b = slow ? .5 : .75;
    let down = t < a ? t / a : t > b ? (1 - t) / (1 - b) : 1; if (slow && t > b) down = down * down * (3 - 2 * down); // at night: getting up takes a while
    camera.position.y -= down * 1.15; camera.rotation.z = down * .45 + Math.sin(t * 20) * .02 * down;
    if (slow) camera.rotation.x = player.pitch * (1 - down) + 1.4 * down + Math.sin(t * 7) * .03 * down; else camera.rotation.x += down * 1.1; // on your back, eyes on the ceiling
  }
  if (mode === "story" && story && story.cam) { camera.position.copy(story.cam.p); camera.lookAt(story.cam.l); if (Math.abs(camera.fov - story.cam.fov) > .01) { camera.fov = story.cam.fov; camera.updateProjectionMatrix(); } }
  else if (camera.fov !== 72) { camera.fov = 72; camera.updateProjectionMatrix(); }
  fpHand.position.y = -.2 + Math.sin(player.bob * 2) * .008; fpHand.position.x = .13 + Math.cos(player.bob) * .004;

  let near = null, nd = 3.4;
  const cd = cellarDark();
  for (const f of level.flickers) {
    const v = Math.sin(time * f.a + f.p) + Math.sin(time * f.b + f.p * 2);
    f.on = blackout <= 0 && (cd || f.creepy ? v > f.th : v > f.th - 1.2);
    f.mat.color.setHex(f.on ? f.tint : 0x1e201f);
    const d = Math.hypot(f.x + .5 - player.x, f.y + .5 - player.y); if (d < nd) { nd = d; near = f; }
  }
  if (level.clouds && level.clouds.length) {
    const vent = run.flags.has("vent");
    for (const c of level.clouds) { c.p += dt * .4; c.s.position.set(c.bx + Math.sin(c.p) * .5, c.by + Math.sin(c.p * 1.3) * .15, c.bz + Math.cos(c.p * .8) * .5); c.s.material.opacity += ((vent ? 0 : c.o * (c.glow ? .7 + Math.sin(c.p * 3) * .3 : 1)) - c.s.material.opacity) * Math.min(1, dt * .8); c.s.visible = c.s.material.opacity > .01;
      c.s.material.rotation += dt * c.rs; const br = 1 + Math.sin(c.p * 1.7) * .08; c.s.scale.set(c.sx * br, c.sy * (2 - br), 1); }
    if (level.ventFan) level.ventFan.rotation.z += dt * (vent ? 14 : 0);
    for (const b of level.beacons || []) { const on = !vent && Math.sin(time * 9 + b.p) > 0; b.mat.color.setHex(on ? 0xff2a1a : 0x3a0e0a); }
    if (level.gasSign) level.gasSign.visible = !vent;
  }
  if (level.ambulances) for (const a of level.ambulances) ambulanceTick(a, time, dt);
  if (level.rainTex) level.rainTex.offset.y += dt * 2.4;
  if (dust) updateDust(dt);
  if ((ceilT -= dt) <= 0) {
    ceilT = .25;
    const spots = (level.lampSpots || []).map(([x, y]) => [x, y, (x - player.x) ** 2 + (y - player.y) ** 2]).sort((u, v) => u[2] - v[2]);
    ceilLights.forEach((l, i) => { const sp = spots[i]; if (sp && sp[2] < 49) { l.position.set(sp[0] * S, WALL_H - .35, sp[1] * S); l.userData.on = 1; } else l.userData.on = 0; });
  }
  for (const l of ceilLights) l.intensity += ((l.userData.on ? ceilPower * .95 : 0) - l.intensity) * Math.min(1, dt * 5);
  if (near) { lampLight.position.set((near.x + .5) * S, WALL_H - .4, (near.y + .5) * S); lampLight.color.setHex(near.tint); lampLight.intensity = near.on ? (near.creepy ? 1.2 : .9) : 0; } else lampLight.intensity = 0;
  if (typeof updateMusic === "function") updateMusic(dt);
  if (humGain) {
    const L = LEVELS[run.idx], live = mode === "play" || mode === "story";
    humGain.gain.setTargetAtTime(near && near.on && live ? .022 * (1 - nd / 3.4) : 0, actx.currentTime, .03);
    droneGain.gain.setTargetAtTime(live && blackout > 0 ? .05 : 0, actx.currentTime, .4);
  }
  const k = Math.min(1, dt * 6);
  for (const e of level.enemies) {
    if (e.gone) continue;
    const t = TYPES[e.type];
    e.mesh.position.set(e.x * S, t.ghost ? Math.sin(time * 2) * .12 + .1 : 0, e.y * S);
    if (e.static && !e.cleared) e.yaw = Math.atan2(player.x - e.x, player.y - e.y);
    else e.yaw = angLerp(e.yaw, e.tyaw, e.state === "sus" ? k * 1.4 : k);
    e.mesh.rotation.y = e.yaw;
    // eyes on you: aware people turn their head to you, idle ones glance over when you pass close by
    let toP = Math.atan2(player.x - e.x, player.y - e.y) - e.yaw; while (toP > Math.PI) toP -= Math.PI * 2; while (toP < -Math.PI) toP += Math.PI * 2;
    const near = Math.hypot(player.x - e.x, player.y - e.y) < 3.2 && Math.abs(toP) < 1.6;
    const want = e.state === "sus" || e.state === "spot" || near ? Math.max(-1.1, Math.min(1.1, toP)) : Math.sin(time * .9 + e.hx) * .5;
    e.lookV = (e.lookV || 0) + (want - (e.lookV || 0)) * Math.min(1, dt * 4);
    for (const p of e.persons) { p.look = e.lookV; animatePerson(p, dt, e.moving && e.stun <= 0, e.speed || .5); }
    // the floating triangle: white = unaware, yellow = suspicious, red = coming to talk
    if (e.tri) {
      e.tri.visible = !e.done && !e.cleared;
      if (e.tri.visible) {
        const st = e.static ? "sus" : e.state === "spot" ? "spot" : e.state === "sus" ? "sus" : "idle";
        e.tri.material = TRI_MAT[st];
        const s = st === "spot" ? 2 + Math.sin(time * 14) * .15 : 1.5 + Math.min(1, e.aw) * .45;
        e.tri.scale.setScalar(s); e.tri.rotation.y = time * (st === "idle" ? 1.2 : 3);
        e.tri.position.y = 1.9 * (e.person.sp.scale || 1) + .22 + Math.sin(time * 3 + e.hx) * .05;
      }
    }
    if (t.ghost) { ghostMat.opacity = Math.random() < .04 ? 0 : .25 + Math.abs(Math.sin(time * 3.3)) * .35; if (e.ghostLight) e.ghostLight.intensity = blackout > 0 ? 1.2 : .6; }
    if (e.cone) {
      e.cone.visible = e.stun <= 0 && !lure && !e.done && mode !== "story";
      const fx = Math.sin(e.yaw), fy = Math.cos(e.yaw);
      let rl = 0; while (rl < t.range && !solidSight(cell(Math.floor(e.x + fx * rl), Math.floor(e.y + fy * rl)))) rl += .15;
      e.cone.position.set(e.x * S, .03, e.y * S); e.cone.scale.setScalar(Math.max(.5, rl) * S);
      e.cone.rotation.y = e.yaw - Math.PI / 2; e.cone.material.opacity = e.state === "spot" ? .38 : e.state === "sus" ? .28 : .16;
      e.cone.material.color.setHex(e.state === "idle" ? 0xf2e6c0 : e.state === "sus" ? 0xf2b33d : 0xe2483d);
    }
  }
  for (const tr of level.transports) { tr.mesh.position.set(tr.x * S, 0, tr.y * S); tr.mesh.rotation.y = Math.atan2(tr.dir[0], tr.dir[1]); }
  for (const f of level.friends) {
    const dx = player.x - f.x, dy = player.y - f.y;
    if (Math.hypot(dx, dy) < 4) f.mesh.rotation.y = angLerp(f.mesh.rotation.y, Math.atan2(dx, dy), Math.min(1, dt * 4));
    animatePerson(f.person, dt, false, 0);
    f.tri.visible = friendNeeds(f); f.tri.rotation.y = time * 1.5;
    f.tri.position.y = 1.9 * (FRIENDS[f.kind].spec.scale || 1) + .22 + Math.sin(time * 4) * .06;
  }
  for (const d of level.doors) { d.ang += (d.target - d.ang) * Math.min(1, dt * 7); d.pivot.rotation.y = d.ang; }
  if (level.fireDoor) { const f = level.fireDoor, t = exitOpen() ? 1 : 0; f.open += (t - f.open) * Math.min(1, dt * 1.5); f.leaves.forEach((l, i) => { l.position.x = (i ? 1 : -1) * (S / 4 + f.open * (S / 2 - .05)); }); }
  for (const p of level.props) if (p.kind === "lift") { p.open = Math.max(0, p.open - dt * .5); const o = Math.min(1, p.open * 1.5); p.leaves.forEach((l, i) => { l.position.x = (i ? 1 : -1) * (.32 + o * .6); }); }
  sun.position.set(player.x * S + 4, 14, player.y * S + 3); sun.target.position.set(player.x * S, 0, player.y * S);
  if (scare) scare.mesh.rotation.y = Math.atan2(player.x - scare.x, player.y - scare.y);
  for (const it of level.items) if (!it.taken) { it.model.rotation.y = time * .8 + it.x; it.glow.material.opacity = .55 + .35 * Math.sin(time * 3 + it.y); }
  for (const h of level.hazards) if (h.kind === "z") for (const s of h.sparks) { s.visible = !!h.active && Math.random() < .7; s.position.set((Math.random() - .5) * .8, .3 + Math.random() * 2.2, (Math.random() - .5) * .8); }
  for (const d of level.drips) { d.y -= dt * 4; if (d.y < .2) d.y = WALL_H; d.mesh.position.y = d.y; }
  for (const p of level.props) if (p.kind === "=" && p.arm) p.arm.rotation.z += ((p.open ? Math.PI / 2 : 0) - p.arm.rotation.z) * Math.min(1, dt * 3);
  const tm = SHIFT_END + (mode === "story" && story ? story.clock || 0 : run.minutes);
  for (const c of level.clocks) { c.m.rotation.z = -((tm % 60) / 60) * Math.PI * 2; c.h.rotation.z = -(((tm / 60) % 12) / 12) * Math.PI * 2; }
  if (run.rea && run.rea.beam) { const p = .5 + .5 * Math.sin(time * 8); run.rea.beam.material.opacity = .12 + .25 * p; reaLight.intensity = 1.2 * p; }
  if (level.exitGlow) level.exitGlow.intensity = exitOpen() ? .38 + Math.sin(time * 2) * .1 : .05;
  if (level.navi) { const lit = !currentEnv().dark; level.chevMat.opacity = (lit ? .82 : .45) + (lit ? .16 : .14) * Math.sin(time * 3); level.navi.visible = mode === "play"; if (level.chev) level.chev.visible = mode === "play"; if (level.chevOut) level.chevOut.visible = mode === "play"; }
  if (level.callMat) level.callMat.color.setHex(Math.sin(time * 2.2) > 0 ? 0xffb84a : 0x6a4a20);
  if (level.mirrors) mirrorTick(dt); // your reflection first, then the picture with the mirror in it
  renderer.render(scene, camera);
  if (mode === "play" || mode === "pause" || mode === "dialog") { drawMini(time); drawCompass(); }
  drawWaypoint();
}
/* iOS home-screen app with a translucent status bar: innerHeight comes up short by exactly the status bar,
   which left a black strip at the bottom. Use the full screen height there. */
function appH() {
  const h = innerHeight; if (!navigator.standalone) return h;
  const full = innerWidth < innerHeight ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
  return full > h && full - h < 100 ? full : h;
}
function resize() { const w = innerWidth, h = appH(); document.documentElement.style.setProperty("--app-h", h + "px"); document.body.classList.toggle("land", w > h && h < 600); if (run && level) renderInv(); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 78 : 66; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); addEventListener("orientationchange", () => setTimeout(resize, 350));

let last = performance.now(), pausedMs = 0;
function frame(now) {
  if (fightOn) { last = now; requestAnimationFrame(frame); return; } // the fight has the screen to itself
  if (held) pausedMs += now - last; // the scene's own clock stands still in the pause menu (and in whatever you open from there)
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (mode === "outro" && outro) { updateOutro(dt); if (outro) { renderer.render(outro.sc, outro.cam); requestAnimationFrame(frame); return; } }
  if (mode === "play" && !document.hidden) update(dt);
  else if (mode === "story" && story) { updateStory(dt); applyEnv(); }
  if (mode === "play") clockWatch();
  if (["title", "story", "outro", "over", "win", "brief", "intro", "select", "mc"].includes(mode) && !fxOff) { fxOff = true; for (const id of ["shieldFx", "frostFx", "stinkFx"]) $(id).style.opacity = 0; $("buffs").innerHTML = ""; $("effectFx").className = ""; } else if (mode === "play") fxOff = false;
  if ((mode === "title") !== document.body.classList.contains("titlemode")) document.body.classList.toggle("titlemode", mode === "title");
  if (mode === "title") {
    // attract mode: a slow dolly down the ward corridor, looking around a little
    titleT += dt; const k = (Math.sin(titleT * .05 - 1.2) + 1) / 2;
    player.x = 2 + k * 19; player.y = 5.5; player.yaw = -Math.PI / 2 + Math.sin(titleT * .13) * .55; player.pitch = -.04 + Math.sin(titleT * .09) * .04;
    applyEnv();
  }
  if (mode === "cpr" && cpr) { const ph = ((now - cpr.t0) % cpr.period) / cpr.period; $("cprHeart").style.transform = `scale(${1 + .18 * Math.max(0, 1 - ph * 4)})`; }
  if (mode === "cpr" && flatTone) flatlineTick(dt); // the alarm goes on while you press
  if (flatTone && !(run && run.rea && !run.rea.done && run.mode === "night")) flatlineStop(); // the flatline never outlives its emergency (quit, game over, ROSC)
  render((now - pausedMs) / 1000, held ? 0 : dt);
  requestAnimationFrame(frame);
}

// ---------- boot ----------
{
  refreshTitle();
  let nb = null; try { nb = parseInt(localStorage.getItem(NIGHT_BEST), 10); } catch (e) {}
  if (nb >= 0) { $("nightBestLine").hidden = false; $("nightBestLine").textContent = "Rekord: " + nb + " Pager-Aufgaben überlebt"; }
  // the LED clock on the title flips to 17:00
  setTimeout(() => { $("tClock").textContent = "17:00"; $("tClock").parentElement.classList.add("done"); }, 2200);
  $("btnHowTo").addEventListener("click", () => { const h = $("howTo"), open = h.hidden; h.hidden = !open; $("btnHowTo").setAttribute("aria-expanded", String(open)); });
  newRun(); loadFloor(0); resize(); requestAnimationFrame(frame);
}
if (location.hash === "#debug") window.__he = { get run() { return run; }, get level() { return level; }, player, get mode() { return mode; }, set mode(v) { mode = v; },
  goto: i => { run.idx = i; run.step = Math.max(0, missionFloors().indexOf(i)); loadFloor(i); mode = "play"; show(null); hidePopups(); }, startRea, startCall: d => startCall(d || CALLS[0]), act, startStory, showSelect, openMC, closeMC, missionFailed, nextFloor, storyNext, endStory,
  tp: (x, y) => { player.x = x + .5; player.y = y + .5; }, hostile: i => hostileDialog(level.enemies[i]), friend: i => friendDialog(level.friends[i]),
  bouncer: () => bouncerDialog(level.enemies.find(e => e.type === "U" && !e.cleared)), finale, chooseOption, closeDialog, startCpr, cprPress, useItem, addItem,
  flags: () => [...run.flags], focus: () => focus && focus.type, setYaw: y => { player.yaw = y; }, show };
