/* English, lah! : écrans, parcours des stations, correction au stylo et progression. */

/* ---------- Données ---------- */
const FAMILIES = {
  time:   {name:"Les temps",      c:"var(--f-time)"},
  vocab:  {name:"Le vocabulaire", c:"var(--f-vocab)"},
  struct: {name:"Les structures", c:"var(--f-struct)"},
  mix:    {name:"Tout mélangé",   c:"var(--f-mix)"}
};
const FAMILY_OF = {pp:"time", since:"time", yet:"time", irr:"time", ff:"vocab", prep:"vocab", ing:"struct", q:"struct", tr:"mix", weak:"mix"};
const SHORT = {pp:"Present perfect", since:"Since, for", yet:"Yet, ever", irr:"Irréguliers", ff:"Faux amis", prep:"Prépositions", ing:"To ou -ing", q:"Questions", tr:"Traduction"};
const RADAR_AXES = ["pp", "since", "yet", "irr", "ff", "prep", "ing", "q", "tr"];
const KIND_LABEL = {c:"Choisis", f:"Complète", t:"Traduis en anglais", e:"Corrige la phrase"};

const ITEMS = {};
TOPICS.forEach(t => {
  t.ids = t.items.map((it, i) => {
    const id = t.id + "-" + i;
    const fix = EXPLAIN_FIX[id] || [];
    ITEMS[id] = {
      id, topic: t.id, k: it[0], q: PROMPT_FIX[id] || it[1],
      a: it[2].concat(EXTRA_ANSWERS[id] || []), x: fix[0] || it[3], tip: fix[1] || it[4] || "",
      w: Object.assign({}, WHY_NOT[id] || {}, WHY_NOT_TYPED[id] || {})
    };
    return id;
  });
});
const topicById = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const ORDER = ["weak", "pp", "since", "yet", "irr", "ff", "prep", "ing", "q", "tr"].filter(id => topicById[id]);

/* ---------- État ---------- */
let S = EMPTY_STATE();
function save(){ S.updatedAt = Date.now(); Store.push(S); }
const reviewIds = () => Object.keys(S.review).filter(id => ITEMS[id]);
const mastered = id => { const st = S.items[id]; return !!(st && st.ok > 0 && !S.review[id]); };

/* ---------- Outils ---------- */
const $ = sel => document.querySelector(sel);
const $app = () => document.getElementById("view");
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, one, many) => n + " " + (n > 1 ? many : one);
function toast(msg){ const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
function miniRing(pct, color, size = 24){
  const stroke = 3, r = (size - stroke) / 2, c = 2 * Math.PI * r, d = Math.max(0, Math.min(1, pct / 100)) * c;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true" style="flex:none">
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--raised)" stroke-width="${stroke}"/>
    ${d > 0 ? `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${d} ${c}" transform="rotate(-90 ${size/2} ${size/2})"/>` : ""}
  </svg>`;
}
const I = (d, size = 20, sw = 1.6) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  back: I('<path d="M15 5l-7 7 7 7"/>', 18),
  chev: I('<path d="M9 6l6 6-6 6"/>', 16),
  check: I('<path d="m5 12.5 4.5 4.5L19 7"/>', 16, 2),
  x: I('<path d="M6 6l12 12M18 6 6 18"/>', 16, 2),
  speak: I('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>', 16),
  stations: I('<path d="M12 3l8.5 6.2-3.2 10H6.7L3.5 9.2z"/><path d="M12 8l4 2.9-1.5 4.6h-5L8 10.9z"/>', 22),
  errors: I('<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/>', 22),
  speed: I('<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>', 22),
  me: I('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.3 7.5-5.3s6.1 1.7 7.5 5.3"/>', 22)
};

/* ---------- Voix ---------- */
let voice = null;
function pickVoice(){ try { const vs = speechSynthesis.getVoices(); voice = vs.find(v => v.name === "Daniel") || vs.find(v => v.lang === "en-GB") || vs.find(v => (v.lang || "").startsWith("en")) || null; } catch(e) {} }
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch(e) {}
const canSpeak = typeof window.speechSynthesis !== "undefined";
function speak(text){ try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.lang = voice ? voice.lang : "en-GB"; u.rate = .95; speechSynthesis.speak(u); } catch(e) {} }

/* ---------- Navigation ---------- */
let session = null, timerId = null, tab = "stations", openStation = null;
const WIDE = matchMedia("(min-width: 960px)");
function setTab(name){
  tab = name; session = null; clearInterval(timerId);
  document.body.classList.remove("in-session");
  document.querySelectorAll(".tabbar button").forEach(b => b.setAttribute("aria-current", b.dataset.tab === name ? "page" : "false"));
  $app().dataset.tab = name;
  ({stations: homeView, errors: errorsView, speed: speedView, me: meView})[name]();
  window.scrollTo(0, 0);
}

/* ---------- Radar : une branche par station, ce qui est acquis et ce qui est vu ---------- */
function radarSVG(){
  const W = 340, H = 300, cx = W / 2, cy = 150, R = 104, n = RADAR_AXES.length;
  const ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
  const pt = (i, f) => [cx + Math.cos(ang(i)) * R * f, cy + Math.sin(ang(i)) * R * f];
  const poly = vals => vals.map((v, i) => pt(i, Math.max(.02, v)).map(x => x.toFixed(1)).join(",")).join(" ");
  const data = RADAR_AXES.map(id => { const t = topicById[id]; return {id, m: t.ids.filter(mastered).length / t.ids.length, s: t.ids.filter(x => S.items[x]).length / t.ids.length}; });
  const grid = [.25, .5, .75, 1].map(f => `<polygon class="grid" points="${RADAR_AXES.map((_, i) => pt(i, f).join(",")).join(" ")}"/>`).join("");
  const axes = RADAR_AXES.map((_, i) => { const [x, y] = pt(i, 1); return `<line class="axis" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`; }).join("");
  const labels = data.map((d, i) => {
    const [x, y] = pt(i, 1.2), a = Math.cos(ang(i));
    const anchor = Math.abs(a) < .2 ? "middle" : a > 0 ? "start" : "end";
    const dy = Math.sin(ang(i)) < -.9 ? -4 : Math.sin(ang(i)) > .5 ? 10 : 4;
    return `<text x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}">${esc(SHORT[d.id])}<tspan class="v" x="${x.toFixed(1)}" dy="13" text-anchor="${anchor}">${Math.round(d.m * 100)} %</tspan></text>`;
  }).join("");
  const dots = data.map((d, i) => d.m > 0 ? `<circle class="pt" cx="${pt(i, d.m)[0].toFixed(1)}" cy="${pt(i, d.m)[1].toFixed(1)}" r="2.6"/>` : "").join("");
  return `<svg class="radar" viewBox="-40 -6 ${W + 80} ${H + 16}" role="img" aria-label="Progression par station : ${data.map(d => SHORT[d.id] + " " + Math.round(d.m * 100) + " %").join(", ")}">
    ${grid}${axes}<polygon class="seen" points="${poly(data.map(d => d.s))}"/><polygon class="mastered" points="${poly(data.map(d => d.m))}"/>${dots}${labels}</svg>`;
}

/* ---------- État d'une station ---------- */
function stationState(t){
  const total = t.ids.length;
  const seen = t.ids.filter(id => S.items[id]).length;
  const m = t.ids.filter(mastered).length;
  const errs = t.ids.filter(id => S.review[id]).length;
  const cur = S.current[t.id];
  if (cur) { const answered = Object.keys(cur.first).length; return {kind:"run", total, m, errs, answered, pct: Math.round(answered / total * 100)}; }
  if (seen === total) return {kind: errs ? "done" : "mastered", total, m, errs, pct: Math.round(m / total * 100)};
  return {kind: seen ? "partial" : "new", total, m, errs, seen, pct: Math.round(m / total * 100)};
}
function stationRow(t){
  const F = FAMILIES[FAMILY_OF[t.id]], st = stationState(t), open = openStation === t.id;
  let line, actions;
  if (st.kind === "run") { line = `<span>En cours · question ${st.answered + 1}</span>`; actions = `<button class="btn primary sm" data-resume="${t.id}">Reprendre</button><button class="btn secondary sm" data-restart="${t.id}">Recommencer</button>`; }
  else if (st.kind === "done") { line = `<span><span class="good">Terminée</span> · <span class="warn">${plural(st.errs, "erreur", "erreurs")}</span></span>`; actions = `<button class="btn primary sm" data-errors="${t.id}">Retravailler mes erreurs</button><button class="btn secondary sm" data-restart="${t.id}">Refaire</button>`; }
  else if (st.kind === "mastered") { line = `<span class="good">Maîtrisée</span>`; actions = `<button class="btn secondary sm" data-restart="${t.id}">Refaire la station</button>`; }
  else if (st.kind === "partial") { line = `<span>${st.seen} sur ${st.total} déjà vues${st.errs ? ` · <span class="warn">${plural(st.errs, "erreur", "erreurs")}</span>` : ""}</span>`; actions = `<button class="btn primary sm" data-restart="${t.id}">Faire la station</button>${st.errs ? `<button class="btn secondary sm" data-errors="${t.id}">Mes erreurs</button>` : ""}`; }
  else { line = `<span>${t.id === "weak" ? "Faite à partir de tes erreurs" : "Pas encore commencée"}</span>`; actions = `<button class="btn primary sm" data-restart="${t.id}">Commencer</button>`; }
  return `<li class="st ${open ? "open" : ""}">
    <button class="st-row" data-toggle="${t.id}" aria-expanded="${open}">${miniRing(st.kind === "run" ? st.pct : st.pct, F.c)}
      <span class="st-txt"><b>${esc(t.title)}</b>${line}</span>
      <span class="st-count">${st.m}/${st.total}</span><span class="chev">${ICONS.chev}</span>
    </button>
    <div class="st-more" ${open ? "" : "hidden"}><p class="traps">${esc(t.traps)}</p><div class="row">${actions}</div></div>
  </li>`;
}
function wireStationButtons(root){
  root.querySelectorAll("[data-resume]").forEach(b => b.onclick = () => resumeTopic(b.dataset.resume));
  root.querySelectorAll("[data-restart]").forEach(b => b.onclick = () => startTopic(b.dataset.restart));
  root.querySelectorAll("[data-errors]").forEach(b => b.onclick = () => startErrors(b.dataset.errors));
  root.querySelectorAll("[data-toggle]").forEach(b => b.onclick = () => {
    const li = b.closest(".st"), more = li.querySelector(".st-more"), isOpen = !li.classList.contains("open");
    root.querySelectorAll(".st.open").forEach(o => { o.classList.remove("open"); o.querySelector(".st-more").hidden = true; o.querySelector("[data-toggle]").setAttribute("aria-expanded", "false"); });
    if (isOpen) { li.classList.add("open"); more.hidden = false; b.setAttribute("aria-expanded", "true"); openStation = b.dataset.toggle; } else openStation = null;
  });
}

/* ---------- Écran Stations ---------- */
function homeView(){
  const all = Object.keys(ITEMS), m = all.filter(mastered).length, rv = reviewIds().length;
  if (openStation === null) { const run = ORDER.find(id => S.current[id]); openStation = run || (Object.keys(S.items).length ? null : "weak"); }
  $app().innerHTML = `
  <div class="brand"><img src="icon-32.png" alt="" width="20" height="20">English, lah!</div>
  <div class="home-grid"><div class="home-main">
  <section class="overview">
    <h1>Ta progression</h1>
    <div class="figure"><b>${m}</b><span class="sec">sur ${all.length} questions acquises</span></div>
  </section>
  <div class="radar-wrap">${radarSVG()}<div class="legend"><span><i></i>Acquises</span><span><i class="dash"></i>Déjà vues</span></div></div>
  ${rv ? `<button class="errors-row" id="go-errors"><span>${plural(rv, "erreur", "erreurs")} à retravailler</span><span class="go">Retravailler</span></button>` : ""}
  </div><div class="home-side">
  <div class="list-head"><h2>Stations</h2><span class="label">${ORDER.length} stations</span></div>
  <ul class="stations">${ORDER.map(id => stationRow(topicById[id])).join("")}</ul>
  </div></div>`;
  wireStationButtons($app());
  const ge = $("#go-errors"); if (ge) ge.onclick = () => setTab("errors");
}

/* ---------- Écran Erreurs ---------- */
function errorsView(){
  const rv = reviewIds();
  const groups = ORDER.map(id => ({t: topicById[id], ids: topicById[id].ids.filter(x => S.review[x])})).filter(g => g.ids.length);
  $app().innerHTML = `
  <header class="page-head"><h1>Mes erreurs</h1><p>${rv.length ? `${plural(rv.length, "question", "questions")} à retravailler. Une erreur sort de la liste dès que tu la réussis lors d'un nouveau passage` : "Aucune erreur à retravailler pour l'instant. Fais une station pour en trouver"}</p></header>
  ${rv.length ? `<button class="btn primary block" id="all-errors">Tout retravailler (${Math.min(rv.length, 20)} questions)</button>` : ""}
  <div class="err-groups">${groups.map(g => `<section>
    <div class="err-head"><h3><span class="dot" style="background:${FAMILIES[FAMILY_OF[g.t.id]].c}"></span>${esc(g.t.title)}</h3><button class="chip" data-errors="${g.t.id}">Retravailler ${g.ids.length}</button></div>
    <ul class="err-list">${g.ids.map(id => `<li><span class="q">${esc(ITEMS[id].q)}</span><span class="a">${esc(answerShown(ITEMS[id]))}</span></li>`).join("")}</ul>
  </section>`).join("")}</div>`;
  const ae = $("#all-errors"); if (ae) ae.onclick = () => begin("review", "Toutes mes erreurs", shuffle(rv).slice(0, 20));
  wireStationButtons($app());
}

/* ---------- Écran Speed round ---------- */
function speedView(){
  const n = Object.keys(ITEMS).filter(id => ITEMS[id].k === "c").length;
  $app().innerHTML = `
  <header class="page-head"><h1>Speed round</h1><p>Dix questions à choix, dix secondes chacune, au feeling. Celles que tu rates le plus reviennent en priorité</p></header>
  <section class="speed"><span class="big">10 × 10 s</span><span class="label">${n} questions en stock, toutes stations confondues</span><button class="btn primary block" id="go-speed">Lancer le speed round</button></section>`;
  $("#go-speed").onclick = () => startSpeed();
}

/* ---------- Écran Moi ---------- */
const SYNC_TEXT = {local:"Progression enregistrée sur cet appareil (mode démo)", syncing:"Synchronisation…", synced:"Progression synchronisée sur tous tes appareils", offline:"Hors connexion : tes réponses partiront au retour du réseau", error:"La synchronisation n'a pas marché. Elle réessaiera à ta prochaine réponse"};
function meView(){
  $app().innerHTML = `
  <header class="page-head"><h1>Moi</h1></header>
  <div class="me-grid"><div class="me-col">
  <section class="panel me-account">
    <h3>Compte</h3>
    <p>${DEMO ? "Mode démo : aucun compte, rien n'est envoyé" : esc(Store.email)}</p>
    <p class="label" id="sync-line">${SYNC_TEXT[Store.syncState]}</p>
    <div class="row">${DEMO ? `<a class="btn primary sm" href="./">Me connecter</a>` : `<button class="btn secondary sm" id="logout">Me déconnecter</button>`}</div>
  </section>
  <section class="panel">
    <h3>Installer sur ton téléphone</h3>
    <p class="sec">iPhone : ouvre l'app dans Safari, touche Partager puis « Sur l'écran d'accueil ». Android : menu ⋮ puis « Installer l'application ».</p>
  </section>
  <section class="panel">
    <h3>Remettre à zéro</h3>
    <p class="sec">Efface ta progression (stations, erreurs). Tes phrases sont gardées.</p>
    <div class="row"><button class="btn danger sm" id="reset">Tout remettre à zéro</button></div>
  </section>
  ${DEMO ? "" : `<section class="panel">
    <h3>Supprimer mon compte</h3>
    <p class="sec">Efface pour de bon ton compte, ta progression, tes phrases et l'historique de tes réponses. Pour confirmer, entre ton mot de passe.</p>
    <form id="delete-form" class="login" novalidate>
      <input id="delete-pw" type="password" autocomplete="current-password" required aria-label="Mot de passe" placeholder="Mot de passe">
      <p class="form-error" id="delete-error" role="alert"></p>
      <div class="row"><button class="btn danger sm" type="submit" id="delete-btn">Supprimer mon compte</button></div>
    </form>
  </section>`}
  <p class="sec me-privacy"><a class="link" href="privacy-policy.html">Confidentialité</a></p>
  </div><div class="me-col">
  <section class="panel me-phrases">
    <h3>Mes phrases</h3>
    <p class="sec">Écris des phrases vraies sur ta vie, puis copie-les pour les faire corriger par Claude</p>
    <div class="phrases">${PHRASES.map((p, i) => `<label class="phrase"><b>${esc(p[0])}</b><span>${esc(p[1])}</span><textarea id="ph-${i}" data-i="${i}" rows="2">${esc(S.phrases[i] || "")}</textarea></label>`).join("")}</div>
    <div class="row"><button class="btn primary sm" id="copy-ph">Copier pour Claude</button></div>
    <div id="copyzone"></div>
  </section>
  </div></div>`;
  $app().querySelectorAll("textarea[data-i]").forEach(t => t.addEventListener("input", () => { S.phrases[t.dataset.i] = t.value; S.phrasesAt = Date.now(); save(); }));
  $("#copy-ph").onclick = () => {
    const filled = PHRASES.map((p, i) => [p[0], (S.phrases[i] || "").trim()]).filter(x => x[1]);
    if (!filled.length) return toast("Écris au moins une phrase d'abord");
    copyText("Peux-tu corriger mes phrases en anglais (English, lah!) ?\n\n" + filled.map((x, i) => `${i + 1}. ${x[0]}\n${x[1]}`).join("\n\n"), $("#copyzone"));
  };
  const lo = $("#logout"); if (lo) lo.onclick = () => Store.signOut();
  const df = $("#delete-form");
  if (df) df.onsubmit = async e => {
    e.preventDefault();
    const btn = $("#delete-btn"), err = $("#delete-error");
    if (!btn.dataset.armed) { btn.dataset.armed = "1"; btn.textContent = "Touche encore pour tout supprimer"; return; }
    btn.disabled = true; err.textContent = "";
    try { await Store.deleteAccount($("#delete-pw").value); }
    catch(x) { err.textContent = authMessage(x); btn.disabled = false; }
  };
  const rs = $("#reset");
  rs.onclick = () => {
    if (rs.dataset.armed) { const ph = S.phrases, pa = S.phrasesAt; S = EMPTY_STATE(); S.phrases = ph; S.phrasesAt = pa; S.resetAt = Date.now(); save(); toast("Progression remise à zéro"); setTab("me"); }
    else { rs.dataset.armed = "1"; rs.textContent = "Touche encore pour tout effacer"; setTimeout(() => { if (rs.isConnected) { rs.dataset.armed = ""; rs.textContent = "Tout remettre à zéro"; } }, 4000); }
  };
}
function copyText(text, zone){
  const fallback = () => { if (!zone) return toast("Copie impossible"); zone.innerHTML = `<p class="label">Sélectionne le texte et copie-le</p><textarea class="copybox" readonly></textarea>`; const ta = zone.querySelector("textarea"); ta.value = text; ta.focus(); ta.select(); };
  try { navigator.clipboard.writeText(text).then(() => toast("Copié : colle-le dans Claude"), fallback); } catch(e) { fallback(); }
}

/* ---------- Lancement des passages ---------- */
function begin(mode, title, queue, topicId, opts = {}){
  session = {mode, title, topicId, queue, idx: 0, first: {}, again: new Set(), given: {}, answered: false, ended: false,
             sid: Date.now() + "-" + Math.random().toString(36).slice(2, 8), persist: !!opts.persist, errors: !!opts.errors};
  if (session.persist) persist();
  render();
}
function persist(){
  const s = session; if (!s || !s.persist) return;
  S.current[s.topicId] = {queue: s.queue, idx: s.idx + (s.answered ? 1 : 0), first: s.first, again: [...s.again], sid: s.sid, t: Date.now()};
  save();
}
function startTopic(id){ const t = topicById[id]; delete S.current[id]; openStation = id; begin("topic", t.title, shuffle(t.ids), id, {persist: true}); }
function resumeTopic(id){
  const t = topicById[id], c = S.current[id];
  if (!c) return startTopic(id);
  openStation = id;
  session = {mode: "topic", title: t.title, topicId: id, queue: c.queue.filter(x => ITEMS[x]), idx: c.idx, first: c.first, again: new Set(c.again), given: {}, answered: false, ended: false, sid: c.sid, persist: true, errors: false};
  if (session.idx >= session.queue.length) return end();
  render();
}
function startErrors(id){ const ids = topicById[id].ids.filter(x => S.review[x]); if (!ids.length) return setTab("stations"); openStation = id; begin("topic", topicById[id].title, shuffle(ids), id, {errors: true}); }
function startSpeed(){
  const ids = Object.keys(ITEMS).filter(id => ITEMS[id].k === "c");
  const w = id => (S.review[id] ? 0 : !S.items[id] ? 1 : 2 + Math.min(S.items[id].ok, 4)) + Math.random() * 1.6;
  begin("speed", "Speed round", shuffle(ids.sort((a, b) => w(a) - w(b)).slice(0, 10)));
}

/* ---------- Une question ---------- */
function trailHTML(s){
  const order = [...new Set(s.queue)], cur = s.queue[s.idx];
  return `<div class="trail" id="trail" aria-hidden="true">${order.map(id => {
    let cls = id in s.first ? (s.first[id] ? "ok" : "ko") : "";
    if (id === cur && !s.ended && !(id in s.first)) cls = "cur";
    return `<i class="${cls}"></i>`;
  }).join("")}</div>`;
}
function promptHTML(item){
  let q = esc(item.q);
  if (item.k === "c" || item.k === "f") q = q.replace("___", '<span class="blank" aria-label="trou"></span>');
  return q;
}
const cleanQ = q => q.replace(/\s*\([^)]*\)/g, "");
function answerShown(item){ return item.k === "t" || item.k === "e" ? item.a[0] : fullSentence(item); }

/* La correction au stylo : le mot faux est barré, le bon est écrit à la main au-dessus. */
const fixHTML = (was, now) => `<span class="fix${was ? "" : " ins"}"><span class="was">${was ? esc(was) : "&nbsp;"}</span>${now ? `<span class="now">${esc(now)}</span>` : ""}</span>`;
function penBlank(item, given, ok){
  const correct = item.a[0], [left, right] = cleanQ(item.q).split("___");
  const mid = ok ? `<span class="okword">${esc(correct)}</span>` : fixHTML(given, correct);
  return `<p class="penned">${esc(left)}${mid}${esc(right || "")}</p>`;
}
function penSentence(givenRaw, bestRaw){
  const tok = s => s.trim().split(/\s+/).filter(Boolean);
  const key = w => norm(w.replace(/[.,!?;:«»"]/g, ""));
  const a = tok(givenRaw), b = tok(bestRaw), ka = a.map(key), kb = b.map(key);
  const m = a.length, n = b.length, L = Array.from({length: m + 1}, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = ka[i] === kb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops = []; let i = 0, j = 0;
  while (i < m && j < n) { if (ka[i] === kb[j]) { ops.push(["=", b[j]]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) ops.push(["-", a[i++]]); else ops.push(["+", b[j++]]); }
  while (i < m) ops.push(["-", a[i++]]); while (j < n) ops.push(["+", b[j++]]);
  const out = []; let del = [], ins = [];
  const flush = () => { if (del.length || ins.length) out.push(fixHTML(del.join(" "), ins.join(" "))); del = []; ins = []; };
  ops.forEach(([o, w]) => { if (o === "=") { flush(); out.push(esc(w)); } else if (o === "-") del.push(w); else ins.push(w); });
  flush();
  return `<p class="penned">${out.join(" ")}</p>`;
}

function render(){
  clearInterval(timerId);
  document.body.classList.add("in-session");
  const s = session, id = s.queue[s.idx], item = ITEMS[id], topic = topicById[item.topic];
  const F = FAMILIES[FAMILY_OF[item.topic]];
  const unique = new Set(s.queue).size, done = Object.keys(s.first).length;
  const isRetry = s.again.has(id) && s.first[id] === false;
  const showRule = s.mode === "topic";
  let body;
  if (item.k === "c") {
    body = `<div class="tiles">${shuffle(item.a).map((o, i) => `<button class="tile" data-opt="${esc(o)}"><span class="key">${"ABCD"[i]}</span><span class="opt">${esc(o)}</span><span class="mark"></span></button>`).join("")}</div>`;
  } else {
    body = `<input class="answer" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" value="${item.k === "e" ? esc(item.q) : ""}" placeholder="${item.k === "f" ? "Le mot manquant" : "Ta phrase en anglais"}" aria-label="Ta réponse">
      <button class="btn primary block" id="check">Vérifier</button>`;
  }
  const where = s.mode === "speed" ? "Speed round" : s.mode === "review" ? "Erreurs" : s.errors ? "Mes erreurs" : FAMILIES[FAMILY_OF[s.topicId]].name;
  $app().dataset.tab = "session";
  $app().innerHTML = `
  <div class="session-grid"><div class="session-main">
  <div class="s-head">
    <button class="icon-btn" id="back" aria-label="Retour aux stations">${ICONS.back}</button>
    <div class="s-title"><span>${esc(where)}</span><h2>${esc(s.title)}</h2></div>
    <span class="s-count">${Math.min(done + 1, unique)}/${unique}</span>
  </div>
  ${s.mode === "speed" ? `<div class="timer"><i id="tbar"></i></div>` : ""}
  <section class="card">
    <span class="kind"><span class="dot" style="background:${F.c}"></span>${KIND_LABEL[item.k]}${isRetry ? " · deuxième chance" : ""}${s.mode !== "topic" ? " · " + esc(topic.title) : ""}</span>
    <p class="prompt ${item.k === "t" ? "fr" : ""}">${promptHTML(item)}</p>
    ${body}
    <div id="fb"></div>
  </section>
  <div class="next-bar" id="nextbar" hidden><button class="btn primary block" id="next">Question suivante</button><span class="kbd-hint"><kbd>Entrée</kbd> pour continuer</span></div>
  </div><aside class="session-side">
  <div class="side-progress"><span class="label">Ta progression dans ce passage</span>${trailHTML(s)}</div>
  ${s.persist ? `<p class="hint">Tu peux quitter quand tu veux, la station reprendra ici</p>` : ""}
  ${item.k === "c" ? `<p class="kbd-hint side">Réponds au clavier : <kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> ou <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>, puis <kbd>Entrée</kbd></p>` : `<p class="kbd-hint side"><kbd>Entrée</kbd> pour vérifier, puis pour continuer</p>`}
  ${showRule ? `<details class="rule"><summary>La règle et les questions fréquentes</summary><div class="rule-body">${topic.rule}${(FAQ[topic.id] || []).length ? `<h4>Questions fréquentes</h4>${FAQ[topic.id].map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}` : ""}</div></details>` : ""}
  </aside></div>`;
  const rd = $app().querySelector("details.rule"); if (rd && WIDE.matches) rd.open = true;
  $("#back").onclick = () => setTab("stations");
  if (item.k === "c") $app().querySelectorAll(".tile").forEach(b => b.onclick = () => answer(b.dataset.opt));
  else {
    const inp = $("#ans");
    $("#check").onclick = () => answer(inp.value);
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && !s.answered) { e.preventDefault(); e.stopPropagation(); answer(inp.value); } });
    if (matchMedia("(hover: hover)").matches) setTimeout(() => { inp.focus(); if (item.k === "e") inp.setSelectionRange(inp.value.length, inp.value.length); }, 30);
  }
  s.answered = false;
  window.scrollTo(0, 0);
  if (s.mode === "speed") {
    const total = 10000, t0 = Date.now(), bar = $("#tbar");
    timerId = setInterval(() => { const left = Math.max(0, total - (Date.now() - t0)); if (bar) bar.style.width = (left / total * 100) + "%"; if (left <= 0) { clearInterval(timerId); answer(null, true); } }, 100);
  }
}

function record(id, ok){
  const st = S.items[id] || (S.items[id] = {ok: 0, ko: 0});
  const sid = session ? session.sid : 0, now = Date.now();
  st.t = now;
  if (ok) { st.ok++; if (S.review[id] && S.review[id].sid !== sid) { delete S.review[id]; st.rt = now; } }
  else { st.ko++; S.review[id] = {sid, t: now}; }
  save();
}
function whyNotFor(item, given){
  if (!given) return "";
  if (item.w[given]) return item.w[given];
  const g = norm(given), k = Object.keys(item.w).find(key => norm(key) === g);
  return k ? item.w[k] : "";
}

function answer(given, timedOut){
  const s = session; if (s.answered) return; s.answered = true; clearInterval(timerId);
  const id = s.queue[s.idx], item = ITEMS[id];
  const res = timedOut ? {status: "ko", best: item.a[0]} : check(item, given);
  const ok = res.status !== "ko", near = res.status === "near";
  if (!(id in s.first)) s.first[id] = ok;
  record(id, ok);
  const givenText = timedOut ? "" : String(given || "").trim();
  s.given[id] = givenText;
  Store.logAnswer({item: id, topic: item.topic, kind: item.k, prompt: item.q, given: timedOut ? "(temps écoulé)" : givenText, result: res.status, expected: res.best, mode: s.mode});
  if (!ok && !s.again.has(id)) { s.again.add(id); s.queue.splice(Math.min(s.idx + 3, s.queue.length), 0, id); }
  persist();
  const tr = $("#trail"); if (tr) tr.outerHTML = trailHTML(s);

  const textual = item.k === "t" || item.k === "e";
  if (item.k === "c") {
    $app().querySelectorAll(".tile").forEach(b => {
      b.disabled = true;
      if (b.dataset.opt === item.a[0]) { b.classList.add("good"); b.querySelector(".mark").innerHTML = `<span style="color:var(--ok)">${ICONS.check}</span>`; }
      else if (b.dataset.opt === given) b.classList.add("bad");
      else b.classList.add("dim");
    });
  } else {
    const inp = $("#ans"); inp.readOnly = true; inp.classList.add("done"); $("#check").hidden = true;
  }
  let penned = "";
  if (textual) penned = ok && !near ? `<p class="penned"><span class="okword">${esc(res.best)}</span></p>` : res.unchanged ? "" : penSentence(givenText, res.best);
  else penned = penBlank(item, givenText, ok);
  const others = textual ? item.a.filter(a => a !== res.best).slice(0, 3) : [];
  const whyNot = !ok ? whyNotFor(item, givenText) : "";
  const otherWhy = item.k === "c" ? item.a.slice(1).filter(o => o !== givenText && item.w[o]) : [];
  const verdict = near ? "Presque : une petite faute de frappe" : ok ? "Juste" : timedOut ? "Temps écoulé" : "Pas tout à fait";
  $("#fb").innerHTML = `
    <div class="verdict ${near ? "near" : ok ? "good" : "bad"}">${ok ? ICONS.check : ICONS.x}${verdict}</div>
    ${penned}
    ${res.unchanged ? `<p class="note">Tu as validé la phrase sans la modifier : elle contient une erreur à trouver. La bonne version : ${esc(res.best)}</p>` : ""}
    ${others.length ? `<p class="alts">Aussi accepté : ${others.map(esc).join(" · ")}</p>` : ""}
    <div class="explain">
      ${whyNot ? `<div><b>Pourquoi pas « ${esc(givenText)} » ?</b>${esc(whyNot)}</div>` : ""}
      <div><b>Pourquoi</b>${esc(item.x)}</div>
      ${item.tip ? `<div class="tip"><b>Astuce</b>${esc(item.tip)}</div>` : ""}
    </div>
    ${otherWhy.length ? `<details class="more"><summary>Et les autres choix ?</summary>${otherWhy.map(o => `<p><b>${esc(o)}</b> : ${esc(item.w[o])}</p>`).join("")}</details>` : ""}
    <div class="fb-actions">
      ${canSpeak ? `<button class="chip" id="say">${ICONS.speak}Écouter</button>` : ""}
      ${!ok && !timedOut && textual && norm(givenText) ? `<button class="chip" id="override">J'avais juste</button>` : ""}
      <button class="chip" id="ask">Je ne comprends toujours pas</button>
    </div>
    <div id="askzone"></div>`;
  $("#nextbar").hidden = false;
  $("#next").textContent = s.idx + 1 >= s.queue.length ? "Voir mon résultat" : "Question suivante";
  $("#next").onclick = next;
  const sy = $("#say"); if (sy) sy.onclick = () => speak(textual ? res.best : fullSentence(item));
  $("#ask").onclick = () => copyText(`J'ai une question sur un exercice d'anglais (English, lah!).\nChapitre : ${topicById[item.topic].title}\nÉnoncé : ${item.q}\nMa réponse : ${givenText || "(aucune)"}\nRéponse attendue : ${answerShown(item)}\nExplication donnée : ${item.x}\n\nMa question : `, $("#askzone"));
  const ov = $("#override");
  if (ov) ov.onclick = () => {
    s.first[id] = true;
    const st = S.items[id]; st.ko = Math.max(0, st.ko - 1); st.ok++; st.t = st.rt = Date.now(); delete S.review[id];
    const later = s.queue.lastIndexOf(id); if (later > s.idx) s.queue.splice(later, 1);
    Store.logAnswer({item: id, topic: item.topic, kind: item.k, prompt: item.q, given: givenText, result: "override", mode: s.mode});
    save(); toast("Noté : compté comme juste"); next();
  };
  setTimeout(() => { const nb = $("#next"); if (nb && matchMedia("(hover: hover)").matches) nb.focus({preventScroll: true}); }, 30);
}

function next(){
  const s = session; if (!s) return;
  s.idx++; s.answered = false;
  persist();
  if (s.idx >= s.queue.length) return end();
  render();
}

/* ---------- Fin d'un passage ---------- */
function end(){
  const s = session; clearInterval(timerId); s.ended = true;
  if (s.persist) { delete S.current[s.topicId]; S.doneAt[s.topicId] = Date.now(); }
  S.sessions++; save();
  const ids = Object.keys(s.first), good = ids.filter(id => s.first[id]).length, total = ids.length || 1;
  const isTopic = s.mode === "topic";
  const left = isTopic ? topicById[s.topicId].ids.filter(id => S.review[id]) : ids.filter(id => S.review[id]);
  const miss = ids.filter(id => !s.first[id]);
  const ratio = good / total;
  const title = s.errors ? "Erreurs retravaillées" : isTopic ? "Station terminée" : "Terminé";
  let msg;
  if (s.errors) msg = left.length ? `${plural(total - left.length, "erreur corrigée", "erreurs corrigées")}, il en reste ${left.length}. Refais-les dans un moment : c'est la répétition espacée qui fixe la règle.` : "Toutes les erreurs de cette station sont corrigées.";
  else msg = (ratio === 1 ? "Sans faute du premier coup." : ratio >= .8 ? "Très beau passage." : ratio >= .5 ? "Ça progresse." : "Passage difficile : c'est normal sur un point qui résiste.") + (left.length ? ` Il te reste ${plural(left.length, "erreur", "erreurs")} à retravailler.` : "");
  const list = s.errors ? left : miss;
  $app().dataset.tab = "end";
  $app().innerHTML = `
  <div class="s-head"><button class="icon-btn" id="back" aria-label="Retour aux stations">${ICONS.back}</button><div class="s-title"><span>${esc(title)}</span><h2>${esc(s.title)}</h2></div></div>
  <div class="end-grid"><div class="end-main">
  <section class="result">
    <span class="score">${good}<small>/${ids.length}</small></span>
    <span class="label">justes du premier coup</span>
    ${trailHTML(s)}
    <p>${msg}</p>
    <div class="col">
      ${left.length ? `<button class="btn primary block" id="retry">Retravailler mes ${plural(left.length, "erreur", "erreurs")}</button>` : ""}
      <button class="btn ${left.length ? "secondary" : "primary"} block" id="home">Retour aux stations</button>
    </div>
  </section>
  </div><div class="end-side">
  ${list.length ? `<h2>${s.errors ? "Ce qui reste à retravailler" : "Tes corrections"}</h2><ul class="corrections">${list.map(id => { const it = ITEMS[id], g = s.given[id], wn = g ? whyNotFor(it, g) : ""; return `<li class="correction">
    <p class="q">${esc(it.q)}</p>${g ? `<p class="yours">Ta réponse : <s>${esc(g)}</s></p>` : ""}<p class="a">${esc(answerShown(it))}</p>
    ${wn ? `<p class="x"><b>Pourquoi pas « ${esc(g)} » ?</b> ${esc(wn)}</p>` : ""}<p class="x">${esc(it.x)}</p>${it.tip ? `<p class="x tipline"><b>Astuce</b> ${esc(it.tip)}</p>` : ""}
  </li>`; }).join("")}</ul>` : ""}
  </div></div>`;
  $("#back").onclick = $("#home").onclick = () => setTab("stations");
  const r = $("#retry"); if (r) r.onclick = () => isTopic ? startErrors(s.topicId) : begin(s.mode, s.title, shuffle(left));
  window.scrollTo(0, 0);
}

/* ---------- Clavier (ordinateur) ---------- */
document.addEventListener("keydown", e => {
  if (!session || session.ended) return;
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "textarea") return;
  if (session.answered && e.key === "Enter" && tag !== "button") { e.preventDefault(); next(); return; }
  if (!session.answered && /^[1-4abcd]$/i.test(e.key) && tag !== "input") {
    const i = "1234".includes(e.key) ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase());
    const b = $app().querySelectorAll(".tile")[i]; if (b) b.click();
  }
});

/* ---------- Connexion ---------- */
function loginView(){
  document.body.classList.remove("has-nav", "in-session");
  document.getElementById("app").innerHTML = `
  <main class="login">
    <img src="icon-512.png" alt="" class="login-logo" width="88" height="88">
    <h1>English, lah!</h1>
    <p>Tes exercices d'anglais, faits à partir de tes erreurs. Ta progression te suit sur tous tes appareils.</p>
    <form id="login-form" novalidate>
      <label for="email">E-mail</label>
      <input id="email" type="email" autocomplete="email" inputmode="email" required>
      <label for="password">Mot de passe</label>
      <input id="password" type="password" autocomplete="current-password" required minlength="6">
      <p class="form-error" id="form-error" role="alert"></p>
      <button class="btn primary block" type="submit" id="signin">Me connecter</button>
      <button class="btn secondary block" type="button" id="signup">Créer mon compte</button>
      <button class="link" type="button" id="forgot">Mot de passe oublié</button>
    </form>
    <a class="link" href="?demo">Essayer sans compte</a>
    <a class="link" href="privacy-policy.html">Confidentialité</a>
  </main>`;
  const f = $("#login-form"), err = $("#form-error");
  const vals = () => [$("#email").value.trim(), $("#password").value];
  const run = async (fn, btn) => { err.textContent = ""; btn.disabled = true; try { await fn(); } catch(e) { err.textContent = authMessage(e); } btn.disabled = false; };
  f.onsubmit = e => { e.preventDefault(); const [m, p] = vals(); if (!m || !p) { err.textContent = "Entre ton e-mail et ton mot de passe."; return; } run(() => auth.signInWithEmailAndPassword(m, p), $("#signin")); };
  $("#signup").onclick = () => { const [m, p] = vals(); if (!m || p.length < 6) { err.textContent = "Entre ton e-mail et un mot de passe d'au moins 6 caractères."; return; } $("#password").setAttribute("autocomplete", "new-password"); run(() => auth.createUserWithEmailAndPassword(m, p), $("#signup")); };
  $("#forgot").onclick = () => { const [m] = vals(); if (!m) { err.textContent = "Entre ton e-mail, puis touche à nouveau « Mot de passe oublié »."; return; } run(async () => { await auth.sendPasswordResetEmail(m); toast("E-mail envoyé : regarde ta boîte de réception"); }, $("#forgot")); };
}

function shellView(){
  document.getElementById("app").innerHTML = `
  ${DEMO ? `<div class="demo-bar">Mode démo, rien n'est enregistré sur un compte · <a href="./">Me connecter</a></div>` : ""}
  <main id="view" class="view"></main>
  <nav class="tabbar" aria-label="Navigation principale">
    <div class="nav-brand"><img src="icon-32.png" alt="" width="24" height="24">English, lah!</div>
    <button data-tab="stations">${ICONS.stations}<span>Stations</span></button>
    <button data-tab="errors">${ICONS.errors}<span>Erreurs</span></button>
    <button data-tab="speed">${ICONS.speed}<span>Speed</span></button>
    <button data-tab="me">${ICONS.me}<span>Moi</span></button>
    <p class="nav-foot" id="nav-sync">${SYNC_TEXT[Store.syncState]}</p>
  </nav>`;
  document.body.classList.add("has-nav");
  document.querySelectorAll(".tabbar button").forEach(b => b.onclick = () => setTab(b.dataset.tab));
  document.body.classList.add("boot");
  setTimeout(() => document.body.classList.remove("boot"), 700);
  setTab("stations");
}

Store.onSync(st => { ["sync-line", "nav-sync"].forEach(id => { const l = document.getElementById(id); if (l) l.textContent = SYNC_TEXT[st]; }); });

function startApp(){
  if (DEMO || !auth) { Store.uid = null; S = Store.loadLocal(); Store.setSync("local"); shellView(); return; }
  auth.onAuthStateChanged(user => {
    if (!user) { Store.stop(); Store.uid = null; S = EMPTY_STATE(); loginView(); return; }
    Store.uid = user.uid; Store.email = user.email || "";
    S = Store.loadLocal();
    shellView();
    /* Ce qu'un autre appareil a fait arrive ici : on le fusionne, et on redessine si aucun exercice n'est en cours. */
    Store.start(() => S, merged => {
      S = merged;
      if (!session && (tab === "stations" || tab === "errors")) setTab(tab);
    });
  });
}

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
startApp();
