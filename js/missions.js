/* Hospital Escape 3D · escape missions: choosing one, its intro film, the briefing, Mission Control, the boss at the way out,
   the paperwork penalty and a clock that shows every lost minute. */

const goalsDoneCount = () => mission().goals.filter(goalDone).length;
const routeDeadline = k => ROUTES[k] ? ROUTES[k].deadline : 0;
const fmtSpan = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60); return h ? `${h} h ${String(m % 60).padStart(2, "0")} min` : `${m} min`; };
const lineMinutes = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m - SHIFT_END; };

// ---------- the floor: barrier, boss ----------
const BOSS_SPEC = {
  stay: () => TYPES.C.spec(),
  pharma: () => ({ skin: SKIN[4], hair: 0x2b1d14, hairStyle: "bun", shirt: 0xf2f2f2, pants: 0x2f3440, jacket: 0x2f3440, glasses: "normal", acc: "folder", mood: "neutral" }),
  consult: () => ({ skin: SKIN[1], hair: 0x5a3a22, hairStyle: "short", beard: 0x5a3a22, shirt: 0xc0322a, pants: 0x3a4a6a, jacket: 0x6a6a5a, acc: "clipboard", build: "big" }),
  botox: () => ({ skin: SKIN[0], hair: 0xd9b26c, hairStyle: "bun", shirt: 0xe8f4f4, pants: 0xe8f4f4, scrubs: true, glasses: "normal", acc: "chart", mood: "neutral" }),
  ship: () => ({ skin: SKIN[2], hair: 0x8c8c8c, hairStyle: "cap", shirt: 0x3a4a6a, pants: 0x2f3440, jacket: 0x2a3550, beard: 0x8c8c8c, build: "big", acc: "folder" }),
  influ: () => ({ skin: SKIN[5], hair: 0x111111, hairStyle: "long", shirt: 0x111111, pants: 0x111111, jacket: 0x222222, glasses: "thick", acc: "laptop", mood: "neutral" }),
};
function prepareMissionFloor() {
  const L = LEVELS[run.idx];
  // any ride but your own car: someone has already lifted the barrier for you
  if (L.final && run.route !== "stay") for (const p of level.props) if (p.kind === "=") { grid[Math.floor(p.y)][Math.floor(p.x)] = "."; p.open = true; run.flags.add("barrier"); }
  level.boss = null;
  if (isLastFloor()) spawnBoss();
}
function spawnBoss() {
  const B = mission().boss; let target = null;
  if (LEVELS[run.idx].final) { const j = level.props.find(p => p.kind === "j"); if (j) target = [Math.floor(j.x), Math.floor(j.y)]; }
  else if (level.exit) target = level.exit;
  if (!target) return;
  const path = bfs(level.start[0], level.start[1], target[0], target[1], true, (x, y) => playerPass(x, y) || cell(x, y) === "=");
  if (!path || path.length < 4) return;
  let spot = null;
  for (let i = path.length - 3; i > 1 && !spot; i--) { const [x, y] = path[i]; if (cell(x, y) === ".") spot = [x, y]; }
  if (!spot) return;
  TYPES.boss = { key: "boss", label: B.name.toUpperCase(), role: B.role, who: () => B.name, av: B.av, color: B.color, spec: BOSS_SPEC[run.route] || BOSS_SPEC.stay, static: true, walk: 0, approach: 0, range: 0, fov: 1, detect: 0, barks: [B.line] };
  const e = spawnEnemy(level, "boss", spot[0] + .5, spot[1] + .5);
  e.static = true; e.boss = true; e.def = B; e.tri.material = TRI_MAT.spot;
  grid[spot[1]][spot[0]] = "U"; level.boss = e;
}

// ---------- the boss ----------
/* like a trainer in the old handheld games: it spots you ("!"), walks up to you, the screen flashes, and the battle starts */
function bossHunt(e, dt) {
  if (e.cool > 0) { e.cool -= dt; return; }
  const d = Math.hypot(player.x - e.x, player.y - e.y);
  if (!e.hunting) {
    const own = grid[e.ty][e.tx]; grid[e.ty][e.tx] = "."; const sees = d < 9 && los(e.x, e.y, player.x, player.y); grid[e.ty][e.tx] = own; // its own tile blocks the view otherwise
    if (sees) {
      e.hunting = true; e.huntT = 1; grid[e.ty][e.tx] = "."; emote(e, "❗"); sfx.spot(); setTimeout(() => sfx.stinger(), 250);
      setExpression(e.person, "angry"); e.tyaw = Math.atan2(player.x - e.x, player.y - e.y); clearInputs();
      setMsg(`${e.def.name} hat dich entdeckt! Kein Entkommen.`, 4, true);
    }
    return;
  }
  if (e.huntT > 0) { e.huntT -= dt; e.tyaw = Math.atan2(player.x - e.x, player.y - e.y); return; }
  if (d < 1.15) { if (mode === "play" && player.inv <= 0) encounter(e); return; }
  walkTo(e, Math.floor(player.x), Math.floor(player.y), 2.8, dt);
}
function encounter(e) {
  if (mode !== "play" || e.cleared || $("encounter")) return;
  mode = "dialog"; clearInputs(); hidePopups(); endCall();
  const ov = document.createElement("div"); ov.id = "encounter"; ov.innerHTML = "<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>"; document.body.appendChild(ov);
  [880, 988, 880, 988, 880, 1175].forEach((f, i) => tone(f, i * .09, .08, "square", .05)); tone(220, .6, .7, "sawtooth", .05, 110);
  setTimeout(() => { ov.remove(); mode = "play"; bossDialog(e); }, 1500);
}
function bossDialog(e) {
  const B = e.def; setExpression(e.person, "angry"); clearInputs(); hidePopups();
  fightGame(e, ok => {
    if (ok) {
      e.cleared = true; e.done = true; e.hunting = false; run.talks++;
      e.tri.visible = false; e.label.material.map = labelTex("✓ " + B.name.toUpperCase(), "#7b8a85", "#fff"); e.label.material.needsUpdate = true;
      setExpression(e.person, "sad"); emote(e, "😵"); addScore(300, "Endgegner: " + B.name);
      mode = "play"; player.inv = 2; clearInputs();
      showToast(B.av, "#1f9d55", B.name + " ist besiegt!", "Der Weg ist frei. " + mission().ride[0].toUpperCase() + mission().ride.slice(1) + " wartet. Lauf!", [good("Weg frei")]);
      updateHud();
    } else missionLost(B);
  }, { weapon: B.weapon, coat: B.coat, place: LEVELS[run.idx].short + " · ENDKAMPF", boss: true });
}
/* losing the final battle ends the run */
function missionLost(B) {
  if (run.routeFailed) return;
  run.routeFailed = run.route; const R = mission(); typeof track === "function" && track("mission_lost", { route: run.route, boss: B.name, energy: Math.round(run.energy) });
  hidePopups(); clearInputs(); endCall(); mode = "over";
  $("endEyebrow").textContent = `${R.av} ${R.name} · Nicht geschafft`; $("endTitle").textContent = "Endkampf verloren";
  $("endText").textContent = `${B.name} hat gewonnen. ${R.ride[0].toUpperCase() + R.ride.slice(1)} fährt ohne dich. Du stehst im ${floorLabel(run.idx).toLowerCase()} und hältst deine Exit-Liste in der Hand. Morgen um 7:00 ist Frühbesprechung.`;
  $("endTicker").hidden = false; $("endTicker").innerHTML = `<b>EILMELDUNG</b><span>${esc(R.failTicker)}</span>`;
  fillStats(); $("endScore").hidden = true; $("endRank").textContent = "Nicht geschafft";
  $("endBest").hidden = false; $("endBest").textContent = `Besiegt von ${B.name} um ${fmtTime(run.minutes)}.`;
  $("btnAgain").firstElementChild.textContent = "Nochmal versuchen"; $("btnShare").hidden = true; $("btnNightNow").hidden = true; clearCheckpoint();
  showGameOverCard(`Endkampf gegen ${B.name} verloren.`, "Deine Energie ist im Kampf deine KP. Tipp: Mit mehr Energie gehst du stärker in den Endkampf. Spar sie dir auf und lade vorher mit Kaffee auf.");
}

// ---------- paperwork: the penalty that costs real game time ----------
const FORM_FIELDS = ["Patientenaufkleber", "Unterschrift", "Datum", "Kostenstelle 4711", "Stempel", "Durchschlag (gelb)", "Unterschrift (nochmal)", "ICD-Code", "Uhrzeit", "Kürzel", "Fallnummer", "Ort, Datum", "Kreuz bei „Nein“", "Name in Druckbuchstaben"];
function formGame(title, n, done) {
  const steps = 4 + Math.min(4, n), order = [...FORM_FIELDS].sort(() => Math.random() - .5).slice(0, steps);
  const shown = [...order, ...FORM_FIELDS.filter(f => !order.includes(f)).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5);
  let i = 0, wrong = 0; const t0 = performance.now(), base = 2 + n * 2;
  const ov = document.createElement("div"); ov.id = "form";
  ov.innerHTML = `<div class="fm-card"><div class="fm-head"><b>FORMULAR ${Math.floor(Math.random() * 90 + 10)}${pick(["b", "c", "-A", "/2"])}</b><small>${esc(title)}</small></div>
    <div class="fm-now">Jetzt ausfüllen: <b></b></div><div class="fm-grid">${shown.map(f => `<button type="button" class="fm-btn" data-k="${esc(f)}">${esc(f)}</button>`).join("")}</div>
    <div class="fm-foot"><span class="fm-prog"></span><span class="fm-lost"></span></div></div>`;
  document.body.appendChild(ov); mode = "dialog"; clearInputs();
  const nowEl = ov.querySelector(".fm-now b"), lostEl = ov.querySelector(".fm-lost"), prog = ov.querySelector(".fm-prog");
  const lostNow = () => Math.round(base + wrong * 3 + (performance.now() - t0) / 2500);
  const show = () => { nowEl.textContent = order[i]; ov.querySelector(".fm-now").dataset.k = order[i]; prog.textContent = `Feld ${i + 1} von ${steps}`; };
  const tick = setInterval(() => { lostEl.textContent = "+" + lostNow() + " Min"; }, 200); show();
  ov.querySelector(".fm-grid").addEventListener("click", ev => {
    const b = ev.target.closest(".fm-btn"); if (!b || b.disabled) return;
    if (b.dataset.k === order[i]) { b.disabled = true; b.classList.add("ok"); sfx.paper(); i++; if (i >= steps) return finish(); show(); }
    else { wrong++; b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad"); sfx.knock(); }
  });
  function finish() {
    clearInterval(tick); const lost = lostNow();
    ov.querySelector(".fm-card").classList.add("stamped"); sfx.ding();
    setTimeout(() => { ov.remove(); run.minutes += lost; clockLoss(lost, "Papierkram"); mode = "play"; done(lost); }, 650);
  }
}

// ---------- the clock: every lost minute is visible ----------
function clockLoss(mins, why) {
  if (!run || run.mode !== "mission" || mins < 1) return;
  run.lostMin = (run.lostMin || 0) + mins; run.clockSeen = run.minutes;
  const el = document.createElement("div"); el.className = "clock-loss"; el.textContent = `+${Math.round(mins)} Min${why ? " · " + why : ""}`;
  const r = $("hudClock").getBoundingClientRect(); el.style.left = Math.max(8, r.left) + "px"; el.style.top = (r.bottom + 4) + "px";
  document.body.appendChild(el); setTimeout(() => el.remove(), 2600);
  $("hudClock").classList.remove("hit"); void $("hudClock").offsetWidth; $("hudClock").classList.add("hit");
}
function clockWatch() {
  if (!run || run.mode !== "mission") return;
  if (run.clockSeen == null) run.clockSeen = run.minutes;
  const jump = run.minutes - run.clockSeen;
  if (jump > 1.5) clockLoss(jump); else run.clockSeen = run.minutes;
}
function updateRouteClock() {
  if (run.mode !== "mission" || run.routeFailed) return;
  const left = routeDeadline(run.route) - run.minutes;
  if (left < 30 && !run.warned2) { run.warned2 = true; showToast(mission().av, "#e2483d", "Noch 30 Minuten!", `Um ${fmtTime(routeDeadline(run.route))} ist ${mission().ride} weg. Beeil dich.`, []); sfx.beep(); }
  if (left <= 0) missionFailed();
}
function updateRouteChip() {
  const c = $("chipRoute"); if (!c || !run) return;
  if (run.mode === "night") {
    const left = NIGHT_END - run.minutes; c.hidden = false;
    c.textContent = left > 0 ? `${run.minutes >= NIGHT_DAWN ? "🌅" : "🌙"} ${fmtSpan(left)} bis Ablösung 07:30` : `🌅 07:30 · Übergabe ${nightSafeIn()}!`;
    c.classList.toggle("warn", left < 30); return;
  }
  if (run.mode !== "mission") { c.hidden = true; return; }
  const R = mission(), left = routeDeadline(run.route) - run.minutes;
  c.hidden = false; c.textContent = `${R.av} ${goalsDoneCount()}/${R.goals.length} · ⏱ ${fmtSpan(left)} bis ${fmtTime(routeDeadline(run.route))}`;
  c.classList.toggle("warn", left < 45);
}

// ---------- hospital announcements ----------
/* what the loudspeaker just said, in writing: the trombone alone tells you nothing */
/* any two announcements are at least this far apart (seconds), whatever kind they are */
const PA_GAP = 150;
const paReady = () => !run || !run.paAt || (performance.now() - run.paAt) / 1000 > (run.mode === "night" ? 60 : PA_GAP);
function paBanner(text, cls, head) {
  if (run) run.paAt = performance.now();
  const old = document.getElementById("paBanner"); if (old) old.remove();
  const d = document.createElement("div"); d.id = "paBanner"; if (cls) d.className = cls; d.innerHTML = `<i>📢</i><span><small>${esc(head || "Durchsage")}</small><b>${esc(text)}</b></span>`;
  const ms = Math.max(6500, Math.min(12000, text.length * 60)); // long announcements stay long enough to read
  d.style.pointerEvents = "auto"; document.body.appendChild(d); if (typeof swipeAway === "function") swipeAway(d, () => d.remove()); // swipe or tap it away
  setTimeout(() => d.classList.add("out"), ms); setTimeout(() => d.remove(), ms + 600);
}
/* the hospital is a little absurd, every few minutes: things happen around you that nobody explains */
const ABSURD = [
  ["🛏️", "Überholt", "Ein Patient überholt dich im Bett. Mit Blaulicht. Er hupt. Woher hat das Bett eine Hupe?"],
  ["🐧", "Notaufnahme", "Ein Pinguin watschelt Richtung Radiologie. Er hat einen Überweisungsschein. Er ist korrekt ausgefüllt. Als einziger heute."],
  ["🧑‍💼", "Controlling", "Ein Mann im Anzug misst mit dem Zollstock, wie breit der Flur ist. „Da passen noch zwei Betten rein. Quer.“"],
  ["🎻", "Beruhigungsprogramm", "Im Treppenhaus spielt ein Streichquartett. Bezahlt vom Förderverein. Für die Stimmung. Gegenüber wird reanimiert."],
  ["🦆", "Hygiene", "Eine Gummiente schwimmt im Desinfektionsmittelspender. Niemand weiß, seit wann. Alle desinfizieren trotzdem."],
  ["🏆", "Auszeichnung", "Die Klinik hat einen Preis gewonnen: „Beste Wartezeit-Kommunikation“. Die Urkunde hängt im Wartezimmer. Man hat Zeit, sie zu lesen."],
  ["🤖", "Digitalisierung", "Der neue Pflegeroboter fährt gegen die Wand. Dreht um. Fährt gegen die andere Wand. Er hat mehr gekostet als die Station."],
  ["🥗", "Kantine", "Die Kantine schickt einen Boten: Das vegetarische Gericht ist heute Leberkäse. „Ohne Fleischstücke.“"],
  ["📠", "Neuigkeiten", "Das Faxgerät hat sich verliebt. In den Drucker. Es schickt ihm alle 3 Minuten ein Herz. Der Drucker antwortet mit Papierstau."],
  ["🦴", "Orthopädie", "Ein Orthopäde trägt ein Skelett unter dem Arm. „Für die Lehre.“ Das Skelett trägt einen Proteinshake."],
  ["🧘", "Wohlbefinden", "Die Personalabteilung hat einen Ruheraum eingerichtet. Er ist 1,2 m² groß. Es ist der Aufzug. Er fährt."],
  ["🎈", "Feier", "Station 3 feiert 100 Tage ohne Krankmeldung. Die Luftballons hat jemand mit Fieber aufgeblasen."],
];
function absurdTick(dt) {
  if (run.absurdT == null) run.absurdT = 150 + Math.random() * 90;
  run.absurdT -= dt;
  if (run.absurdT > 0 || toastT > 0 || !quiet(15000) || mode !== "play") return;
  run.absurdT = 240 + Math.random() * 150;
  const left = ABSURD.filter(a => !(run.absurdSeen || []).includes(a[2])); if (!left.length) return;
  const a = pick(left); (run.absurdSeen = run.absurdSeen || []).push(a[2]);
  tone(784, 0, .1, "triangle", .05); tone(1046, .12, .16, "triangle", .05); showToast(a[0], "#6a4ab8", a[1], a[2], []);
}
function missionTick(dt) {
  if (run.mode !== "mission") return;
  absurdTick(dt);
  run.announceT -= dt;
  if (run.announceT <= 0 && toastT <= 0 && quiet(25000) && paReady()) {
    run.announceT = 320 + Math.random() * 140;
    tone(660, 0, .35, "sine", .05); tone(523, .4, .5, "sine", .05);
    sfx.pa && sfx.pa(); paBanner("„" + pick(ANNOUNCE) + "“");
  }
}

// ---------- choosing a mission (or where to spend the night) ----------
const NIGHT_PLACES = [
  { k: "er", av: "🚑", color: "#7a1f1a", name: "Notaufnahme", title: "ZNA bei Nacht", tag: "Die große Karte: Wartehalle, Kabinen, Schockraum, Notfall-CT, Gipsraum, Ausnüchterung. Die Wartenden sind im Stehen eingeschlafen. Manche wachen auf." },
  { k: "ward", av: "🛏️", color: "#2d3f8f", name: "Station 5B", title: "Station bei Nacht", tag: "Zwei Ringflure, Patientenzimmer, Wäschekammer. Schlafwandler mit roten Augen, Nachtschwestern, Hildegard." }];
function showNightSelect() {
  mode = "select"; hidePopups(); let nb = null; try { nb = parseInt(localStorage.getItem(NIGHT_BEST), 10); } catch (e) {}
  $("selTitle").textContent = "Wo verbringst du die Nacht?"; $("selSub").textContent = "22:00 bis 07:30. Zwei Regeln: 1. Lass dich nicht finden (dreimal gefunden = vorbei). 2. Niemand stirbt (Reanimation verpasst = vorbei).";
  $("selList").innerHTML = NIGHT_PLACES.map(p => `<button type="button" class="sel-card" data-night="${p.k}" style="--mc:${p.color}"><span class="sel-av">${p.av}</span><span class="sel-body"><span class="sel-kind">Nachtdienst · ${esc(p.name)}</span><b>${esc(p.title)}</b><small>${esc(p.tag)}</small><span class="sel-meta"><span>⏱ 22:00 bis 07:30</span><span>👁 nicht gefunden werden</span><span>🫀 niemand stirbt</span></span>${nb >= 0 ? `<em>Rekord: ${nb} Pager-Aufgaben</em>` : ""}</span></button>`).join("");
  show("ovSelect"); $("ovSelect").scrollTop = 0;
}
function showSelect() {
  mode = "select"; hidePopups();
  $("selTitle").textContent = "Wähle deine Exit-Strategie"; $("selSub").textContent = "17:00, Dienstende. Die Klinik lässt dich nie gehen. Aber heute hast du ein Angebot, und jemand holt dich heute Abend ab. Wähle, wer. Dann hol, was verlangt wird, und sei pünktlich am Treffpunkt.";
  const recs = loadRecords();
  $("selList").innerHTML = ROUTE_ORDER.map(k => {
    const R = ROUTES[k], r = recs[k];
    const fl = R.floors, place = floorLabel(fl[fl.length - 1]), ride = R.ride[0].toUpperCase() + R.ride.slice(1);
    return `<button type="button" class="sel-card" data-k="${k}" style="--mc:${R.color}"><span class="sel-av">${R.av}</span><span class="sel-body"><span class="sel-kind">${k === "stay" ? "Einfach nur nach Hause" : "Jobangebot · " + esc(DEALS[k] ? DEALS[k].org : R.name)}${r ? ' · <i class="ok">✓ geschafft</i>' : ""}</span><b>${esc(R.title)}</b>
      <span class="sel-pick">🚘 ${k === "stay" ? "Du fährst selbst" : esc(ride) + " holt dich ab"} · <b>${fmtTime(routeDeadline(k))}</b> · ${esc(place)}</span>
      ${DEALS[k] ? `<span class="sel-deal">${esc(DEALS[k].hook)}</span>` : ""}
      <span class="sel-meta"><span>📋 Du brauchst ${esc(needList(R))}</span><span>${"★".repeat(R.stars)}${"☆".repeat(3 - R.stars)}</span></span>
      <em>${r ? `Rekord: ${r.score.toLocaleString("de-DE")} € · ${fmtTime(r.minutes)}` : "Noch nicht gespielt"}</em></span></button>`;
  }).join("");
  show("ovSelect"); $("ovSelect").scrollTop = 0;
  setTimeout(() => { const f = document.querySelector(".sel-card"); if (f) f.focus({ preventScroll: true }); }, 50);
}
$("selList").addEventListener("click", e => { const b = e.target.closest(".sel-card"); if (!b) return; sfx.tick(); if (b.dataset.night) startStory("night", null, b.dataset.night); else startStory("mission", b.dataset.k); });
$("btnSelBack").addEventListener("click", () => { mode = "title"; show("ovTitle"); });

// ---------- the intro film: a phone in your hand while the camera moves through the doctors' room ----------
function phoneHtml(ui) {
  const head = { chat: "WhatsApp", video: "● Videoanruf", slides: "PowerPoint · Pitch.pptx", voice: "Sprachnachricht · 4:12", call: "📞 Eingehender Anruf", insta: "Direktnachricht" }[ui.kind] || "";
  let body = "";
  if (ui.kind === "chat" || ui.kind === "insta") body = ui.msgs.map((m, i) => { const [who, t] = Array.isArray(m) ? m : ["them", m]; return `<p class="bub ${who === "me" ? "me" : ""}" style="--d:${.4 + i * 1.1}s">${esc(t)}</p>`; }).join("");
  else if (ui.kind === "slides") body = ui.msgs.map((t, i) => `<p class="slide" style="--d:${.3 + i * 1.3}s">${esc(t)}</p>`).join("");
  else body = `<div class="ph-face">${ui.kind === "voice" ? '<i class="wave"></i>' : esc([...ui.from][0])}</div>` + ui.msgs.map((t, i) => `<p class="ph-sub" style="--d:${.5 + i * 1.6}s">${esc(t)}</p>`).join("");
  const offer = run && run.mode === "mission" && run.route !== "stay" ? `<div class="ph-offer">💼 Jobangebot<small>Deine Chance, endlich raus aus der Klinik</small></div>` : "";
  return `<div class="phone ${ui.kind}"><div class="ph-top"><b>${esc(ui.from)}</b><small>${esc(head)}</small></div>${offer}<div class="ph-body">${body}</div></div>`;
}
function storyPhone(ui) {
  const el = $("storyPhone");
  if (!ui) { el.hidden = true; el.innerHTML = ""; return; }
  el.innerHTML = phoneHtml(ui); el.hidden = false;
  const n = ui.msgs.length, body = el.querySelector(".ph-body");
  // each new message scrolls into view, so nothing stays cut off at the bottom of the phone
  for (let i = 0; i < n; i++) setTimeout(() => { if (el.hidden) return; (ui.kind === "slides" ? sfx.paper : sfx.beep)(); setTimeout(() => { if (body) body.scrollTo({ top: body.scrollHeight, behavior: "smooth" }); }, 350); }, (ui.kind === "slides" ? 300 + i * 1300 : ui.kind === "chat" || ui.kind === "insta" ? 400 + i * 1100 : 500 + i * 1600));
}

// ---------- briefing and Mission Control share one sheet ----------
function goalWhere(g) { return floorLabel(g.lvl); }
function missionSheet(live) {
  const R = mission(), k = run.route, dl = routeDeadline(k), now = live ? run.minutes : 0, left = dl - now;
  const floors = R.floors.map((f, i) => `<span class="fl ${live && i < run.step ? "done" : live && i === run.step ? "now" : ""}">${esc(floorLabel(f))}</span>`).join('<i class="arr">→</i>');
  const goals = R.goals.map(g => { const ok = live && goalDone(g); return `<li class="${ok ? "done" : ""}"><span class="ck">${ok ? "✓" : ""}</span><span><b>${esc(g.title)}</b> · ${esc(typeof g.text === "function" ? g.text() : g.text)}<small>${esc(goalWhere(g))}</small></span></li>`; }).join("");
  const kit = Object.keys(KIT_HELP).filter(c => !live || hasItem(c)).map(c => `<li><span class="kit-ico">${ITEMS[c].emoji}</span><span><b>${esc(ITEMS[c].name)}</b> <em>${esc(KIT_HELP[c][0])}</em><small>${esc(KIT_HELP[c][1])}</small></span></li>`).join("")
    + (live ? INV_ORDER.filter(c => !KIT_HELP[c] && hasItem(c)).map(c => `<li><span class="kit-ico">${ITEMS[c].emoji}</span><span><b>${esc(ITEMS[c].name)}</b><small>${esc(ITEMS[c].desc)}</small></span></li>`).join("") : "");
  let h = `<div class="ms-head" style="--mc:${R.color}"><span class="ms-av">${R.av}</span><div><small>${esc(R.client)}</small><b>${esc(R.title)}</b><span>${esc(R.tagline)}</span></div></div>`;
  h += `<div class="ms-clock"><div><small>${live ? "Jetzt" : "Start"}</small><b>${fmtTime(now)}</b></div><div><small>Frist</small><b>${fmtTime(dl)}</b></div><div class="${left < 45 ? "warn" : ""}"><small>Noch</small><b>${fmtSpan(left)}</b></div>${live ? `<div><small>Verloren</small><b>${fmtSpan(run.lostMin || 0)}</b></div>` : ""}</div>`;
  h += `<h3>Exit-Liste ${live ? `· ${goalsDoneCount()} von ${R.goals.length}` : ""}</h3><ul class="ms-goals">${goals}</ul>`;
  h += `<h3>Dein Weg</h3><div class="ms-floors">${floors}<i class="arr">→</i><span class="fl fin">${R.av} ${esc(R.ride)}</span></div>`;
  if (live && isLastFloor()) h += `<div class="ms-boss"><span>${R.boss.av}</span><div><b>Endgegner: ${esc(R.boss.name)}</b><small>${esc(R.boss.role)}. Kein Gespräch, nur ein Kampf.</small></div></div>`;
  if (live) {
    const here = objectives().filter(o => !o.isExit && !o.route && !o.boss);
    if (here.length) h += `<h3>Hindernis hier · ${esc(floorLabel(run.idx))}</h3><ul class="ms-goals">${here.map(o => `<li class="${o.done ? "done" : ""}"><span class="ck">${o.done ? "✓" : ""}</span><span><b>${esc(o.title || "")}</b> · ${esc(o.text)}</span></li>`).join("")}</ul>`;
  }
  h += `<h3>${live ? "Deine Ausrüstung" : "Das hast du dabei"}</h3><ul class="ms-kit">${kit}</ul><p class="small">Gegenstände unten am Bildschirm antippen. Unterwegs findest du mehr: ☕ Kaffee, 🧴 Spray, 📢 Mikro, 📕 Fallbericht …</p>`;
  return h;
}
const HOW_HTML = `<ul class="legend how">
  <li><span class="ico">🎯</span><span><b>Ziel</b> · Heute holt dich jemand aus der Klinik ab. Hol alles von deiner Exit-Liste und sei vor der Frist am Treffpunkt. Am Ausgang wartet noch eine letzte Prüfung. Ein Stockwerk ist erst offen, wenn sein Hindernis erledigt ist.</span></li>
  <li><span class="ico">⏱</span><span><b>Die Uhr</b> · oben links im Pager. Eine Sekunde echte Zeit ist eine halbe Minute im Spiel (auf „Entspannt“ weniger). Das gelbe Feld darunter zeigt, wie viel Zeit bis zur Frist bleibt.</span></li>
  <li><span class="ico">⌛</span><span><b>Zeit verlierst du</b> · wenn dich jemand erwischt und vollquatscht, wenn dir jemand Extra-Arbeit aufdrückt, wenn du Anrufe annimmst, bei Reanimationen und bei den Zwischenstopps im Treppenhaus. Extra-Arbeit musst du nicht erledigen: Sie kostet sofort Zeit und Energie, fertig. Jeder Verlust blinkt rot an der Uhr.</span></li>
  <li><span class="ico">👀</span><span><b>Möglichst niemandem begegnen</b> · Dreieck über dem Kopf: weiß = ahnungslos, gelb = misstrauisch, rot = kommt auf dich zu. Schleichen, aus dem Sichtkegel bleiben, sichere Räume nutzen.</span></li>
  <li><span class="ico">📞</span><span><b>Anrufe</b> · Annehmen kostet Zeit. Ablehnen spart sie, aber dann kommt der Anrufer dich suchen.</span></li>
  <li><span class="ico">⚡</span><span><b>Energie</b> · deine einzige Leiste. Gespräche, Extra-Arbeit, Gestank, Unfälle (Ausrutschen, Autos in der Garage), Schreckmomente und verlorene Kämpfe kosten Energie, die Leiste blinkt dann rot. Bei 0 % ist Burnout. Aufladen: ☕ Kaffee, 🥫 Energydrink, 🍩 Donut, 🥤 Shake, Sofa im sicheren Raum, Wellness-Liege, im Treppenhaus durchatmen (+20 %).</span></li>
  <li><span class="ico">✗</span><span><b>Scheitern</b> · Frist verpasst: Der Job ist weg. Energie bei 0 %: Burnout, GAME OVER. Endkampf verloren: GAME OVER.</span></li></ul>`;
function beginMission() {
  initAudio(); show(null); blackout = 0; run.clockSeen = run.minutes; updateHud(); trackObjectives(); saveCheckpoint();
  typeof track === "function" && track("mission_start", { route: run.route, quick: !!run.quick }); store.set("hospital-escape-seen-" + run.route, 1); missionFlyIn(startPlaying);
}
function startPlaying() {
  mode = "play"; run.clockSeen = run.minutes; { let t = false; try { t = !!localStorage.getItem("hospital-escape-tour"); } catch (e) {} if (t) hudIntro(); }
  // played upright: one friendly nudge per session to turn the phone
  if (!document.body.classList.contains("land") && innerWidth < innerHeight && !window.__landHint) { window.__landHint = true; setTimeout(() => { if (mode !== "play") return; const h = $("hint"); h.textContent = "📱↔️ Tipp: Handy quer drehen, dann siehst du viel mehr vom Krankenhaus."; h.hidden = false; setTimeout(() => { h.hidden = true; }, 6000); }, 9000); }
  let seen = false; try { seen = !!localStorage.getItem("hospital-escape-tour"); } catch (e) {}
  if (!seen) { setTimeout(() => { if (mode === "play") startTour(); }, 600); return; } // the first time: the guided tour
  announceObjective();
}

// ---------- Mission Control (pauses the game) ----------
let mcReturn = "play";
/* the night shift has no exit list: its sheet is the two rules, where you stand, and what helps */
function nightSheet() {
  const left = Math.max(0, NIGHT_END - run.minutes), rea = run.rea && !run.rea.done;
  let h = `<div class="ms-head" style="--mc:#3a1d4a"><span class="ms-av">🕯️</span><div><small>Nachtdienst · ${esc(nightPlace())}</small><b>Überleb bis 07:30</b><span>Allein im Haus. Fast.</span></div></div>`;
  h += `<div class="ms-clock"><div><small>Jetzt</small><b>${fmtTime(run.minutes)}</b></div><div><small>Übergabe</small><b>07:30</b></div><div class="${left < 60 ? "warn" : ""}"><small>Noch</small><b>${fmtSpan(left)}</b></div></div>`;
  h += `<h3>Zwei Regeln</h3><ul class="ms-goals">`
    + `<li><span class="ck">👁</span><span><b>Lass dich nicht finden</b> · gefunden ${run.found || 0} von 3<small>Patienten mit roten Augen, Nachtschwestern, Hildegard. Beim dritten Mal ist die Nacht vorbei. Jede dritte erledigte Pager-Aufgabe streicht einen Fund. Oben im Pager: ♥ = noch eine Chance, ☠ = gefunden.</small></span></li>`
    + `<li><span class="ck">🫀</span><span><b>Niemand stirbt</b> · ${rea ? "JETZT: Reanimation läuft!" : (run.lives || 0) + " gerettet"}<small>Bei Reanimationsalarm sofort hin. Solange du reanimierst, lässt dich jeder in Ruhe.</small></span></li></ul>`;
  if (run.task) h += `<h3>Pager</h3><ul class="ms-goals"><li><span class="ck">📟</span><span><b>${esc(nightRoom(run.task.room))}</b> · ${esc(run.task.text)}<small>Noch ${Math.max(0, Math.ceil(run.task.deadline - run.minutes))} Minuten</small></span></li></ul>`;
  h += `<h3>Was hilft</h3><ul class="ms-kit"><li><span class="kit-ico">🔦</span><span><b>Lampe aus</b><small>Im Dunkeln sieht dich niemand so leicht. Mit Lampe siehst du mehr, und alle sehen dich.</small></span></li><li><span class="kit-ico">🚪</span><span><b>${esc(nightSafe())}</b><small>Dort ist es sicher. Aber nicht ewig: Wer zu lange bleibt, hört es klopfen.</small></span></li><li><span class="kit-ico">🕯️</span><span><b>Hildegard</b><small>Macht ihre Runde. Sie kommt dich holen, wenn sie dich bemerkt (nah dran oder Lampe an) oder wenn du den Pager zweimal hintereinander ablehnst. Sie bewegt sich nur, wenn du nicht hinsiehst. Hilft: hinsehen, Ruheraum, verstecken, Klemmbrett, Kaffee trinken (sie vergisst dich), Noro, Kuchen-Durchsage.</small></span></li></ul>`;
  return h;
}
function openMC() {
  if (!run || !["play", "pause"].includes(mode)) return;
  mcReturn = mode; mode = "mc"; clearInputs(); hidePopups();
  $("mcBody").innerHTML = run.mode === "night" ? nightSheet() : missionSheet(true); $("mcHowBody").innerHTML = HOW_HTML;
  $("btnMCSave").hidden = run.mode === "night";
  show("ovMC"); $("ovMC").scrollTop = 0; sfx.tick();
}
function closeMC() { if (mode !== "mc") return; if (mcReturn === "pause") { mode = "pause"; show("ovPause"); } else { show(null); mode = "play"; } }
$("btnMCClose").addEventListener("click", closeMC);
$("btnMCSave").addEventListener("click", () => { saveCheckpoint(); $("btnMCSave").lastElementChild.textContent = "✓"; setTimeout(() => { $("btnMCSave").lastElementChild.textContent = "💾"; }, 1500); });
$("mcBody").addEventListener("click", ev => { if (ev.target.closest(".task-x")) setTimeout(() => { $("mcBody").innerHTML = missionSheet(true); }, 50); });
onTap($("btnMC"), openMC);

// ---------- failing ----------
function missionFailed() {
  if (run.routeFailed) return;
  run.routeFailed = run.route; const R = mission(); typeof track === "function" && track("mission_fail", { route: run.route, minutes: Math.round(run.minutes) });
  hidePopups(); clearInputs(); endCall(); mode = "over";
  $("endEyebrow").textContent = `${R.av} ${R.name} · ${fmtTime(run.minutes)}`; $("endTitle").textContent = "Zu spät";
  $("endText").textContent = R.failText;
  $("endTicker").hidden = false; $("endTicker").innerHTML = `<b>EILMELDUNG</b><span>${esc(R.failTicker)}</span>`;
  fillStats(); $("endScore").hidden = true; $("endRank").textContent = "Mission gescheitert";
  $("endBest").hidden = false; $("endBest").textContent = `Frist war ${fmtTime(routeDeadline(run.route))}. Du hast ${fmtSpan(run.lostMin || 0)} durch Gespräche, Anrufe und Extra-Arbeit verloren.`;
  $("btnAgain").firstElementChild.textContent = "Nochmal versuchen"; $("btnShare").hidden = true; $("btnNightNow").hidden = true; clearCheckpoint();
  showGameOverCard(`Zu spät: Die Frist war ${fmtTime(routeDeadline(run.route))}.`, `${R.ride[0].toUpperCase() + R.ride.slice(1)} ist ohne dich weg. Zeit verlierst du durch Gespräche, Anrufe, Extra-Arbeit und Zwischenstopps im Treppenhaus.`);
}

// ---------- the guided tour: points at the real controls, with animated gestures ----------
const TOUR = [
  { el: "moveBase", t: "Laufen", d: "Daumen hier aufsetzen und ziehen. Nur ein bisschen ziehen = schleichen (leise, schwer zu bemerken).", g: "drag" },
  { el: "touch", rect: () => ({ left: innerWidth * .5, top: innerHeight * .35, width: innerWidth * .4, height: innerHeight * .25 }), t: "Umsehen", d: "Überall sonst wischen, um dich umzusehen.", g: "swipe" },
  { el: "btnSprint", t: "Rennen", d: "Gedrückt halten = rennen. Der grüne Ring ist deine Puste: Nach etwa 5 Sekunden bist du außer Atem und musst erst verschnaufen. Kaffee füllt die Puste und du wirst 20 Sekunden lang nicht müde.", g: "tap" },
  { el: "btnAct", t: "Aktion", d: "Benutzen: Türen, Gegenstände, Leute ansprechen. Der Knopf zeigt, was gerade geht.", g: "tap" },
  { el: "inv", t: "Deine Tricks", d: "🥼 Kittel aus = Personal erkennt dich nicht. ✏️ Kuli werfen = Ablenkung. 📱 Fake-Telefonat = Personal dreht ab. 😷 Noro-Maske = alle halten Abstand. Antippen zum Benutzen.", g: "tap" },
  { el: "hudClock", t: "Die Uhr", d: "Die Spielzeit läuft. Jeder Zeitverlust (Gespräche, Anrufe, Extra-Arbeit) blinkt hier rot.", g: "none" },
  { el: "chipRoute", t: "Deine Frist", d: "So viel Zeit bleibt, bis du abgeholt wirst. Und wie viel von deiner Exit-Liste du schon hast.", g: "none" },
  { el: "energyBox", t: "Energie", d: "Deine einzige Leiste. Gespräche, Extra-Arbeit und Schreck kosten Energie, sie blinkt dann. Unter 25 % blinkt sie rot. Bei 0 %: Burnout, Game over. Aufladen mit Kaffee, Donuts, Sofa im sicheren Raum.", g: "none" },
  { el: "chipStealth", t: "Werde ich gesehen?", d: "UNBEMERKT, VERDACHT, ENTDECKT. Das Dreieck über den Köpfen zeigt dasselbe: weiß, gelb, rot.", g: "none" },
  { el: "edgeDemo", rect: () => ({ left: 6, top: innerHeight * .3, width: innerWidth - 12, height: innerHeight * .3 }), t: "Werde ich gesehen?", d: "Das Dreieck über den Köpfen: weiß = ahnungslos, gelb = misstrauisch, rot = kommt auf dich zu. Der Bildschirmrand leuchtet dann gelb oder rot.", g: "none", portrait: true },
  { el: "mission", t: "Was jetzt?", d: "Dein aktuelles Ziel, wie es geht und wie weit es weg ist. Am Boden zeigen kleine Pfeile den Weg.", g: "none" },
  { el: "mini", t: "Radar", d: "Rote Punkte = jemand hat dich bemerkt. Antippen = großer Lageplan.", g: "tap" },
  { el: "btnMC", t: "Mission Control", d: "Pausiert das Spiel: Geschichte, Frist, Checkliste, Ausrüstung. Und Speichern.", g: "tap" },
];
const TOUR_NIGHT = [
  { el: "touch", rect: () => ({ left: innerWidth * .1, top: innerHeight * .3, width: innerWidth * .8, height: innerHeight * .3 }), t: "Nachtdienst: zwei Regeln", d: "1. Lass dich nicht finden. Dreimal gefunden, und die Nacht ist vorbei. 2. Niemand stirbt. Kommt ein Reanimationsalarm, rennst du hin. Verpasst du ihn, ist die Nacht auch vorbei.", g: "none" },
  TOUR[0], TOUR[1], TOUR[2],
  { el: "btnAct", t: "Aktion", d: "Türen, Gegenstände, Verstecke. In Wäschewagen und hinter Vorhängen bist du unsichtbar. Der Knopf zeigt, was gerade geht.", g: "tap" },
  { el: "chipLamp", t: "Lampe", d: "Im Dunkeln erscheint hier die Lampe. Mit Lampe siehst du mehr. Und alle sehen dich.", g: "tap" },
  { el: "energyBox", t: "Energie", d: "Schreck, Rennen und verpasste Pager kosten Energie. Bei 0 % schläfst du ein. Im sicheren Raum lädst du auf.", g: "none" },
  { el: "hudNerves", t: "Gefunden", d: "♥ ♥ ♥ sind deine drei Chancen. Jedes Mal, wenn dich jemand findet, wird ein Herz zum Totenkopf ☠. Beim dritten ist die Nacht vorbei.", g: "none" },
  { el: "touch", rect: () => ({ left: innerWidth * .1, top: innerHeight * .3, width: innerWidth * .8, height: innerHeight * .3 }), t: "Der Pager", d: "Der Pager schickt dich in Zimmer. Annehmen oder ablehnen. Zweimal abgelehnt, und die Nachtschwester holt dich persönlich. Jede dritte erledigte Aufgabe streicht einen Fund.", g: "none" },
  { el: "mission", t: "Was jetzt?", d: "Dein Ziel und wie oft du schon gefunden wurdest. Tipp auf den Pager oben links: Er wird klein und gibt den Blick frei.", g: "none" },
  { el: "btnMC", t: "Mission Control", d: "Pausiert: die Regeln, die Uhrzeit, der aktuelle Pager-Auftrag, was gegen Hildegard hilft.", g: "tap" },
];
let tour = null;
function startTour(steps) {
  if (mode !== "play") return; tour = { i: 0, steps: Array.isArray(steps) ? steps : TOUR, night: steps === TOUR_NIGHT }; mode = "tour"; clearInputs(); hidePopups();
  const ov = document.createElement("div"); ov.id = "tour";
  ov.innerHTML = `<div class="tr-ring"></div><div class="tr-hand">👆</div><div class="tr-card"><small></small><b></b><p></p><div class="tr-btns"><button type="button" class="tr-skip">Überspringen</button><button type="button" class="tr-next">Weiter</button></div></div>`;
  document.body.appendChild(ov);
  ov.querySelector(".tr-next").addEventListener("click", () => { tour.i++; tour.i >= tour.steps.length ? endTour() : tourStep(); });
  ov.querySelector(".tr-skip").addEventListener("click", endTour);
  tourStep();
}
function tourStep() {
  const s = tour.steps[tour.i], ov = $("tour"), el = $(s.el);
  if ((s.portrait && document.body.classList.contains("land")) || (!s.rect && (!el || el.hidden || !el.getBoundingClientRect().width))) { tour.i++; return tour.i >= tour.steps.length ? endTour() : tourStep(); } // not on screen in this layout
  const r = s.rect ? s.rect() : el && !el.hidden ? el.getBoundingClientRect() : { left: innerWidth / 2 - 40, top: innerHeight / 2 - 40, width: 80, height: 80 };
  const ring = ov.querySelector(".tr-ring"), pad = 6;
  Object.assign(ring.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
  const hand = ov.querySelector(".tr-hand"); hand.className = "tr-hand " + s.g; hand.hidden = s.g === "none";
  Object.assign(hand.style, { left: r.left + r.width / 2 + "px", top: r.top + r.height / 2 + "px" });
  const card = ov.querySelector(".tr-card"); card.querySelector("small").textContent = `So geht's · ${tour.i + 1} von ${tour.steps.length}`; card.querySelector("b").textContent = s.t; card.querySelector("p").textContent = s.d;
  card.classList.toggle("top", r.top > innerHeight * .55); ov.querySelector(".tr-next").textContent = tour.i === tour.steps.length - 1 ? "Los geht's!" : "Weiter"; sfx.tick();
}
function endTour() { setTimeout(() => typeof hudIntro === "function" && hudIntro(), 50); const ov = $("tour"); if (ov) ov.remove(); const night = tour && tour.night; tour = null; try { localStorage.setItem(night ? "hospital-escape-tour-night" : "hospital-escape-tour", "1"); } catch (e) {} if (mode === "tour") { mode = "play"; run.clockSeen = run.minutes; } }
