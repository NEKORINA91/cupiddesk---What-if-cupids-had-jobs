// Desktop, windows and screens.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NOTICE = "Fictional parody game · not real advice · not affiliated with any company";

const WIN = {
  cupiddesk: { t: "Cupiddesk", i: "💘", w: 940, h: 620 },
  chart:     { t: "Heart status", i: "🥧", w: 270, h: null, right: true },
  mailbox:   { t: "NoFlight Mail", i: "✉️", w: 700, h: 580 },
  browser:   { t: "Browser", i: "🌐", w: 580, h: 520 },
  shop:      { t: "Cupid Shop", i: "🛍️", w: 420, h: null },
  overtime:  { t: "Notice from the Goddess", i: "💸", w: 300, h: null, right: true, y: 250 },
  trash:     { t: "Trash", i: "🗑️", w: 340, h: null },
  about:     { t: "About Cupid OS", i: "ℹ️", w: 520, h: null }
};
let ui = { open: [], pos: {}, z: 10, sel: null, tab: "queue", mailSel: null, search: null, booted: false, last: Date.now(), page: null, article: 0, job: null, folder: "inbox", sentSel: null, compose: null, seenCards: {}, chatSeen: {}, chatJump: false };

/* ---------- small helpers ---------- */
function fmt(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
const AVATARS = ["🐰", "🐻", "🦊", "🐱", "🐸", "🐼", "🐨", "🐯", "🐹", "🦄", "🐧", "🦔"];
function avatar(name) { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return name.startsWith("Coo") ? "🐦" : AVATARS[h % AVATARS.length]; }
function stars(r) { const full = Math.round(r); return "★".repeat(full) + "☆".repeat(5 - full); }

function toast(msg, kind) {
  const t = document.createElement("div"); t.className = "toast " + (kind || ""); t.textContent = msg;
  t.style.top = (14 + document.querySelectorAll(".toast").length * 50) + "px";
  document.body.appendChild(t); setTimeout(() => t.classList.add("out"), 2400); setTimeout(() => t.remove(), 2800);
}
// Achievement popup: slides in on the side, stays a moment, then slowly fades away.
function achPop(t) {
  let box = document.getElementById("ach-stack");
  if (!box) { box = document.createElement("div"); box.id = "ach-stack"; document.body.appendChild(box); }
  const p = document.createElement("div"); p.className = "ach";
  p.innerHTML = `<span class="ach-e">${t.e}</span><div><small>🏆 Achievement unlocked</small><b>${esc(t.name)}</b><span class="d">${esc(t.desc)}</span></div>`;
  box.appendChild(p);
  setTimeout(() => p.classList.add("out"), 4500);
  setTimeout(() => p.remove(), 7200);
}
function mailPop(m) {
  const p = document.createElement("button"); p.className = "pop";
  p.innerHTML = `<span class="pop-i">${(PARTIES[m.party] || PARTIES.other).e}</span><span><b>${esc(m.from)}</b><br>${esc(m.subject)}</span>`;
  p.onclick = () => { ui.mailSel = m.key; readMail(m.key); openWin("mailbox"); render(); p.remove(); };
  document.body.appendChild(p); setTimeout(() => p.remove(), 9000);
}
// The pigeon carrying a LoveNote. Tap it 4 times and it goes poof (and so does the LoveNote).
function flyPigeon(n) {
  const p = document.createElement("div"); p.className = "pigeon";
  p.innerHTML = `<span class="bird">${pigeonSvg()}</span>`;
  p.style.top = (60 + Math.random() * 140) + "px";
  p.style.animationDuration = PIGEON_SECONDS + "s";
  let taps = 0;
  p.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    if (p.classList.contains("poof")) return;
    if (n.special) { p.classList.remove("hit"); void p.offsetWidth; p.classList.add("hit"); toast("🛡️ This pigeon has important business."); return; }
    taps++;
    beep([[300 + taps * 90, .06]], "square");
    p.classList.remove("hit"); void p.offsetWidth; p.classList.add("hit");
    if (taps >= PIGEON_TAPS && poofPigeon(n.id)) {
      const r = p.getBoundingClientRect();
      p.classList.add("poof"); p.style.left = r.left + "px"; p.style.animation = "none";
      p.innerHTML = `<span class="puff"></span><span class="feather f1">${featherSvg()}</span><span class="feather f2">${featherSvg()}</span><span class="feather f3">${featherSvg()}</span><span class="feather f4">${featherSvg()}</span>`;
      beep([[880, .05], [440, .08], [220, .2]], "sawtooth");
      setTimeout(() => p.remove(), 1400);
      toast("🪶 Poof. " + n.num + " will never arrive.");
      render(); flushEvents();
    }
  });
  document.body.appendChild(p);
  setTimeout(() => { if (!p.classList.contains("poof")) p.remove(); }, PIGEON_SECONDS * 1000 + 100);
  // sometimes the virus goes after the pigeon
  if (game.virus && !n.special && Math.random() < VIRUS_ATTACK_CHANCE) {
    setTimeout(() => {
      const v = document.getElementById("virus");
      if (!v || v.classList.contains("caged") || p.classList.contains("poof") || !p.isConnected) return;
      const r = p.getBoundingClientRect();
      const lead = (window.innerWidth + 150) / PIGEON_SECONDS * 0.6; // aim where the pigeon will be
      v.classList.add("attack"); v.style.left = (r.left + 20 + lead) + "px"; v.style.top = (r.top + 10) + "px";
      setTimeout(() => {
        v.classList.remove("attack");
        if (!p.isConnected || p.classList.contains("poof") || !virusEatPigeon(n.id)) return;
        const rr = p.getBoundingClientRect();
        p.classList.add("poof"); p.style.left = rr.left + "px"; p.style.animation = "none";
        p.innerHTML = `<span class="puff"></span><span class="feather f1">${featherSvg()}</span><span class="feather f2">${featherSvg()}</span><span class="feather f3">${featherSvg()}</span>`;
        setTimeout(() => p.remove(), 1400);
        beep([[200, .08], [150, .2]], "sawtooth");
        toast("🦠 The virus attacked a pigeon! " + n.num + " is lost.", "bad");
        render();
      }, 650);
    }, 1500);
  }
}

/* ---------- tiny sound effects (Web Audio, no files) ---------- */
let actx = null;
function beep(notes, type) {
  if (!game.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    notes.forEach(([f, d]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.8;
    });
  } catch (e) { /* no audio */ }
}
const SFX = {
  arrive: () => beep([[660, .12], [880, .14]], "triangle"),
  good: () => beep([[784, .1], [1047, .16]]),
  bad: () => beep([[220, .18], [180, .22]], "square"),
  closed: () => beep([[523, .1], [659, .1], [784, .1], [1047, .25]], "triangle"),
  broken: () => beep([[392, .2], [330, .2], [262, .35]], "sawtooth"),
  mail: () => beep([[988, .08], [1319, .12]]),
  trophy: () => beep([[880, .1], [1175, .1], [1568, .25]], "triangle"),
  crash: () => {
    if (!game.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const len = actx.sampleRate * 0.9, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = actx.createBufferSource(), g = actx.createGain(); g.gain.value = 0.25;
      src.buffer = buf; src.connect(g); g.connect(actx.destination); src.start();
    } catch (e) {}
  },
  ending: () => beep([[392, .3], [523, .3], [659, .3], [784, .6]], "triangle"),
  shiftEnd: () => beep([[523, .15], [659, .15], [784, .15], [1047, .4]], "triangle")
};

function flushEvents() {
  let again = false;
  takeEvents().forEach((e) => {
    if (e.type === "trophy") { achPop(e.data); SFX.trophy(); }
    if (e.type === "timeover") { openWin("overtime"); again = true; }
    if (e.type === "ending" && ENDINGS[e.data].clipped) { showBroken(e.data); }
    if (e.type === "ending") { closeWin("overtime"); again = true; }
    if (SFX[e.type]) SFX[e.type]();
    if (e.type === "arrive") flyPigeon(e.data);
    if (e.type === "wing") toast("🪽 Spare wing used! " + e.data.num + " was saved.", "ok");
    if (e.type === "landed") toast((e.data.emergency ? "🚨 EMERGENCY LoveNote: " : "💌 " + e.data.num + " landed: ") + e.data.title, e.data.emergency ? "bad" : "");
    if (e.type === "landed" && e.data.emergency) beep([[880, .15], [660, .15], [880, .15], [660, .2]], "square");
    if (e.type === "mail") mailPop(e.data);
    if (e.type === "closed") toast(RESOLUTION[e.data.resolution].e + " " + e.data.num + ": " + RESOLUTION[e.data.resolution].label + " (" + (e.data.points >= 0 ? "+" : "") + e.data.points + ")", "ok");
    if (e.type === "broken") toast(RESOLUTION[e.data.resolution].e + " " + e.data.num + ": " + RESOLUTION[e.data.resolution].label + " (" + e.data.points + ")", "bad");
  });
  if (again) render();
}

/* ---------- Clipped Wings: the broken-screen ending ---------- */
function showBroken(key) {
  const e = ENDINGS[key], cx = 52 + Math.random() * 10, cy = 38 + Math.random() * 10;
  let lines = "";
  for (let i = 0; i < 14; i++) { // cracks shooting out from the impact point
    let a = (i / 14) * Math.PI * 2 + Math.random() * 0.3, x = cx, y = cy, pts = `${x},${y}`;
    for (let j = 0; j < 5; j++) { const len = 6 + Math.random() * 14; a += (Math.random() - 0.5) * 0.5; x += Math.cos(a) * len; y += Math.sin(a) * len; pts += ` ${x.toFixed(1)},${y.toFixed(1)}`; }
    lines += `<polyline points="${pts}"/>`;
  }
  for (let r = 1; r <= 3; r++) { // rings of shards around it
    let pts = ""; for (let k = 0; k <= 14; k++) { const a = (k / 14) * Math.PI * 2, rr = r * (5 + Math.random() * 3); pts += `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)} `; }
    lines += `<polyline points="${pts}" class="ring"/>`;
  }
  document.querySelectorAll(".toast,.pop,.pigeon").forEach((t) => t.remove());
  const o = document.createElement("div"); o.className = "broken";
  o.innerHTML = `<svg class="cracks" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
    <div class="broken-card"><div class="glitch" data-t="CLIPPED WINGS">CLIPPED WINGS</div><div class="b-sub">${e.e} ${esc(e.title)}</div>
    <div class="b-count">One of ${Object.keys(ENDINGS).length} endings achieved · ${endingsFound()} found so far</div><button class="btn primary big">Continue</button></div>`;
  o.querySelector("button").onclick = () => o.remove();
  document.body.appendChild(o);
  SFX.crash();
}

/* ---------- windows ---------- */
function openWin(id) {
  const w = WIN[id], desk = $("#desktop");
  const dw = desk ? desk.clientWidth : window.innerWidth, dh = desk ? desk.clientHeight : window.innerHeight - 48;
  if (!ui.open.includes(id)) ui.open.push(id);
  if (!ui.pos[id]) {
    const n = ui.open.length;
    // open new windows just to the right of the desktop icons (which may wrap into 2 columns)
    const ic = document.getElementById("icons"), icRight = ic && window.innerWidth > 760 ? ic.getBoundingClientRect().right : 0;
    const left = Math.round(icRight ? icRight + 10 : 100);
    const sidePanel = id === "cupiddesk" && dw >= 1100 ? 284 : 0; // leave room for Heart status on the right
    const width = Math.min(w.w, dw - 20, w.right ? w.w : Math.max(360, dw - left - 10 - sidePanel));
    const x = w.right ? Math.max(10, dw - width - 14) : Math.max(10, Math.min(left + (n - 1) * 18, dw - width - 10));
    const height = id === "cupiddesk" ? Math.min(780, dh - 28) : w.h ? Math.min(w.h, dh - 40) : null;
    ui.pos[id] = { x, y: w.y != null ? Math.min(w.y, Math.max(10, dh - 280)) : id === "cupiddesk" ? 12 : 14 + (w.right ? 0 : n * 10), w: width, h: height, z: 0 };
  }
  ui.pos[id].z = ++ui.z;
}
function closeWin(id) { ui.open = ui.open.filter((x) => x !== id); }
/* ---------- Cupiddesk app ---------- */
const STATE_LABEL = { New: "New", Pending: "In progress", Escalated: "With the Psyche Squad", Closed: "Closed" };

function head() {
  const d = shiftDef(), s = game.shift, running = s && (s.status === "running" || s.status === "timeover");
  const pts = s && s.points != null ? s.points : 0, pct = Math.max(0, Math.min(100, pts / d.goal * 100));
  const r = rating();
  return `<div class="cd-head">
    <div class="brand">${appTile("cupiddesk", 40)}<div><b>Cupiddesk</b><small>${esc(game.cupid.name)} · ${esc(game.cupid.id)}</small></div></div>
    <div class="hd-shift"><small>Day ${Math.min(game.day, DAYS.length)} of ${DAYS.length}</small><b>${running ? `🕘 <span data-hour>${gameHour()}</span>` : esc(d.title.split(": ")[1] || d.title)}</b></div>
    ${running ? `<div class="hd-goal"><div class="row sb"><small>Today's points</small><small><b>${pts}</b> / ${d.goal}</small></div><div class="bar goal"><i style="width:${pct}%"></i></div><div class="bar day"><i data-daybar></i></div></div>` : '<div class="hd-goal"></div>'}
    <div class="hd-rate" title="Cupid rating (last 20 LoveNotes)"><small>🪙 ${game.coins} · Rating</small><span class="stars">${r ? stars(r) : "☆☆☆☆☆"}</span></div>
    ${running && s.status === "running" ? `<button class="btn ghost sm" data-act="pause">${game.paused ? "▶ Resume" : "⏸ Pause"}</button>` : ""}
  </div>`;
}

function welcomeView() {
  return `<div class="center-screen"><div class="badge-card">
    <div class="bc-top"><span>CUPIDDESK</span><span>STAFF BADGE</span></div>
    <div class="bc-photo">🏹</div>
    <h2>Welcome, new Cupid</h2>
    <p class="muted">The Love Goddess needs more Cupids. Seven days, 9 to 5, mending hearts. Write a name for your badge (or don't, Rookie).</p>
    <input id="w-name" maxlength="20" placeholder="Rookie Cupid" data-keep autocomplete="off">
    <button class="btn primary big" data-act="clockin">Clock in 💘</button>
    <p class="tiny">${esc(NOTICE)}. Saved only in this browser.</p>
  </div></div>`;
}

function shiftCard() {
  const d = shiftDef(), u = d.unlock;
  const feat = (on, t) => `<span class="feat${on ? " on" : ""}">${on ? "✓" : "🔒"} ${t}</span>`;
  return `<div class="center-screen"><div class="shift-card">
    <div class="kicker">Day ${game.day} of ${DAYS.length}</div>
    <h1>${esc(d.title)}</h1>
    <p>${esc(d.intro)}</p>
    <div class="sc-stats"><div><b>9–5</b><small>${DAY_MINUTES} real minutes</small></div><div><b>${d.goal}</b><small>points for a good day</small></div><div><b>🪙 ${game.coins}</b><small>Heartcoins</small></div></div>
    <div class="feats">${feat(true, "Chat & mend")}${feat(u.triage, "Triage")}${feat(u.requests, "Requests")}${feat(u.l2, "Psyche Squad backup")}</div>
    <button class="btn primary big" data-act="start">Clock in for Day ${game.day}</button>
    <details class="howto"><summary>How to play</summary><ol>
      <li>Pigeons drop LoveNotes in your queue all day. <b>LNI</b> = Incident (something went wrong), <b>LNR</b> = Request (someone wants something).</li>
      <li>Pick one up. Its Heartbreak Timer starts. Near-break notes have the least time.</li>
      <li>Ask for details, then choose replies that fit the problem. Good replies raise <b>Calm</b>. Patch at ${CALM_TO_PATCH}%, mend at ${CALM_TO_MEND}%.</li>
      ${u.triage ? "<li>Set the Category and Heart condition before closing for bonus points.</li>" : ""}
      ${u.requests ? "<li>Requests: send fair ones to the Psyche Squad, decline impossible ones.</li>" : ""}
      ${u.l2 ? "<li>Stuck? Escalate an incident to the Psyche Squad, the Cupids' mythical backup team.</li>" : ""}
      <li>Check your <b>NoFlight</b> mail. You can reply, and you can <b>forward</b> mail to people. What you forward, and to whom, decides how your week ends. Don't spam.</li>
      <li>Keys 1 to 4 send replies. D asks for details.</li>
    </ol></details>
  </div></div>`;
}

function reportView() {
  const r = game.shift.report, last = isLastDay();
  return `<div class="center-screen"><div class="shift-card report">
    <div class="kicker">Clocked out · Day ${game.day} report</div>
    <h1>${esc(r.title)}</h1>
    <div class="grade g-${r.grade}">${r.grade}</div>
    <p class="big-num"><b>${r.points}</b> / ${r.goal} points · earned 🪙 ${r.earned}</p>
    <table class="rtable"><tr><th>LoveNote</th><th>Result</th><th>Pts</th></tr>
      ${r.rows.map((x) => `<tr><td><span class="num">${esc(x.num)}</span> ${esc(x.title)}</td><td>${RESOLUTION[x.res].e} ${esc(RESOLUTION[x.res].label)}</td><td class="${x.points < 0 ? "neg" : "pos"}">${x.points > 0 ? "+" : ""}${x.points}</td></tr>`).join("")}
    </table>
    <p class="muted tiny">You can still read and forward NoFlight mail before the next day.</p>
    <div class="row center"><button class="btn primary big" data-act="next">${last ? "Clock out for good…" : "Go home, sleep, Day " + (game.day + 1) + " →"}</button></div>
  </div></div>`;
}

function endingView() {
  const e = ENDINGS[game.ending], st = game.story.stats;
  return `<div class="center-screen"><div class="shift-card ending">
    <div class="kicker">The end</div>
    <div class="ending-e">${e.e}</div>
    <h1>${esc(e.title)}</h1>
    <p>${esc(e.body)}</p>
    <div class="sc-stats"><div><b>${game.totals.mended}</b><small>hearts mended</small></div><div><b>${game.totals.points}</b><small>total points</small></div><div><b>${game.history.length}</b><small>days worked</small></div></div>
    <p class="muted tiny">Evidence to the angel: ${st.evidence} · Help to the pigeons: ${st.support} · Reports to the Goddess: ${st.loyal}</p>
    <p class="muted tiny">Endings found: ${endingsFound()} of ${Object.keys(ENDINGS).length}. See them all in Browser → 🏆 My Achievements.</p>
    <button class="btn primary big" data-act="newgame">Start a new week</button>
  </div></div>`;
}

function listCard(n) {
  const sel = ui.sel === n.id, pr = n.emergency ? "🚨 EMERGENCY" : n.special ? "🐦 ???" : n.triage.sev ? PRIORITY[n.triage.sev].short : "?";
  const fresh = !ui.seenCards[n.id]; ui.seenCards[n.id] = 1;
  return `<button class="lcard st-${n.state}${sel ? " sel" : ""}${n.story ? " story" : ""}${n.emergency && n.state !== "Closed" ? " emergency" : ""}${fresh ? " fresh" : ""}" data-act="select" data-id="${n.id}">
    <div class="row sb"><span class="num">${esc(n.num)}</span><span class="pchip p${n.emergency ? "1 emg" : n.special ? 0 : n.triage.sev || 0}">${pr}</span></div>
    <div class="lc-title">${esc(n.title)}</div>
    <div class="row sb lc-meta"><span>${n.special ? "🐦" : avatar(n.from)} ${esc(n.from.split(" ")[0])}</span>
      ${n.state === "Pending" && !n.special ? `<span class="mini-timer" data-timer="${n.id}"></span>` : n.state === "Closed" ? `<span>${RESOLUTION[n.resolution].e}</span>` : n.state === "Escalated" ? "<span>🦋</span>" : '<span class="dot-new"></span>'}</div>
  </button>`;
}

function listPane() {
  const all = shiftNotes().slice().reverse();
  const tabs = [["queue", "New", (n) => n.state === "New"], ["mine", "Mine", (n) => n.state === "Pending"], ["l2", "Psyche", (n) => n.state === "Escalated"], ["done", "Done", (n) => n.state === "Closed"]];
  const cur = tabs.find((t) => t[0] === ui.tab) || tabs[0];
  const list = all.filter(cur[2]);
  return `<div class="cd-list">
    <div class="tabs">${tabs.map((t) => { const c = all.filter(t[2]).length; return `<button class="tab${t[0] === cur[0] ? " on" : ""}" data-act="tab" data-t="${t[0]}">${t[1]}${c ? `<span class="tc">${c}</span>` : ""}</button>`; }).join("")}</div>
    <div class="lscroll" data-scroll="list">${list.map(listCard).join("") || `<div class="empty-s">${cur[0] === "queue" ? "🕊️ Waiting for pigeons..." : "Nothing here"}</div>`}</div>
    <div class="incoming">${deskOpen() ? "🕊️ Pigeons are flying in all day" : "🌙 No more LoveNotes today. Almost 5 PM!"}</div>
  </div>`;
}

function chatHtml(n) {
  const seen = ui.chatSeen[n.id] || 0; ui.chatSeen[n.id] = n.chat.length;
  return n.chat.map((m, i) => {
    const me = m.who === "cupid", l2 = m.who === "l2";
    const name = me ? "You" : l2 ? L2_NAME : n.from;
    const av = me ? "💘" : l2 ? L2_E : n.special ? "🐦" : avatar(n.from);
    return `<div class="msg-row${me ? " me" : ""}${l2 ? " l2" : ""}${i >= seen && seen ? " fresh" : ""}"><span class="av">${av}</span><div><div class="who">${esc(name)}</div><div class="bubble">${esc(m.text)}</div></div></div>`;
  }).join("");
}

function fieldsHtml(n) {
  if (n.special) return `<div class="fields"><label><small>Type</small><span>❓ Unknown</span></label><label><small>Category</small><span class="muted">Doesn't fit any</span></label><label><small>Heart condition</small><span class="muted">???</span></label><label><small>Sender</small><span>🐦 ${esc(n.from)}</span></label></div>`;
  const editable = n.state === "Pending" && feature("triage");
  const catSel = editable ? `<select data-act-change="cat" data-id="${n.id}"><option value="">Choose...</option>${Object.keys(CATS).map((k) => `<option value="${k}"${n.triage.cat === k ? " selected" : ""}>${CATS[k].e} ${CATS[k].label}</option>`).join("")}</select>`
    : n.triage.cat ? `<span>${CATS[n.triage.cat].e} ${CATS[n.triage.cat].label}</span>` : `<span class="muted">Not set</span>`;
  const sevSel = editable ? `<select data-act-change="sev" data-id="${n.id}"><option value="">Choose...</option>${[1, 2, 3].map((p) => `<option value="${p}"${n.triage.sev === p ? " selected" : ""}>${PRIORITY[p].e} ${PRIORITY[p].label}</option>`).join("")}</select>`
    : n.triage.sev ? `<span>${PRIORITY[n.triage.sev].e} ${PRIORITY[n.triage.sev].label}</span>` : `<span class="muted">Not set</span>`;
  return `<div class="fields">
    <label><small>Type</small><span>${n.type === "incident" ? "🔧 Incident" : "📦 Request"}</span></label>
    <label><small>Category</small>${catSel}</label>
    <label><small>Heart condition</small>${sevSel}</label>
    <label><small>Sender</small><span>${avatar(n.from)} ${esc(n.from)}</span></label>
  </div>`;
}

function detailPane() {
  const n = ui.sel ? getNote(ui.sel) : null;
  if (!n || n.old) {
    const c = countStates();
    return `<div class="cd-detail empty-detail"><div class="big-e">💌</div><h3>Select a LoveNote</h3><p class="muted">${c.New ? `${c.New} waiting in the queue.` : "The pigeons are on their way."}</p></div>`;
  }
  let body = "";
  if (n.state === "New") {
    body = `<div class="preview"><div class="bubble big">${esc(n.text)}</div></div>
      <button class="btn primary big" data-act="pickup">Pick up LoveNote</button>
      <p class="muted tiny center">${n.special ? "This one looks... different." : "Picking up starts the Heartbreak Timer."}</p>`;
  } else if (n.state === "Pending" && n.special === "pigeon") {
    const c = PIGEON_NOTE.choices;
    body = `<div class="chat" id="chat">${chatHtml(n)}</div>
      <div class="composer story-choices"><small class="muted">How do you answer?</small><div class="opts one">
        <button class="opt" data-act="pchoice" data-c="accept">🤝 ${esc(c.accept)}</button>
        ${n.askedWhy ? "" : `<button class="opt" data-act="pchoice" data-c="why">❓ ${esc(c.why)}</button>`}
        <button class="opt" data-act="pchoice" data-c="refuse">🙅 ${esc(c.refuse)}</button></div></div>`;
  } else if (n.state === "Pending") {
    const req = n.type === "request", u = shiftDef().unlock;
    const triageMissing = feature("triage") && !triageDone(n);
    body = `<div class="meters">
        <div class="meter-box"><div class="row sb"><small>💔 Heartbreak Timer</small><b class="timer" data-timer="${n.id}"></b></div><div class="bar time"><i data-tbar="${n.id}"></i></div></div>
        <div class="meter-box"><div class="row sb"><small>😌 Calm</small><b>${n.calm}%</b></div><div class="bar calm"><i style="width:${n.calm}%"></i><span class="mark" style="left:${CALM_TO_PATCH}%" title="Patch"></span><span class="mark" style="left:${CALM_TO_MEND}%" title="Mend"></span></div></div>
      </div>
      <div class="chat" id="chat">${chatHtml(n)}</div>
      <div class="composer">
        <div class="row sb"><small class="muted">Choose a reply</small>${n.asked ? "" : `<button class="btn soft sm" data-act="ask">🔎 Ask for details <kbd>D</kbd></button>`}</div>
        <div class="opts">${n.options.map((o, i) => `<button class="opt" data-act="reply" data-i="${i}"><kbd>${i + 1}</kbd>${esc(o.text)}</button>`).join("")}</div>
      </div>
      ${triageMissing ? `<p class="hint">Set Category and Heart condition above before closing.</p>` : ""}
      <div class="actions">
        ${req ? "" : `<button class="btn primary" data-act="close" data-how="mend"${n.calm < CALM_TO_MEND ? " disabled" : ""}>💘 Mend heart${n.calm < CALM_TO_MEND ? ` <small>${CALM_TO_MEND}%</small>` : ""}</button>
        <button class="btn soft" data-act="close" data-how="patch"${n.calm < CALM_TO_PATCH ? " disabled" : ""}>🩹 Patch${n.calm < CALM_TO_PATCH ? ` <small>${CALM_TO_PATCH}%</small>` : ""}</button>`}
        ${req ? `<button class="btn primary" data-act="close" data-how="l2">🦋 Send to the Psyche Squad</button>` : u.l2 ? `<button class="btn soft" data-act="close" data-how="l2">🦋 Escalate to Psyche Squad</button>` : ""}
        ${u.requests ? `<button class="btn danger" data-act="close" data-how="decline">🚫 Decline</button>` : ""}
      </div>`;
  } else if (n.state === "Escalated") {
    body = `<div class="meter-box"><div class="row sb"><small>🦋 The Psyche Squad ${n.l2Mode === "fulfil" ? "is fulfilling this request" : "is on a (fictional) site visit"}</small></div><div class="bar l2"><i data-l2bar="${n.id}"></i></div></div>
      <div class="chat" id="chat">${chatHtml(n)}</div>`;
  } else {
    const R = RESOLUTION[n.resolution];
    const right = (a, b) => a === b ? "✓" : "✗";
    body = `<div class="res-card ${n.points < 0 ? "bad" : "ok"}"><span class="res-e">${R.e}</span><div><b>${esc(R.label)}</b>${R.special ? "" : `<div class="muted">${n.points >= 0 ? "+" : ""}${n.points} points · ${stars(n.stars)}</div>`}
      ${feature("triage") && !R.special ? `<div class="tiny">Category: ${CATS[n.cat].e} ${CATS[n.cat].label} ${right(n.triage.cat, n.cat)} · Condition: ${PRIORITY[n.sev].e} ${PRIORITY[n.sev].label} ${right(n.triage.sev, n.sev)}</div>` : ""}</div></div>
      <div class="chat" id="chat">${chatHtml(n)}</div>`;
  }
  return `<div class="cd-detail">
    <div class="dt-head"><button class="btn ghost sm back" data-act="back">← Back</button><span class="num">${esc(n.num)}</span><span class="state s-${n.state}">${STATE_LABEL[n.state]}</span>${n.emergency ? '<span class="state s-emg">🚨 Emergency</span>' : n.story ? '<span class="state s-story">⭐ Story</span>' : ""}</div>
    <h2>${esc(n.title)}</h2>
    <div class="muted from">${esc(n.from)} · ${esc(n.place)}</div>
    ${fieldsHtml(n)}
    ${body}
  </div>`;
}

function deskApp() {
  if (!game.cupid) return welcomeView();
  if (!game.shift) introShift();
  const s = game.shift;
  const inner = s.status === "ending" ? endingView() : s.status === "intro" ? shiftCard() : s.status === "report" ? reportView()
    : `<div class="cd-work${ui.sel ? " has-sel" : ""}">${listPane()}${detailPane()}</div>${s.status === "timeover" ? `<div class="paused timeover"><div><div class="to-big">⏰ TIME OVER</div><p>It's 5 PM. The desk is closed.</p><button class="btn primary" data-act="clockout">Clock out →</button><p class="muted tiny">(or use the notice on the side)</p></div></div>` : ""}${game.paused ? `<div class="paused"><div><div class="big-e">⏸</div><b>Paused</b><p class="muted">The pigeons are taking a nap.</p><button class="btn primary" data-act="pause">Resume</button></div></div>` : ""}`;
  return `<div class="cd">${head()}<div class="cd-body">${inner}</div></div>`;
}

/* ---------- other windows ---------- */
function chartWin() {
  const c = countStates(), segs = [["New", c.New, "#ED93B1"], ["In progress", c.Pending, "#EF9F27"], ["With Psyche Squad", c.Escalated, "#7F77DD"]];
  const total = c.New + c.Pending + c.Escalated;
  let acc = 0;
  const grad = total ? segs.map((s) => { const a = acc; acc += s[1] / total * 360; return `${s[2]} ${a}deg ${acc}deg`; }).join(",") : "var(--soft) 0deg 360deg";
  const s = game.shift, done = shiftNotes().filter((n) => n.state === "Closed" && !RESOLUTION[n.resolution].special);
  const good = done.filter((n) => n.points > 0).length, bad = done.length - good;
  return `<div class="page chart">
    <div class="donut" style="background:conic-gradient(${grad})"><div><b>${total}</b><small>open</small></div></div>
    ${segs.map((x) => `<div class="legend"><span class="dot" style="background:${x[2]}"></span>${x[0]}<b>${x[1]}</b></div>`).join("")}
    <hr><div class="legend">💘 Mended today<b>${good}</b></div><div class="legend">💔 Broken today<b>${bad}</b></div>
    <div class="legend">⭐ Points today<b>${s && s.points != null ? s.points : 0}</b></div>
    <hr><div class="legend tiny">All-time hearts mended<b>${game.totals.mended}</b></div>
  </div>`;
}

function mailTable(rows) { return `<table class="mh">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table>`; }
function quoteHtml(m, label) {
  return `<div class="quote"><div class="q-head">---------- ${label} ----------<br>From: ${esc(m.from)}${addrTag(m)}<br>Date: Day ${m.day} · ${esc(m.time || "")}<br>Subject: ${esc(m.subject)}</div><div class="q-body">${esc(m.body)}</div></div>`;
}
// the developer's address is never shown
function addrTag(m) { return m.party === "dev" ? "" : ` &lt;${esc(fromAddress(m))}&gt;`; }
function partyE(m) { return (PARTIES[m.party] || PARTIES.other).e; }

function composeHtml(m) {
  const c = ui.compose; if (!c) return "";
  if (c.mode === "reply") {
    const list = mailReplies(m);
    return `<div class="compose"><div class="c-title">↩ Reply</div>
      ${mailTable([["From", `You &lt;${esc(myAddress())}&gt;`], ["To", `${esc(m.from)}${addrTag(m)}`], ["Subject", "Re: " + esc(m.subject)]])}
      <div class="c-label">Message</div>
      <div class="c-opts">${list.map((r, i) => `<button class="copt${c.idx === i ? " on" : ""}" data-act="cpick" data-i="${i}">${esc(r.text)}</button>`).join("")}</div>
      <div class="row"><button class="btn primary" data-act="csend"${c.idx == null ? " disabled" : ""}>Send ✉️</button><button class="btn ghost" data-act="ccancel">Discard</button></div></div>`;
  }
  const parties = ["angel", "goddess", "pigeons"].filter(canForwardTo);
  return `<div class="compose"><div class="c-title">➡ Forward</div>
    <table class="mh"><tr><th>From</th><td>You &lt;${esc(myAddress())}&gt;</td></tr><tr><th>To</th><td><div class="row">${parties.map((p) => `<button class="tochip${c.party === p ? " on" : ""}" data-act="cto" data-p="${p}"${m.fwd.includes(p) ? " disabled" : ""}>${PARTIES[p].e} ${PARTIES[p].name}${m.fwd.includes(p) ? " (sent)" : ""}</button>`).join("")}</div></td></tr>
    <tr><th>Subject</th><td>Fwd: ${esc(m.subject)}</td></tr></table>
    ${parties.length < 3 ? `<p class="tiny muted">Only people who have emailed you can be forwarded to.</p>` : ""}
    ${quoteHtml(m, "Forwarded message")}
    <div class="row"><button class="btn primary" data-act="csend"${!c.party ? " disabled" : ""}>Send ✉️</button><button class="btn ghost" data-act="ccancel">Discard</button></div></div>`;
}

function foldersHtml() {
  const f = ui.folder || "inbox", unread = unreadCount();
  return `<div class="folders"><button class="fold${f === "inbox" ? " on" : ""}" data-act="folder" data-f="inbox">📥 Inbox${unread ? `<span class="tc">${unread}</span>` : ""}</button><button class="fold${f === "sent" ? " on" : ""}" data-act="folder" data-f="sent">📤 Sent</button><button class="fold${f === "attach" ? " on" : ""}" data-act="folder" data-f="attach">📎 Files</button></div>`;
}
// NoFlight -> Attachments: files you can send to people (the virus, once you have it)
function attachWin() {
  const f = VIRUS_SHARE.file, shared = game.sharedVirus || {};
  const body = !game.coupon ? '<div class="empty-s">No attachments yet. Lucky you.</div>'
    : `<div class="file-card"><span class="file-ico">${appTile("coupon", 44)}</span><div><b>${esc(f.name)}</b><div class="muted tiny">${esc(f.size)} · ${esc(f.note)}</div></div></div>
      <div class="c-label">Send it to</div>
      <div class="row">${["angel", "goddess", "pigeons"].map((p) => canForwardTo(p)
        ? `<button class="btn sm ${shared[p] ? "ghost" : "soft"}" data-act="sharevirus" data-p="${p}"${shared[p] ? " disabled" : ""}>${PARTIES[p].e} ${PARTIES[p].name}${shared[p] ? " ✓ sent" : ""}</button>` : "").join("")}</div>
      <p class="tiny muted">Only people who have emailed you can receive attachments.</p>`;
  return `<div class="mailwrap"><div class="mail-list" data-scroll="mail"><div class="nf-logo">✉️ NoFlight <small>mail without wings</small></div>${foldersHtml()}</div>
    <div class="mail-read"><h3 class="msubj">📎 Attachments</h3>${body}</div></div>`;
}
function mailWin() {
  if (ui.folder === "attach") return attachWin();
  const inbox = ui.folder !== "sent", unread = unreadCount();
  const folders = foldersHtml();
  const items = inbox
    ? game.mails.slice().reverse().map((x) => `<button class="mail${x.read ? "" : " unread"}${ui.mailSel === x.key ? " sel" : ""}" data-act="mail" data-k="${x.key}"><div class="row sb"><b>${partyE(x)} ${esc(x.from)}</b><small>D${x.day} ${esc(x.time || "")}</small></div><span>${esc(x.subject)}</span></button>`).join("")
    : game.sent.slice().reverse().map((x) => `<button class="mail${ui.sentSel === x.key ? " sel" : ""}" data-act="sentmail" data-k="${x.key}"><div class="row sb"><b>To: ${esc(x.to)}</b><small>D${x.day} ${esc(x.time || "")}</small></div><span>${esc(x.subject)}</span></button>`).join("");
  let read = `<div class="empty-s">${inbox ? "Pick a mail to read" : "Pick a sent mail"}</div>`;
  if (inbox) {
    const m = game.mails.find((x) => x.key === ui.mailSel);
    if (m) read = `<div class="mtool"><button class="btn soft sm" data-act="compose" data-m="reply"${m.replied != null ? " disabled" : ""}>↩ Reply</button><button class="btn soft sm" data-act="compose" data-m="forward"${game.ending ? " disabled" : ""}>➡ Forward</button></div>
      <h3 class="msubj">${esc(m.subject)}</h3>
      ${mailTable([["From", `${partyE(m)} <b>${esc(m.from)}</b>${addrTag(m)}`], ["To", m.toAll ? "All Cupids &lt;all-cupids@cupiddesk.love&gt;" : `You &lt;${esc(myAddress())}&gt;`], ["Date", `Day ${m.day} · ${esc(m.time || "")}`]])}
      <div class="mail-body">${esc(m.body)}</div>
      ${m.replied != null ? `<div class="sent">↩ You replied: “${esc(mailReplies(m)[m.replied].text)}”</div>` : ""}
      ${m.fwd.length ? `<div class="sent fw">➡ Forwarded to: ${m.fwd.map((p) => PARTIES[p].name).join(", ")}</div>` : ""}
      ${composeHtml(m)}`;
  } else {
    const s = game.sent.find((x) => x.key === ui.sentSel);
    if (s) read = `<h3 class="msubj">${esc(s.subject)}</h3>
      ${mailTable([["From", `💘 <b>You</b> &lt;${esc(myAddress())}&gt;`], ["To", `${esc(s.to)}${s.toAddr ? ` &lt;${esc(s.toAddr)}&gt;` : ""}`], ["Date", `Day ${s.day} · ${esc(s.time || "")}`]])}
      ${s.body ? `<div class="mail-body">${esc(s.body)}</div>` : ""}
      ${s.quote ? quoteHtml(s.quote, s.forward ? "Forwarded message" : "Original message") : ""}`;
  }
  return `<div class="mailwrap"><div class="mail-list" data-scroll="mail"><div class="nf-logo">✉️ NoFlight <small>mail without wings</small></div>${folders}${items || '<div class="empty-s">Nothing here yet</div>'}</div>
    <div class="mail-read" data-scroll="mailread">${read}</div></div>`;
}

function trophiesPage() {
  const got = Object.keys(trophies.got).length;
  return `<div class="trophy-head"><div class="big-e">🏆</div><h2>My Achievements</h2>
    <p><b>${got}</b> of ${TROPHIES.length} trophies · Endings found: <b>${endingsFound()}</b> of ${Object.keys(ENDINGS).length}</p>
    <p class="tiny muted">Saved in this browser. Starting a new week won't remove them.</p></div>
    <div class="tgrid">${TROPHIES.map((t) => { const g = trophies.got[t.id], hide = !g && (t.secret || t.id.startsWith("end_"));
      return `<div class="trophy${g ? " got" : ""}${g && t.rare ? " rare" : ""}"><span class="t-e">${g ? t.e : t.secret ? "❔" : "🔒"}</span>${g && t.rare ? '<small class="rare-tag">✦ RARE</small>' : ""}<b>${hide ? (t.secret ? "Secret achievement" : "Hidden ending") : esc(t.name)}</b><small>${hide ? "???" : esc(t.desc)}</small>${g ? `<small class="t-date">Unlocked ${esc(g)}</small>` : ""}</div>`; }).join("")}</div>`;
}

function overtimeWin() {
  return `<div class="page notice" data-act="clockout"><div class="stamp">NO OVERTIME PAID</div>
    <p>It's 5 PM. The Love Goddess does not pay overtime. Put down your bow and go home.</p>
    <button class="btn primary big">Clock out & end Day ${game.day} →</button>
    <p class="tiny muted">Open LoveNotes go to the night shift.</p></div>`;
}

// tiny article formatter: ## headings, * bullets, **bold**, blank line = paragraph
function articleHtml(text) {
  const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  let html = "", list = false;
  String(text || "").split("\n").forEach((line) => {
    const l = line.trim();
    if (l.startsWith("* ")) { if (!list) { html += "<ul>"; list = true; } html += `<li>${inline(l.slice(2))}</li>`; return; }
    if (list) { html += "</ul>"; list = false; }
    if (!l) return;
    if (l.startsWith("## ")) html += `<h3>${inline(l.slice(3))}</h3>`;
    else html += `<p>${inline(l)}</p>`;
  });
  return html + (list ? "</ul>" : "");
}
function findHidden(q) {
  const s = q.toLowerCase().trim();
  return HIDDEN_PAGES.find((p) => p.keys.some((k) => s === k || s.includes(k)));
}
function browserWin() {
  const bar = (addr) => `<div class="bookmarks"><button class="bm${!ui.page || ui.page === "article" ? " on" : ""}" data-act="home">🌍 WorldArticlez</button><button class="bm${ui.page === "trophies" ? " on" : ""}" data-act="trophies">🏆 My Achievements</button></div>${game.owned.vpn ? `<button class="vpn-badge${game.vpnOn ? " on" : ""}" data-act="vpn">${VPN.e} ${esc(VPN.name)}: ${game.vpnOn ? "connected" : "off"}</button>` : ""}<div class="addr"><button class="btn ghost sm" data-act="home" title="Home">🏠</button><input id="q" maxlength="60" placeholder="Search WorldArticlez" value="${esc(ui.search || "")}" data-keep><button class="btn primary sm" data-act="search">Search</button></div><div class="tiny muted url">${esc(addr)}</div>`;
  if (ui.page === "trophies") return `<div class="page">${bar("cupidos://my-achievements")}${trophiesPage()}</div>`;
  if (ui.page === "update") return `<div class="page">${bar("cupidos://system/update")}${updatePage()}</div>`;
  if (ui.page === "defender") return `<div class="page">${bar("https://fast-virus-defender.totally.legit")}${defenderPage()}</div>`;
  if (ui.page === "article") {
    const a = ARTICLES[ui.article];
    return `<div class="page">${bar("worldarticlez://news/" + ui.article)}<div class="wa-art"><div class="kicker">WorldArticlez${a.section ? " | " + esc(a.section) : ""}</div><h2>${esc(a.title)}</h2>${a.subtitle ? `<p class="wa-sub">${esc(a.subtitle)}</p>` : ""}<div class="wa-body">${articleHtml(a.body)}</div>${a.goodie ? `<div class="goodie"><b>${esc(GOODIE_PROMO.title)}</b><p>${esc(GOODIE_PROMO.text)}</p>${trophies.wallpapers[a.goodie] ? "<span class=\"claimed\">✓ Claimed! It's in the Cupid Shop.</span>" : `<button class="btn primary" data-act="goodie" data-id="${a.goodie}">🎁 GOODIES</button>`}</div>` : ""}<button class="btn ghost sm" data-act="home">← All articles</button></div></div>`;
  }
  if (ui.page === "search" && isDevSearch(ui.search)) return `<div class="page devpage">${bar("cupidos://dev/nekorina91")}${devPage()}</div>`;
  if (ui.page === "search") {
    const h = findHidden(ui.search || "");
    const v = !h && vpnActive() ? findVpnPage(ui.search || "") : null;
    if (v) return `<div class="page">${bar("birb://" + v.keys[0].replace(/ /g, "-") + ".onion.coo")}<div class="wa-art hidden-page vpn-page"><div class="kicker">${VPN.e} via ${esc(VPN.name)} · ${esc(VPN.slogan)}</div><h2>${esc(v.title)}</h2><p>${esc(v.body)}</p></div></div>`;
    if (!h) return `<div class="page">${bar("worldarticlez://search?q=" + (ui.search || ""))}<div class="restricted"><div class="big-e">${vpnActive() ? VPN.e : "🔒"}</div><h3>${vpnActive() ? "Nothing here" : "Restricted access"}</h3><p class="muted">${vpnActive() ? "Even the birbs couldn't find that. Try other words." : "Your Cupid clearance doesn't allow this search. This attempt has (not really) been reported to the Goddess."}</p>${!game.owned.vpn ? `<p class="tiny muted">Psst. Some people use a VPN for this. (Cupid Shop)</p>` : ""}</div></div>`;
    const ptw = h.paytowork ? `<div class="ptw"><p>Cost: 🪙 ${PAYTOWORK_COST}. You have 🪙 ${game.coins}.</p><button class="btn primary" data-act="ptw"${game.coins < PAYTOWORK_COST ? " disabled" : ""}>🎰 Pay and spin for a job</button>${ui.job ? `<div class="job">Your new job: <b>${esc(ui.job)}</b></div>` : ""}${game.jobs.length ? `<p class="tiny muted">Jobs won so far: ${game.jobs.map(esc).join(", ")}</p>` : ""}</div>` : "";
    return `<div class="page">${bar("worldarticlez://hidden/" + h.keys[0].replace(/ /g, "-"))}<div class="wa-art hidden-page"><div class="kicker">🔓 Hidden page</div><h2>${esc(h.title)}</h2><p>${esc(h.body)}</p>${h.link ? `<button class="btn soft sm" data-act="goto" data-q="${h.link}">Open ${esc(h.link)} →</button>` : ""}${ptw}</div></div>`;
  }
  const list = ARTICLES.map((a, i) => [a, i]).filter(([a]) => a.day <= game.day).reverse();
  return `<div class="page">${bar("worldarticlez://home")}<button class="os-notice" data-act="updatepage"><span class="os-dot"></span>${esc(isRetro() ? OS_UPDATE.noticeDone : OS_UPDATE.notice)}<b>View →</b></button>${game.coupon ? `<button class="os-notice new-link" data-act="defenderpage"><span class="new-tag">NEW</span>🛡️ ${esc(DEFENDER.name)}: ${esc(DEFENDER.slogan)}<b>Open →</b></button>` : ""}<div class="wa-logo">🌍 World<b>Articlez</b></div>
    ${list.map(([a, i]) => `<button class="hl" data-act="article" data-i="${i}"><a>${esc(a.title)}</a>${a.subtitle ? `<span class="hl-sub">${esc(a.subtitle)}</span>` : ""}<small>WorldArticlez${a.section ? " · " + esc(a.section) : ""} · Day ${a.day}</small></button>`).join("")}</div>`;
}


/* ---------- Cupid OS updates, the coupon, crashing and rebooting ---------- */
function defenderPage() {
  const d = DEFENDER;
  const stars = (n) => `<span class="rv-stars">${"★".repeat(n)}<span class="rv-off">${"★".repeat(5 - n)}</span></span>`;
  const buy = !game.virus
    ? `<button class="btn big" disabled>${esc(d.button)}</button><p class="tiny muted">✓ No virus detected on this PC.${game.coupon ? " (For now.)" : ""}</p>`
    : `<button class="btn primary big" data-act="defender"${game.coins < d.price ? " disabled" : ""}>${esc(d.button)} · 🪙 ${d.price}</button>${game.coins < d.price ? `<p class="tiny muted">You have 🪙 ${game.coins}. Keep working, Cupid.</p>` : ""}`;
  return `<div class="defender">
    <div class="def-hero"><div class="def-logo">🛡️</div><h2>${esc(d.name)}</h2><p class="def-slogan">${esc(d.slogan)}</p><p class="def-tag">${esc(d.tagline)}</p>${buy}</div>
    <div class="def-sec">${d.intro.map((p) => `<p>${esc(p)}</p>`).join("")}
      <h3>${esc(d.guaranteesTitle)}</h3><ul class="def-list">${d.guarantees.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
      <p class="def-q">${esc(d.question)}</p></div>
    <h3 class="def-rt">${esc(d.reviewsTitle)}</h3>
    <div class="reviews">${d.reviews.map((r) => `<div class="review${r.stars <= 2 ? " bad" : ""}">${stars(r.stars)}<b>${esc(r.title)}</b><p>“${esc(r.quote)}”</p><small>— ${esc(r.who)}</small></div>`).join("")}</div>
    <div class="def-hero def-end"><h2>${esc(d.closingTitle)}</h2><p class="def-tag">${esc(d.closing)}</p>${buy}</div>
    <p class="def-foot">${esc(d.footer)}</p>
  </div>`;
}
function updatePage() {
  const cur = isRetro() ? "retro" : "glass";
  const coupon = game.virus ? `<div class="coupon-box used">🦠 Coupon already used. You know what you did.</div>`
    : game.coupon ? `<div class="coupon-box used">🎟️ Coupon claimed! Check your desktop for <b>${esc(COUPON.appName)}</b>.</div>`
    : `<button class="coupon-box" data-act="coupon">${esc(COUPON.banner)}<small>${esc(COUPON.small)}</small></button>`;
  return `<div class="upd">
    ${coupon}
    <div class="kicker">Cupid OS · system</div>
    <h2>Software update</h2>
    <p class="muted">You're on Cupid OS <b>${cur === "retro" ? "3.0 Retro Remastered" : "2.0 Glass"}</b>.</p>
    <div class="vlist">${OS_UPDATE.versions.map((v) => `<div class="ver${v.theme === cur ? " cur" : ""}"><div class="row sb"><b>Cupid OS ${esc(v.v)} · ${esc(v.name)}</b>${v.theme === cur ? '<span class="state s-Pending">Installed</span>' : ""}</div><ul>${v.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>`).join("")}</div>
    <div class="row">${cur === "glass" ? '<button class="btn primary big" data-act="osupdate">Update to 3.0</button>' : '<button class="btn soft big" data-act="osrollback">Roll back to 2.0</button>'}</div>
    <p class="tiny muted dev-notes">${esc(OS_UPDATE.devNotes)}</p>
  </div>`;
}

// a full-screen installer: shows the lines one by one with a progress bar, then calls done()
function runSeq(title, lines, stepMs, done) {
  const o = document.createElement("div"); o.className = "seq";
  o.innerHTML = `<div class="seq-card"><div class="seq-t">${esc(title)}</div><div class="bar seq-bar"><i></i></div><div class="seq-log"></div></div>`;
  document.body.appendChild(o);
  const log = o.querySelector(".seq-log"), bar = o.querySelector(".seq-bar i");
  let i = 0;
  const step = () => {
    if (i < lines.length) {
      const d = document.createElement("div"); d.textContent = "> " + lines[i]; log.appendChild(d);
      i++; bar.style.width = Math.round(i / lines.length * 100) + "%"; beep([[520 + i * 40, .05]], "square");
      setTimeout(step, stepMs);
    } else { setTimeout(() => { o.remove(); done(); }, 600); }
  };
  step();
}

// restart Cupid OS: show the boot screen, then the desktop again
function reboot(after) {
  if (game.shift && game.shift.status === "running") { game.paused = true; save(); }
  ui.booted = false; render();
  setTimeout(() => { finishBoot(); if (after) after(); }, 2400);
}

// opening the "coupon" app: the PC crashes, restarts, and a virus moves in
function crashPC() {
  if (game.shift && game.shift.status === "running") { game.paused = true; save(); }
  const c = COUPON.crash, o = document.createElement("div"); o.className = "crash";
  o.innerHTML = `<div class="crash-in"><div class="crash-face">${esc(c.face)}</div><p class="crash-t">${esc(c.title)}</p><p>${esc(c.body)}</p><p class="crash-pc"><span>0</span>% complete</p><p class="crash-code">${esc(c.code)}</p></div>`;
  document.body.appendChild(o);
  SFX.crash();
  let pc = 0;
  const t = setInterval(() => {
    pc = Math.min(100, pc + 4 + Math.floor(Math.random() * 9)); o.querySelector(".crash-pc span").textContent = pc;
    if (pc >= 100) {
      clearInterval(t);
      setTimeout(() => {
        o.remove(); game.virus = true; save(); // the file stays on the desktop. Open it again if you dare.
        reboot(() => { award("stranger"); flushEvents(); });
      }, 700);
    }
  }, 160);
}


// Fast Virus Defender: a cage drops onto the virus and slowly carries it away
function cageVirus() {
  const v = document.getElementById("virus");
  if (virusTimer) { clearInterval(virusTimer); virusTimer = null; }
  const done = () => { game.virus = false; game.virusDays = 0; save(); document.querySelectorAll("#virus,.cage").forEach((x) => x.remove()); toast("🛡️ Virus removed. Guaranteed.*", "ok"); render(); };
  if (!v) { done(); return; }
  v.classList.add("caged");
  const r = v.getBoundingClientRect();
  const c = document.createElement("div"); c.className = "cage";
  c.innerHTML = `<svg width="76" height="150" viewBox="0 0 76 150" aria-hidden="true"><path d="M38 0v62" stroke="#8a819d" stroke-width="2"/><circle cx="38" cy="64" r="4" fill="none" stroke="#8a819d" stroke-width="2"/>
    <path d="M6 96c0-18 14-28 32-28s32 10 32 28" fill="none" stroke="#6f6a7a" stroke-width="3"/><path d="M6 96v50h64V96" fill="none" stroke="#6f6a7a" stroke-width="3"/>
    ${[18, 30, 46, 58].map((x) => `<path d="M${x} 78v68" stroke="#6f6a7a" stroke-width="2.5"/>`).join("")}<path d="M4 146h68" stroke="#4a4458" stroke-width="5" stroke-linecap="round"/></svg>`;
  c.style.left = (r.left - 16) + "px"; c.style.top = "-170px";
  document.body.appendChild(c);
  requestAnimationFrame(() => { c.style.top = (r.top - 92) + "px"; });
  setTimeout(() => {
    SFX.closed();
    c.classList.add("lift"); v.classList.add("lift");
    c.style.top = "-200px"; v.style.top = "-120px";
  }, 1300);
  setTimeout(done, 5200);
}

// the virus wanders around the screen. You can't click it. It's just... there.
let virusTimer = null;
function ensureVirus() {
  let v = document.getElementById("virus");
  if (!game.virus || !ui.booted) { if (v) v.remove(); if (virusTimer) { clearInterval(virusTimer); virusTimer = null; } return; }
  if (v) return;
  v = document.createElement("div"); v.id = "virus"; v.innerHTML = virusSvg();
  v.style.left = (window.innerWidth * 0.5) + "px"; v.style.top = (window.innerHeight * 0.4) + "px";
  document.body.appendChild(v);
  const move = () => {
    const x = 20 + Math.random() * (window.innerWidth - 90), y = 20 + Math.random() * (window.innerHeight - 140);
    v.classList.toggle("flip", x < parseFloat(v.style.left));
    v.style.left = x + "px"; v.style.top = y + "px";
    v.classList.toggle("glitch", Math.random() < 0.25);
  };
  move(); virusTimer = setInterval(move, 2200);
}

/* ---------- Developer Console (search "Nekorina91" in the browser) ---------- */
function isDevSearch(q) { return (q || "").trim().toLowerCase() === DEV_SEARCH; }
function devPage() {
  const s = game.shift, st = s && s.status;
  const btn = (act, label, extra) => `<button class="dev-btn" data-act="dev" data-do="${act}"${extra || ""}>${label}</button>`;
  return `<div class="dev">
    <div class="dev-title">&gt; DEVELOPER CONSOLE<span class="blink">_</span></div>
    <div class="dev-sub">// hello, Nekorina91. everything here is a cheat.</div>
    <div class="dev-state">day=${game.day} status=${st || "none"} coins=${game.coins} wings=${game.owned.wing || 0} ending=${game.ending || "null"}</div>
    <div class="dev-sec">jump to day</div><div class="dev-row">${DAYS.map((d, i) => btn("day" + (i + 1), "Day " + (i + 1))).join("")}</div>
    <div class="dev-sec">time</div><div class="dev-row">${btn("clock", "⏩ Skip to 4:59 PM", st !== "running" ? " disabled" : "")}${btn("burst", "🕊️ Send 3 LoveNotes now", st !== "running" ? " disabled" : "")}</div>
    <div class="dev-sec">stuff</div><div class="dev-row">${btn("coins100", "+100 🪙")}${btn("coins1000", "+1000 🪙")}${btn("wing", "+1 🪽 Spare Wing")}${btn("wallpapers", "🖼️ Unlock all wallpapers")}</div>
    <div class="dev-sec">story</div><div class="dev-row">${btn("contacts", "📇 Unlock pigeon + angel contacts")}${btn("mails", "✉️ Deliver all of today's mails", st !== "running" ? " disabled" : "")}</div>
    <div class="dev-sec">endings</div><div class="dev-row">${Object.keys(ENDINGS).map((k) => btn("end:" + k, ENDINGS[k].e + " " + k)).join("")}</div>
    <div class="dev-sub">// tip: open the game as index.html?dev to skip the boot screen</div>
  </div>`;
}
function devDo(what) {
  const s = game.shift;
  if (what.startsWith("day")) { game.ending = null; game.day = +what.slice(3); introShift(); ui.sel = null; }
  else if (what === "clock" && s && s.status === "running") s.started = game.clock - (dayLength() - 60000);
  else if (what === "burst" && s && s.status === "running") { for (let i = 0; i < 3; i++) generateNote(); }
  else if (what === "coins100") game.coins += 100;
  else if (what === "coins1000") game.coins += 1000;
  else if (what === "wing") game.owned.wing = (game.owned.wing || 0) + 1;
  else if (what === "wallpapers") WALLPAPERS.forEach((w) => { if (w.css) claimGoodie(w.id); });
  else if (what === "contacts") { game.story.flags.pigeonContact = true; game.story.flags.angelContact = true; }
  else if (what === "mails" && s && s.status === "running") s.started = Math.min(s.started, game.clock - (DAY_MINUTES - 1) * 60000 + 1000);
  else if (what.startsWith("end:")) triggerEnding(what.slice(4));
  else return;
  save();
  award("dev_used");
  toast("🛠️ " + what + " done");
}

function shopWin() {
  return `<div class="page"><div class="row sb"><h3>🛍️ Cupid Shop</h3><b>🪙 ${game.coins}</b></div>
    <p class="muted tiny">Earn Heartcoins by mending hearts. More items coming soon!</p>
    <div class="shop">${SHOP_ITEMS.map((s) => `<div class="shop-item${s.id ? " live" : ""}"><span class="big-e">${s.e}</span><b>${esc(s.name)}</b>${s.desc ? `<small class="muted">${esc(s.desc)}</small>` : ""}<small>🪙 ${s.price}</small>${
      !s.id ? '<button class="btn soft sm" disabled>Coming soon</button>'
      : game.owned[s.id] && !s.consumable ? '<button class="btn ghost sm" disabled>✓ Owned</button>'
      : `${s.consumable && game.owned[s.id] ? `<small class="own">You have ${game.owned[s.id]}</small>` : ""}<button class="btn primary sm" data-act="buy" data-id="${s.id}"${game.coins < s.price ? " disabled" : ""}>Buy</button>`}</div>`).join("")}</div>
    <h3 class="shop-h">🖼️ Wallpapers</h3>
    <p class="muted tiny">Free! Find them behind 🎁 Goodies buttons in WorldArticlez stories. Found ${WALLPAPERS.filter((w) => w.css && trophies.wallpapers[w.id]).length} of ${WALLPAPERS.length - 1}.</p>
    <div class="shop wps">${WALLPAPERS.map((w) => { const have = w.id === "default" || trophies.wallpapers[w.id], on = trophies.wallpaper === w.id;
      return `<div class="shop-item wp${on ? " on" : ""}"><span class="swatch" style="${have && w.css ? "background:" + w.css : have ? "background:var(--wall)" : ""}">${have ? "" : "🔒"}</span><b>${have ? esc(w.name) : "???"}</b>${
        on ? '<button class="btn ghost sm" disabled>✓ In use</button>' : have ? `<button class="btn soft sm" data-act="wallpaper" data-id="${w.id}">Use</button>` : '<small class="muted">Hidden in an article</small>'}</div>`; }).join("")}</div></div>`;
}

function trashWin() {
  return `<div class="page">${TRASH_ITEMS.map((t) => `<div class="hl">📄 ${esc(t)}</div>`).join("")}<p><button class="btn soft" data-act="emptytrash">Empty trash</button></p></div>`;
}

function aboutWin() {
  return `<div class="page"><h3>About Cupid OS & Cupiddesk</h3><p>${esc(DISCLAIMER)}</p><p>${esc(INSPIRED)}</p>
    <p>The code of this game was made with the help of generative AI. No external libraries, fonts or images. Emoji are drawn by your device.</p>
    <p class="muted tiny">Your progress is saved only in this browser.</p><div class="row"><button class="btn soft" data-act="reset">Restart game (keeps trophies)</button><button class="btn danger" data-act="wipeall">Delete everything (incl. trophies)</button></div></div>`;
}

const BODY = { cupiddesk: deskApp, browser: browserWin, mailbox: mailWin, trash: trashWin, chart: chartWin, about: aboutWin, shop: shopWin, overtime: overtimeWin };

/* ---------- boot screen ---------- */
function bootHtml() {
  return `<div class="boot" data-act="skipboot"><div class="boot-logo">${appTile("cupiddesk", 96)}</div><div class="boot-t">Cupid OS</div>
    <div class="boot-bar"><i></i></div><div class="boot-line">Polishing arrows... feeding pigeons... checking hearts...</div><div class="tiny boot-n">${esc(NOTICE)}</div></div>`;
}

/* ---------- render ---------- */
// Only the parts that changed are redrawn, so the desktop doesn't flash on every click.
let shellBuilt = false, cache = {};
function setHtml(el, key, html) { if (cache[key] === html) return false; cache[key] = html; el.innerHTML = html; return true; }

function iconsHtml() {
  const item = (id, l, b) => `<button class="icon" data-act="open" data-id="${id}">${appTile(id, 52)}<span class="l">${l}</span>${b ? `<span class="badge">${b}</span>` : ""}</button>`;
  return item("cupiddesk", "Cupiddesk") + item("mailbox", "NoFlight", unreadCount()) + item("chart", "Heart status") + item("browser", "Browser") + item("shop", "Shop") + item("trash", "Trash") + item("about", "About") + (game.coupon ? item("coupon", esc(COUPON.appName)) : "");
}
function taskbarHtml() {
  const s = game.shift;
  return `<span class="start" title="Cupid OS">${appTile("cupiddesk", 34)}<b>Cupid OS</b></span>
    ${ui.open.length ? '<span class="dock-sep"></span>' : ""}
    <span class="tasks">${ui.open.map((id) => `<button class="task${ui.pos[id].z === ui.z ? " on" : ""}" data-act="focus" data-id="${id}" title="${esc(WIN[id].t)}">${appTile(id, 34)}<span class="task-l">${esc(WIN[id].t)}</span></button>`).join("")}</span>
    <span class="dock-sep"></span>
    ${s && s.status === "running" ? `<span class="tray-pill">Day ${game.day} · <span data-hour></span></span>` : ""}
    <button class="tray" data-act="sound" title="Sound">${icon(game.sound ? "soundOn" : "soundOff", 18)}</button>
    <span id="clock" class="tray"></span>`;
}
function headerHtml(id) {
  const w = WIN[id], p = ui.pos[id];
  return `<span class="tb-t">${appTile(id, 20)}${esc(w.t)}</span>
    <span class="tb-b">${id === "cupiddesk" ? `<button class="tbb" data-act="max" data-id="${id}" aria-label="Maximise">${icon(p.max ? "restore" : "max", 14)}</button>` : ""}<button class="tbb x" data-act="close" data-id="${id}" aria-label="Close">${icon("close", 14)}</button></span>`;
}

function render() {
  document.body.classList.toggle("retro", isRetro());
  ensureVirus();
  if (!ui.booted) { $("#app").innerHTML = bootHtml(); shellBuilt = false; return; }
  if (!shellBuilt || !$("#desktop")) {
    $("#app").innerHTML = `<div class="screen"><div class="desktop" id="desktop">
      <div class="deco" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><span class="blob b4"></span></div>
      <div class="icons" id="icons"></div><div id="extras"></div><div class="watermark">${esc(NOTICE)}</div><div id="wins"></div>
    </div><nav class="taskbar" id="taskbar"></nav></div>`;
    shellBuilt = true; cache = {};
  }
  const a = document.activeElement;
  const activeId = a && a.dataset && a.dataset.keep !== undefined ? a.id : null;

  setHtml($("#icons"), "icons", iconsHtml());
  setHtml($("#extras"), "extras", game.owned.plant ? '<div class="plant" aria-hidden="true">🪴</div>' : "");
  const wp = WALLPAPERS.find((w) => w.id === trophies.wallpaper);
  const scr = $(".screen"), desk = $("#desktop"), bg = wp && wp.css ? wp.css : "";
  if (scr.dataset.wp !== trophies.wallpaper) { scr.style.background = bg; scr.dataset.wp = trophies.wallpaper; scr.classList.toggle("has-wp", !!bg); desk.classList.toggle("wp-dark", trophies.wallpaper === "wp_stars"); }
  setHtml($("#taskbar"), "taskbar", taskbarHtml());

  const wins = $("#wins");
  wins.querySelectorAll(".win").forEach((el) => {
    const id = el.dataset.win;
    if (!ui.open.includes(id)) { el.remove(); delete cache["h:" + id]; delete cache["b:" + id]; }
  });
  ui.open.forEach((id) => {
    const p = ui.pos[id];
    let el = wins.querySelector(`[data-win="${id}"]`);
    if (!el) {
      el = document.createElement("section"); el.className = "win"; el.dataset.win = id;
      el.innerHTML = `<header class="tb" data-drag="${id}"></header><div class="wb" data-scroll="${id}"></div>`;
      wins.appendChild(el);
    }
    el.classList.toggle("top", p.z === ui.z); el.classList.toggle("max", !!p.max);
    el.style.left = p.x + "px"; el.style.top = p.y + "px"; el.style.width = p.w + "px";
    el.style.height = p.h ? p.h + "px" : ""; el.style.zIndex = p.z;
    setHtml(el.querySelector(".tb"), "h:" + id, headerHtml(id));
    const wb = el.querySelector(".wb"), html = BODY[id]();
    if (cache["b:" + id] !== html) {
      const keep = {}, scroll = {};
      wb.querySelectorAll("[data-keep]").forEach((x) => { keep[x.id] = x.value; });
      scroll[id] = wb.scrollTop;
      wb.querySelectorAll("[data-scroll]").forEach((x) => { scroll[x.dataset.scroll] = x.scrollTop; });
      const chat = wb.querySelector("#chat"), chatAtBottom = !chat || chat.scrollHeight - chat.scrollTop - chat.clientHeight < 40;
      setHtml(wb, "b:" + id, html);
      Object.keys(keep).forEach((k) => { const x = document.getElementById(k); if (x) x.value = keep[k]; });
      wb.scrollTop = scroll[id] || 0;
      wb.querySelectorAll("[data-scroll]").forEach((x) => { if (scroll[x.dataset.scroll] != null) x.scrollTop = scroll[x.dataset.scroll]; });
      const c = wb.querySelector("#chat"); if (c && (chatAtBottom || ui.chatJump)) c.scrollTop = c.scrollHeight;
    }
  });
  ui.chatJump = false;
  if (activeId) { const el = document.getElementById(activeId); if (el && document.activeElement !== el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {} } }
  paintTimers();
}

function paintTimers() {
  const now = game.clock;
  const clock = $("#clock"); if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  document.querySelectorAll("[data-hour]").forEach((el) => { el.textContent = gameHour(); });
  const db = $("[data-daybar]"); if (db) db.style.width = Math.min(100, dayTime() / dayLength() * 100) + "%";
  document.querySelectorAll("[data-timer]").forEach((el) => {
    const n = getNote(+el.dataset.timer); if (!n || !n.due) return;
    const l = n.due - now; el.textContent = fmt(l); el.classList.toggle("low", l < 20000);
  });
  document.querySelectorAll("[data-tbar]").forEach((el) => {
    const n = getNote(+el.dataset.tbar); if (!n) return;
    const p = Math.max(0, Math.min(100, ((n.due - now) / n.total) * 100));
    el.style.width = p + "%"; el.parentNode.classList.toggle("low", p < 25);
  });
  document.querySelectorAll("[data-l2bar]").forEach((el) => {
    const n = getNote(+el.dataset.l2bar); if (!n) return;
    el.style.width = Math.max(0, Math.min(100, 100 - ((n.l2At - now) / sec(L2_DELAY_SECONDS)) * 100)) + "%";
  });
}

function tick() {
  const now = Date.now(), delta = now - ui.last; ui.last = now;
  if (!ui.booted) return;
  if (advance(delta)) render();
  flushEvents();
  paintTimers();
}

/* ---------- actions ---------- */
const val = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
const CLOSE_MSG = { triage: "Set the Category and Heart condition first.", calm: "They're not calm enough yet.", request: "It's a request, nothing to mend. Fulfil or decline it.", nope: "Can't do that right now." };
const acts = {
  skipboot() { finishBoot(); },
  open(el) { if (el.dataset.id === "coupon") { crashPC(); return; } openWin(el.dataset.id); render(); },
  updatepage() { ui.page = "update"; render(); },
  defenderpage() { ui.page = "defender"; render(); },
  defender() { if (!buyDefender()) return; render(); runSeq(DEFENDER.name, DEFENDER.lines, 650, cageVirus); },
  sharevirus(el) { if (shareVirus(el.dataset.p)) toast("📎 Sent " + VIRUS_SHARE.file.name + " to " + PARTIES[el.dataset.p].name); render(); flushEvents(); },
  osupdate() { runSeq("Updating Cupid OS", OS_UPDATE.updateLines, 750, () => { trophies.theme = "retro"; saveTrophies(); reboot(() => { award("forced_update"); flushEvents(); }); }); },
  osrollback() { runSeq("Rolling back Cupid OS", OS_UPDATE.rollbackLines, 650, () => { trophies.theme = "glass"; saveTrophies(); reboot(() => { award("nostalgic"); flushEvents(); }); }); },
  coupon() { if (game.coupon || game.virus) return; runSeq("Installing", COUPON.installLines, 700, () => { game.coupon = true; save(); render(); toast("🎟️ " + COUPON.appName + " is on your desktop!"); }); },
  close(el) {
    if (el.dataset.how) { const r = close(ui.sel, el.dataset.how); if (r !== "ok") toast(CLOSE_MSG[r] || CLOSE_MSG.nope); render(); flushEvents(); return; }
    closeWin(el.dataset.id); render();
  },
  max(el) { const p = ui.pos[el.dataset.id]; p.max = !p.max; render(); },
  focus(el) { ui.pos[el.dataset.id].z = ++ui.z; render(); },
  clockin() { clockIn(val("w-name")); introShift(); render(); },
  start() { startShift(); ui.sel = null; ui.tab = "queue"; ui.last = Date.now(); openWin("chart"); openWin("cupiddesk"); render(); flushEvents(); },
  next() { nextShift(); ui.sel = null; render(); flushEvents(); },
  newgame() { const name = game.cupid && game.cupid.name; wipeGame(); clockIn(name); introShift(); ui.sel = null; ui.mailSel = null; ui.sentSel = null; ui.compose = null; ui.page = null; render(); },
  pause() { togglePause(); ui.last = Date.now(); render(); },
  tab(el) { ui.tab = el.dataset.t; render(); },
  select(el) { ui.sel = +el.dataset.id; ui.chatJump = true; render(); },
  back() { ui.sel = null; render(); },
  pickup() { pickUp(ui.sel); ui.tab = "mine"; render(); },
  ask() { askDetails(ui.sel); render(); },
  reply(el) { reply(ui.sel, +el.dataset.i); render(); flushEvents(); },
  pchoice(el) { pigeonChoice(ui.sel, el.dataset.c); render(); flushEvents(); },
  sound() { game.sound = !game.sound; save(); render(); },
  search() {
    ui.search = val("q") || ""; ui.page = ui.search ? "search" : null; ui.job = null;
    if (ui.search && isDevSearch(ui.search)) { award("dev_found"); setTimeout(() => { devMail(); render(); flushEvents(); }, 2500); render(); flushEvents(); return; }
    if (ui.search) {
      const h = findHidden(ui.search);
      const v = !h && vpnActive() ? findVpnPage(ui.search) : null;
      if (h) { trophies.found[h.keys[0]] = 1; if (HIDDEN_PAGES.every((p) => trophies.found[p.keys[0]])) award("hidden_all"); }
      else if (v) { trophies.found["vpn:" + v.keys[0]] = 1; if (VPN_PAGES.every((p) => trophies.found["vpn:" + p.keys[0]])) award("vpn_all"); }
      else if (!vpnActive()) { trophies.restricted++; if (trophies.restricted >= 5) award("nosy"); }
      saveTrophies();
    }
    render(); flushEvents();
  },
  trophies() { ui.page = "trophies"; render(); },
  dev(el) { devDo(el.dataset.do); render(); flushEvents(); },
  buy(el) {
    const id = el.dataset.id;
    if (buy(id)) { toast("🛍️ Bought! " + ({ vpn: "Birb Connections is now in your browser.", wing: "A spare wing is ready to save your next disaster.", plant: "Your plant is on the desktop." }[id] || "")); SFX.closed(); }
    render(); flushEvents();
  },
  vpn() { game.vpnOn = !game.vpnOn; save(); render(); },
  goodie(el) { if (claimGoodie(el.dataset.id)) { const w = WALLPAPERS.find((x) => x.id === el.dataset.id); toast("🎁 New wallpaper: " + w.name + "! Free in the Cupid Shop."); SFX.closed(); } render(); flushEvents(); },
  wallpaper(el) { setWallpaper(el.dataset.id); render(); },
  goto(el) { ui.search = el.dataset.q; const h = findHidden(ui.search); if (h) { trophies.found[h.keys[0]] = 1; if (HIDDEN_PAGES.every((p) => trophies.found[p.keys[0]])) award("hidden_all"); saveTrophies(); } ui.page = "search"; ui.job = null; render(); flushEvents(); },
  home() { ui.page = null; ui.search = ""; render(); },
  article(el) { ui.page = "article"; ui.article = +el.dataset.i; trophies.articles[ui.article] = 1; saveTrophies(); if (Object.keys(trophies.articles).length >= 5) award("news_junkie"); render(); flushEvents(); },
  ptw() { const j = payToWork(); if (j) { ui.job = j; SFX.closed(); } render(); flushEvents(); },
  mail(el) { ui.mailSel = el.dataset.k; ui.compose = null; readMail(ui.mailSel); render(); },
  sentmail(el) { ui.sentSel = el.dataset.k; render(); },
  folder(el) { ui.folder = el.dataset.f; ui.compose = null; render(); },
  compose(el) { ui.compose = { mode: el.dataset.m, idx: null, party: null }; render(); const c = document.querySelector(".compose"); if (c) c.scrollIntoView({ block: "nearest" }); },
  cpick(el) { ui.compose.idx = +el.dataset.i; render(); },
  cto(el) { ui.compose.party = el.dataset.p; render(); },
  ccancel() { ui.compose = null; render(); },
  csend() {
    const c = ui.compose; if (!c) return;
    if (c.mode === "reply" && c.idx != null) { replyMail(ui.mailSel, c.idx); toast("✉️ Reply sent"); }
    else if (c.mode === "forward" && c.party) { if (forwardMail(ui.mailSel, c.party) === "ok") toast("✉️ Forwarded to " + PARTIES[c.party].name); }
    ui.compose = null; render(); flushEvents();
  },
  clockout() { clockOut(); closeWin("overtime"); ui.sel = null; render(); flushEvents(); },
  wipeall() { if (!confirm("Delete ALL game data, including trophies?")) return; wipeEverything(); ui.sel = null; ui.mailSel = null; ui.page = null; ui.open = []; openWin("cupiddesk"); render(); },
  emptytrash() { toast("The pigeons took the trash away. 🕊️"); },
  reset() { if (!confirm("Restart the game? Your trophies stay.")) return; wipeGame(); ui.sel = null; ui.mailSel = null; ui.page = null; ui.open = []; openWin("cupiddesk"); render(); }
};

document.addEventListener("click", (e) => { const el = e.target.closest("[data-act]"); if (el && !el.disabled && acts[el.dataset.act]) acts[el.dataset.act](el); });
document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-act-change]"); if (!el) return;
  setTriage(+el.dataset.id, el.dataset.actChange, el.value); render();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { if (e.target.id === "q") acts.search(); else if (e.target.id === "w-name") acts.clockin(); return; }
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const n = ui.sel && getNote(ui.sel);
  if (!n || n.state !== "Pending" || n.special || game.paused || !ui.open.includes("cupiddesk")) return;
  if (/^[1-4]$/.test(e.key)) acts.reply({ dataset: { i: +e.key - 1 } });
  else if (e.key.toLowerCase() === "d") acts.ask();
});

/* drag windows by their title bar, raise on click */
let drag = null;
document.addEventListener("pointerdown", (e) => {
  const w = e.target.closest(".win"); if (!w) return;
  const id = w.dataset.win;
  if (ui.pos[id].z !== ui.z) { ui.pos[id].z = ++ui.z; w.style.zIndex = ui.pos[id].z; document.querySelectorAll(".win.top").forEach((x) => x.classList.remove("top")); w.classList.add("top"); }
  const h = e.target.closest("[data-drag]");
  if (h && !e.target.closest("button") && !ui.pos[id].max && window.innerWidth > 760) drag = { id, el: w, sx: e.clientX, sy: e.clientY, l: w.offsetLeft, t: w.offsetTop };
});
document.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const desk = $("#desktop");
  drag.el.style.left = Math.max(-drag.el.offsetWidth + 80, Math.min(desk.clientWidth - 80, drag.l + e.clientX - drag.sx)) + "px";
  drag.el.style.top = Math.max(0, Math.min(desk.clientHeight - 40, drag.t + e.clientY - drag.sy)) + "px";
});
document.addEventListener("pointerup", () => { if (drag) { ui.pos[drag.id].x = drag.el.offsetLeft; ui.pos[drag.id].y = drag.el.offsetTop; drag = null; } });
document.addEventListener("visibilitychange", () => { ui.last = Date.now(); });

function finishBoot() {
  if (ui.booted) return;
  ui.booted = true; ui.last = Date.now();
  render(); // build the desktop first so windows can measure it
  if (game.shift && game.shift.status === "running") { openWin("chart"); game.paused = true; save(); } // resume where you left off
  if (game.shift && game.shift.status === "timeover") openWin("overtime");
  openWin("cupiddesk");
  render();
}

render();
// Add ?dev to the address (index.html?dev) to skip the boot screen while testing.
setTimeout(finishBoot, /[?&]dev\b/.test(location.search) ? 0 : 2200);
setInterval(tick, 250);
