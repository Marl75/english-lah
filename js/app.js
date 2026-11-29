/* English, lah! : écrans, parcours des stations, correction et progression. */

/* ---------- Données ---------- */
const FAMILIES = {
  time:   {name:"Les temps",      short:"Temps",   c:"var(--terra)", soft:"var(--terra-soft)", ink:"var(--terra-ink)"},
  vocab:  {name:"Le vocabulaire", short:"Vocab",   c:"var(--green)", soft:"var(--green-soft)", ink:"var(--green-ink)"},
  struct: {name:"Les structures", short:"Struct.", c:"var(--blue)",  soft:"var(--blue-soft)",  ink:"var(--blue-ink)"},
  mix:    {name:"Tout mélangé",   short:"Mix",     c:"var(--ink)",   soft:"var(--soft)",       ink:"var(--ink)"}
};
const FAMILY_OF = {pp:"time", since:"time", yet:"time", irr:"time", ff:"vocab", prep:"vocab", ing:"struct", q:"struct", tr:"mix", weak:"mix"};
const KIND_LABEL = {c:"Choisis", f:"Complète", t:"Traduis", e:"Corrige la phrase"};
const KIND_COLOR = {c:"var(--terra)", f:"var(--blue)", t:"var(--green)", e:"var(--terra)"};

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
function ring(pct, color, size = 46, stroke = 6, label = ""){
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, d = Math.max(0, Math.min(1, pct / 100)) * c;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--track)" stroke-width="${stroke}"/>
    ${d > 0 ? `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${d} ${c}" transform="rotate(-90 ${size/2} ${size/2})"/>` : ""}
    ${label ? `<text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" class="ring-label" style="font-size:${Math.round(size * .26)}px">${label}</text>` : ""}
  </svg>`;
}
const ICONS = {
  check: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>`,
  back: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,
  speak: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>`,
  stations: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  errors: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg>`,
  speed: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 3 5 13h6l-1 8 8-10h-6z"/></svg>`,
  me: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.3 7.5-5.3s6.1 1.7 7.5 5.3"/></svg>`
};

/* ---------- Voix ---------- */
let voice = null;
function pickVoice(){ try { const vs = speechSynthesis.getVoices(); voice = vs.find(v => v.name === "Daniel") || vs.find(v => v.lang === "en-GB") || vs.find(v => (v.lang || "").startsWith("en")) || null; } catch(e) {} }
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch(e) {}
const canSpeak = typeof window.speechSynthesis !== "undefined";
function speak(text){ try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.lang = voice ? voice.lang : "en-GB"; u.rate = .95; speechSynthesis.speak(u); } catch(e) {} }

/* ---------- Navigation ---------- */
let session = null, timerId = null, tab = "stations";
function setTab(name){
  tab = name; session = null; clearInterval(timerId);
  document.body.classList.remove("in-session");
  document.querySelectorAll(".tabbar button").forEach(b => b.setAttribute("aria-current", b.dataset.tab === name ? "page" : "false"));
  ({stations: homeView, errors: errorsView, speed: speedView, me: meView})[name]();
  window.scrollTo(0, 0);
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
function stationCard(t, featured){
  const fam = FAMILIES[FAMILY_OF[t.id]], st = stationState(t);
  let status = "", btn = "";
  if (st.kind === "run") { status = `<span class="pill run">En cours · ${st.answered}/${st.total}</span>`; btn = `<button class="btn primary sm" data-resume="${t.id}">Reprendre</button><button class="btn ghost sm" data-restart="${t.id}">Recommencer</button>`; }
  else if (st.kind === "done") { status = `<span class="pill done">${ICONS.check}Terminée</span><span class="pill err">${plural(st.errs, "erreur", "erreurs")}</span>`; btn = `<button class="btn primary sm" data-errors="${t.id}">Retravailler mes erreurs</button><button class="btn ghost sm" data-restart="${t.id}">Refaire</button>`; }
  else if (st.kind === "mastered") { status = `<span class="pill done">${ICONS.check}Maîtrisée</span>`; btn = `<button class="btn ghost sm" data-restart="${t.id}">Refaire la station</button>`; }
  else if (st.kind === "partial") { status = `<span class="pill">${st.seen}/${st.total} déjà vues</span>${st.errs ? `<span class="pill err">${plural(st.errs, "erreur", "erreurs")}</span>` : ""}`; btn = `<button class="btn primary sm" data-restart="${t.id}">Faire la station</button>${st.errs ? `<button class="btn ghost sm" data-errors="${t.id}">Mes erreurs</button>` : ""}`; }
  else { status = `<span class="pill">${t.ids.length} questions</span>`; btn = `<button class="btn primary sm" data-restart="${t.id}">Commencer</button>`; }
  return `<article class="station ${featured ? "featured" : ""}" style="--c:${fam.c};--cs:${fam.soft};--ci:${fam.ink}">
    <div class="station-top">${ring(st.pct, fam.c, 50, 6, st.pct + "%")}
      <div class="station-txt"><span class="eyebrow" style="color:${fam.ink}">${featured ? "Faite à partir de tes erreurs" : fam.name}</span><h3>${esc(t.title)}</h3><p class="traps">${esc(t.traps)}</p></div>
    </div>
    <div class="station-meta">${status}</div>
    <div class="station-actions">${btn}</div>
  </article>`;
}
function wireStationButtons(root){
  root.querySelectorAll("[data-resume]").forEach(b => b.onclick = () => resumeTopic(b.dataset.resume));
  root.querySelectorAll("[data-restart]").forEach(b => b.onclick = () => startTopic(b.dataset.restart));
  root.querySelectorAll("[data-errors]").forEach(b => b.onclick = () => startErrors(b.dataset.errors));
}

/* ---------- Écran Stations ---------- */
function homeView(){
  const all = Object.keys(ITEMS), m = all.filter(mastered).length, rv = reviewIds().length;
  const famStats = ["time", "vocab", "struct"].map(f => {
    const ts = ORDER.filter(id => FAMILY_OF[id] === f).map(id => topicById[id]);
    const done = ts.filter(t => ["done", "mastered"].includes(stationState(t).kind)).length;
    const ids = ts.flatMap(t => t.ids), pm = Math.round(ids.filter(mastered).length / ids.length * 100);
    return {f, done, n: ts.length, pm};
  });
  const first = !Object.keys(S.items).length;
  $app().innerHTML = `
  <header class="hello">
    <div class="hello-txt"><p class="eyebrow">English, lah!</p><h1>${first ? "Welcome, lah!" : "Hello again!"}</h1><p class="muted">${first ? "Commence par la station « Tes pièges » : elle est faite à partir de tes erreurs." : `${m} questions acquises sur ${all.length}.`}</p></div>
    ${ring(Math.round(m / all.length * 100), "var(--terra)", 74, 9, Math.round(m / all.length * 100) + "%")}
  </header>
  <div class="families">${famStats.map(s => { const F = FAMILIES[s.f]; return `<div class="fam" style="background:${F.soft};color:${F.ink}">${ring(s.pm, F.c, 30, 4)}<div><b>${F.short}</b><span>${s.done}/${s.n} stations</span></div></div>`; }).join("")}</div>
  ${rv ? `<button class="errors-cta" id="go-errors"><span><b>${plural(rv, "erreur", "erreurs")} à retravailler</b><span class="muted">Une erreur sort de la liste dès que tu la réussis lors d'un nouveau passage.</span></span><span class="go">Go</span></button>` : ""}
  <h2 class="section">Stations</h2>
  <div class="stations">${ORDER.map((id, i) => stationCard(topicById[id], i === 0)).join("")}</div>`;
  wireStationButtons($app());
  const ge = $("#go-errors"); if (ge) ge.onclick = () => setTab("errors");
}

/* ---------- Écran Erreurs ---------- */
function errorsView(){
  const rv = reviewIds();
  const byTopic = ORDER.map(id => ({t: topicById[id], ids: topicById[id].ids.filter(x => S.review[x])})).filter(g => g.ids.length);
  $app().innerHTML = `
  <header class="page-head"><h1>Mes erreurs</h1><p class="muted">${rv.length ? `${plural(rv.length, "question", "questions")} à retravailler. Une erreur sort de la liste dès que tu la réussis lors d'un nouveau passage.` : "Aucune erreur à retravailler. Fais une station pour en trouver !"}</p></header>
  ${rv.length ? `<button class="btn primary block" id="all-errors">Tout retravailler (${Math.min(rv.length, 20)} questions)</button>` : ""}
  <div class="err-groups">${byTopic.map(g => { const F = FAMILIES[FAMILY_OF[g.t.id]]; return `<section class="err-group" style="--c:${F.c};--cs:${F.soft};--ci:${F.ink}">
    <div class="err-head"><h3>${esc(g.t.title)}</h3><button class="btn ghost sm" data-errors="${g.t.id}">Retravailler (${g.ids.length})</button></div>
    <ul>${g.ids.map(id => `<li><span class="q">${esc(ITEMS[id].q)}</span><span class="a">${esc(answerShown(ITEMS[id]))}</span></li>`).join("")}</ul>
  </section>`; }).join("")}</div>`;
  const ae = $("#all-errors"); if (ae) ae.onclick = () => begin("review", "Toutes mes erreurs", shuffle(rv).slice(0, 20));
  wireStationButtons($app());
}

/* ---------- Écran Express ---------- */
function speedView(){
  const n = Object.keys(ITEMS).filter(id => ITEMS[id].k === "c").length;
  $app().innerHTML = `
  <header class="page-head"><h1>Speed round</h1><p class="muted">10 questions à choix, 10 secondes chacune, au feeling. Les questions que tu rates le plus reviennent en priorité.</p></header>
  <div class="speed-card">${ring(100, "var(--blue)", 120, 12, "10 s")}<p>${n} questions en stock, toutes stations confondues.</p><button class="btn primary block" id="go-speed">Lancer le speed round</button></div>`;
  $("#go-speed").onclick = () => startSpeed();
}

/* ---------- Écran Moi ---------- */
const SYNC_TEXT = {local:"Progression enregistrée sur cet appareil (mode démo).", syncing:"Synchronisation…", synced:"Progression synchronisée sur tous tes appareils.", offline:"Hors connexion : tes réponses seront envoyées au retour du réseau.", error:"La synchronisation n'a pas marché. Elle réessaiera à ta prochaine réponse."};
function meView(){
  $app().innerHTML = `
  <header class="page-head"><h1>Moi</h1></header>
  <section class="panel">
    <h3>Compte</h3>
    <p>${DEMO ? "Mode démo : aucun compte, rien n'est envoyé." : esc(Store.email)}</p>
    <p class="muted" id="sync-line">${SYNC_TEXT[Store.syncState]}</p>
    <div class="row">${DEMO ? `<a class="btn primary sm" href="./">Me connecter</a>` : `<button class="btn ghost sm" id="logout">Me déconnecter</button>`}</div>
  </section>
  <section class="panel">
    <h3>Mes phrases</h3>
    <p class="muted">Écris des phrases vraies sur ta vie, puis copie-les pour les faire corriger par Claude.</p>
    <div class="phrases">${PHRASES.map((p, i) => `<label class="phrase"><b>${esc(p[0])}</b><span class="muted">${esc(p[1])}</span><textarea id="ph-${i}" data-i="${i}" rows="2">${esc(S.phrases[i] || "")}</textarea></label>`).join("")}</div>
    <div class="row"><button class="btn primary sm" id="copy-ph">Copier pour Claude</button></div>
    <div id="copyzone"></div>
  </section>
  <section class="panel">
    <h3>Installer sur ton téléphone</h3>
    <p class="muted">iPhone : ouvre l'app dans Safari, touche Partager puis « Sur l'écran d'accueil ». Android : menu ⋮ puis « Installer l'application ».</p>
  </section>
  <section class="panel">
    <h3>Remettre à zéro</h3>
    <p class="muted">Efface ta progression (stations, erreurs). Tes phrases sont gardées.</p>
    <div class="row"><button class="btn danger sm" id="reset">Tout remettre à zéro</button></div>
  </section>`;
  $app().querySelectorAll("textarea[data-i]").forEach(t => t.addEventListener("input", () => { S.phrases[t.dataset.i] = t.value; save(); }));
  $("#copy-ph").onclick = () => {
    const filled = PHRASES.map((p, i) => [p[0], (S.phrases[i] || "").trim()]).filter(x => x[1]);
    if (!filled.length) return toast("Écris au moins une phrase d'abord");
    copyText("Peux-tu corriger mes phrases en anglais (English, lah!) ?\n\n" + filled.map((x, i) => `${i + 1}. ${x[0]}\n${x[1]}`).join("\n\n"), $("#copyzone"));
  };
  const lo = $("#logout"); if (lo) lo.onclick = () => auth.signOut();
  const rs = $("#reset");
  rs.onclick = () => {
    if (rs.dataset.armed) { const ph = S.phrases; S = EMPTY_STATE(); S.phrases = ph; save(); toast("Progression remise à zéro"); setTab("me"); }
    else { rs.dataset.armed = "1"; rs.textContent = "Sûr ? Touche encore pour effacer"; setTimeout(() => { if (rs.isConnected) { rs.dataset.armed = ""; rs.textContent = "Tout remettre à zéro"; } }, 4000); }
  };
}
function copyText(text, zone){
  const fallback = () => { if (!zone) return toast("Copie impossible"); zone.innerHTML = `<p class="muted">Sélectionne le texte et copie-le :</p><textarea class="copybox" readonly></textarea>`; const ta = zone.querySelector("textarea"); ta.value = text; ta.focus(); ta.select(); };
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
  S.current[s.topicId] = {queue: s.queue, idx: s.idx + (s.answered ? 1 : 0), first: s.first, again: [...s.again], sid: s.sid};
  save();
}
function startTopic(id){ const t = topicById[id]; delete S.current[id]; begin("topic", t.title, shuffle(t.ids), id, {persist: true}); }
function resumeTopic(id){
  const t = topicById[id], c = S.current[id];
  if (!c) return startTopic(id);
  session = {mode: "topic", title: t.title, topicId: id, queue: c.queue.filter(x => ITEMS[x]), idx: c.idx, first: c.first, again: new Set(c.again), given: {}, answered: false, ended: false, sid: c.sid, persist: true, errors: false};
  if (session.idx >= session.queue.length) return end();
  render();
}
function startErrors(id){ const ids = topicById[id].ids.filter(x => S.review[x]); if (!ids.length) return setTab("stations"); begin("topic", topicById[id].title + " · erreurs", shuffle(ids), id, {errors: true}); }
function startSpeed(){
  const ids = Object.keys(ITEMS).filter(id => ITEMS[id].k === "c");
  const w = id => (S.review[id] ? 0 : !S.items[id] ? 1 : 2 + Math.min(S.items[id].ok, 4)) + Math.random() * 1.6;
  begin("speed", "Speed round", shuffle(ids.sort((a, b) => w(a) - w(b)).slice(0, 10)));
}
function familyOfSession(s){ return s.topicId ? FAMILIES[FAMILY_OF[s.topicId]] : s.mode === "speed" ? FAMILIES.struct : FAMILIES.time; }

/* ---------- Une question ---------- */
function dotsHTML(s){
  const order = [...new Set(s.queue)], cur = s.queue[s.idx];
  return `<div class="dots" id="dots" aria-hidden="true">${order.map(id => {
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
function answerShown(item){ return item.k === "t" || item.k === "e" ? item.a[0] : fullSentence(item); }

function render(){
  clearInterval(timerId);
  document.body.classList.add("in-session");
  const s = session, id = s.queue[s.idx], item = ITEMS[id], topic = topicById[item.topic];
  const F = familyOfSession(s), iF = FAMILIES[FAMILY_OF[item.topic]];
  const unique = new Set(s.queue).size, done = Object.keys(s.first).length;
  const isRetry = s.again.has(id) && s.first[id] === false;
  const showRule = s.mode === "topic";
    let body;
  if (item.k === "c") {
    body = `<div class="tiles">${shuffle(item.a).map((o, i) => `<button class="tile" data-opt="${esc(o)}"><span class="key">${"ABCD"[i]}</span><span class="opt">${esc(o)}</span></button>`).join("")}</div>`;
  } else {
    body = `<input class="answer" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" value="${item.k === "e" ? esc(item.q) : ""}" placeholder="${item.k === "f" ? "Le mot manquant" : "Ta phrase en anglais"}" aria-label="Ta réponse">
      <button class="btn primary block" id="check">Vérifier</button>`;
  }
  $app().innerHTML = `
  <div class="s-head">
    <button class="icon-btn" id="back" aria-label="Retour aux stations">${ICONS.back}</button>
    <div class="s-title"><span class="eyebrow">${s.mode === "speed" ? "Speed round" : s.mode === "review" ? "Erreurs" : esc(FAMILIES[FAMILY_OF[s.topicId]].name)}</span><h2>${esc(s.title)}</h2></div>
    ${ring(done / unique * 100, F.c, 42, 5, Math.min(done + 1, unique) + "/" + unique)}
  </div>
  ${dotsHTML(s)}
  ${s.persist ? `<p class="hint">Tu peux quitter quand tu veux : la station reprendra ici.</p>` : ""}
  ${s.mode === "speed" ? `<div class="timer"><i id="tbar"></i></div>` : ""}
  ${showRule ? `<details class="rule"><summary>La règle et les questions fréquentes</summary><div class="rule-body">${topic.rule}${(FAQ[topic.id] || []).length ? `<h4>Questions fréquentes</h4>${FAQ[topic.id].map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}` : ""}</div></details>` : ""}
  <section class="card" style="--c:${iF.c}">
    <span class="kind" style="color:${KIND_COLOR[item.k]}">${KIND_LABEL[item.k]}${isRetry ? " · deuxième chance" : ""}${s.mode !== "topic" ? " · " + esc(topic.title) : ""}</span>
    <p class="prompt ${item.k === "t" ? "fr" : ""}">${promptHTML(item)}</p>
    ${body}
    <div id="fb"></div>
  </section>
  <div class="next-bar" id="nextbar" hidden><button class="btn primary block" id="next">Question suivante</button></div>`;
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
  const sid = session ? session.sid : 0;
  if (ok) { st.ok++; if (S.review[id] && S.review[id].sid !== sid) delete S.review[id]; }
  else { st.ko++; S.review[id] = {sid}; }
  save();
}
function whyNotFor(item, given){
  if (!given) return "";
  if (item.w[given]) return item.w[given];
  const g = norm(given);
  const k = Object.keys(item.w).find(key => norm(key) === g);
  return k ? item.w[k] : "";
}

function answer(given, timedOut){
  const s = session; if (s.answered) return; s.answered = true; clearInterval(timerId);
  const id = s.queue[s.idx], item = ITEMS[id];
  const res = timedOut ? {status: "ko", best: item.a[0]} : check(item, given);
  const ok = res.status !== "ko", near = res.status === "near";
  if (!(id in s.first)) s.first[id] = ok;
  record(id, ok);
  const givenText = timedOut ? "" : String(given || "");
  s.given[id] = givenText;
  Store.logAnswer({item: id, topic: item.topic, kind: item.k, prompt: item.q, given: timedOut ? "(temps écoulé)" : givenText, result: res.status, expected: res.best, mode: s.mode});
  if (!ok && !s.again.has(id)) { s.again.add(id); s.queue.splice(Math.min(s.idx + 3, s.queue.length), 0, id); }
  persist();
  const dots = $("#dots"); if (dots) dots.outerHTML = dotsHTML(s);

  if (item.k === "c") {
    $app().querySelectorAll(".tile").forEach(b => { b.disabled = true; if (b.dataset.opt === item.a[0]) b.classList.add("good"); else if (b.dataset.opt === given) b.classList.add("bad"); else b.classList.add("dim"); });
  } else {
    const inp = $("#ans"); inp.readOnly = true; inp.classList.add(ok ? "good" : "bad"); $("#check").hidden = true;
  }
  const textual = item.k === "t" || item.k === "e";
  const shown = textual ? res.best : fullSentence(item);
  const others = textual ? item.a.filter(a => a !== res.best).slice(0, 3) : [];
  const whyNot = !ok ? whyNotFor(item, givenText) : "";
  const otherWhy = item.k === "c" ? item.a.slice(1).filter(o => o !== givenText && item.w[o]) : [];
  const diffHTML = textual && res.ops && !res.unchanged && res.status !== "ok" ? `<p class="diff"><span class="muted">${near ? "La lettre à corriger" : "Ce qui change"} :</span> ${res.ops.map(([o, w]) => o === "=" ? esc(w) : o === "-" ? `<del>${esc(w)}</del>` : `<ins>${esc(w)}</ins>`).join(" ")}</p>` : "";
  const verdict = near ? "Presque : petite faute de frappe" : ok ? ["Bien vu !", "Exact !", "Parfait !", "Yes, lah!"][Math.floor(Math.random() * 4)] : timedOut ? "Temps écoulé" : "Pas tout à fait";
  $("#fb").innerHTML = `
    <div class="verdict ${near ? "near" : ok ? "good" : "bad"}">${verdict}</div>
    ${ok && !near && item.k === "c" ? "" : `<p class="correct">${esc(shown)}</p>`}
    ${diffHTML}
    ${res.unchanged ? `<p class="note">Tu as validé la phrase sans la modifier : elle contient une erreur à trouver.</p>` : ""}
    ${others.length ? `<p class="alts">Aussi accepté : ${others.map(esc).join(" · ")}</p>` : ""}
    ${whyNot ? `<div class="box why-not"><b>Pourquoi pas « ${esc(givenText)} » ?</b> ${esc(whyNot)}</div>` : ""}
    <div class="box why"><b>Pourquoi :</b> ${esc(item.x)}</div>
    ${item.tip ? `<div class="box tip"><b>Astuce :</b> ${esc(item.tip)}</div>` : ""}
    ${otherWhy.length ? `<details class="more"><summary>Et les autres choix ?</summary>${otherWhy.map(o => `<p><b>${esc(o)} :</b> ${esc(item.w[o])}</p>`).join("")}</details>` : ""}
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
    const st = S.items[id]; st.ko = Math.max(0, st.ko - 1); st.ok++; delete S.review[id];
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
  if (s.persist) delete S.current[s.topicId];
  S.sessions++; save();
  const ids = Object.keys(s.first), good = ids.filter(id => s.first[id]).length, total = ids.length || 1;
  const isTopic = s.mode === "topic";
  const left = isTopic ? topicById[s.topicId].ids.filter(id => S.review[id]) : ids.filter(id => S.review[id]);
  const miss = ids.filter(id => !s.first[id]);
  const F = familyOfSession(s);
  const ratio = good / total;
  const title = s.errors ? "Erreurs retravaillées" : isTopic ? "Station terminée" : "Terminé";
  let msg;
  if (s.errors) msg = left.length ? `${plural(total - left.length, "erreur corrigée", "erreurs corrigées")}, il en reste ${left.length}. Refais-les dans un moment : c'est la répétition espacée qui fixe la règle.` : "Toutes les erreurs de cette station sont corrigées. Bravo !";
  else msg = (ratio === 1 ? "Sans faute du premier coup !" : ratio >= .8 ? "Très beau passage." : ratio >= .5 ? "Ça progresse." : "Passage difficile : c'est normal sur un point qui résiste.") + (left.length ? ` Il te reste ${plural(left.length, "erreur", "erreurs")} à retravailler.` : "");
  const list = s.errors ? left : miss;
  $app().innerHTML = `
  <div class="s-head"><button class="icon-btn" id="back" aria-label="Retour aux stations">${ICONS.back}</button><div class="s-title"><span class="eyebrow">${esc(title)}</span><h2>${esc(s.title)}</h2></div></div>
  <section class="result">
    ${ring(ratio * 100, F.c, 150, 14, `${good}/${ids.length}`)}
    <p class="muted">justes du premier coup</p>
    ${dotsHTML(s)}
    <p>${msg}</p>
    <div class="col">
      ${left.length ? `<button class="btn primary block" id="retry">Retravailler mes ${plural(left.length, "erreur", "erreurs")}</button>` : ""}
      <button class="btn ${left.length ? "ghost" : "primary"} block" id="home">Retour aux stations</button>
    </div>
  </section>
  ${list.length ? `<h3 class="section">${s.errors ? "Ce qui reste à retravailler" : "Tes corrections"}</h3><div class="corrections">${list.map(id => { const it = ITEMS[id], g = s.given[id], wn = g ? whyNotFor(it, g) : ""; return `<article class="correction">
    <p class="q">${esc(it.q)}</p>${g ? `<p class="yours">Ta réponse : <del>${esc(g)}</del></p>` : ""}<p class="a">${esc(answerShown(it))}</p>
    ${wn ? `<p class="x"><b>Pourquoi pas « ${esc(g)} » ?</b> ${esc(wn)}</p>` : ""}<p class="x">${esc(it.x)}</p>${it.tip ? `<p class="x tipline"><b>Astuce :</b> ${esc(it.tip)}</p>` : ""}
  </article>`; }).join("")}</div>` : ""}`;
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
  document.body.classList.add("logged-out");
  document.getElementById("app").innerHTML = `
  <main class="login">
    <img src="icon-512.png" alt="" class="login-logo" width="96" height="96">
    <h1>English, lah!</h1>
    <p class="muted">Tes exercices d'anglais, faits à partir de tes erreurs. Ta progression te suit sur tous tes appareils.</p>
    <form id="login-form" novalidate>
      <label for="email">E-mail</label>
      <input id="email" type="email" autocomplete="email" inputmode="email" required>
      <label for="password">Mot de passe</label>
      <input id="password" type="password" autocomplete="current-password" required minlength="6">
      <p class="form-error" id="form-error" role="alert"></p>
      <button class="btn primary block" type="submit" id="signin">Me connecter</button>
      <button class="btn ghost block" type="button" id="signup">Créer mon compte</button>
      <button class="link" type="button" id="forgot">Mot de passe oublié ?</button>
    </form>
    <a class="link" href="?demo">Essayer sans compte</a>
  </main>`;
  const f = $("#login-form"), err = $("#form-error");
  const vals = () => [$("#email").value.trim(), $("#password").value];
  const run = async (fn, btn) => { err.textContent = ""; btn.disabled = true; try { await fn(); } catch(e) { err.textContent = authMessage(e); } btn.disabled = false; };
  f.onsubmit = e => { e.preventDefault(); const [m, p] = vals(); if (!m || !p) { err.textContent = "Entre ton e-mail et ton mot de passe."; return; } run(() => auth.signInWithEmailAndPassword(m, p), $("#signin")); };
  $("#signup").onclick = () => { const [m, p] = vals(); if (!m || p.length < 6) { err.textContent = "Entre ton e-mail et un mot de passe d'au moins 6 caractères."; return; } $("#password").setAttribute("autocomplete", "new-password"); run(() => auth.createUserWithEmailAndPassword(m, p), $("#signup")); };
  $("#forgot").onclick = () => { const [m] = vals(); if (!m) { err.textContent = "Entre ton e-mail, puis touche à nouveau « Mot de passe oublié »."; return; } run(async () => { await auth.sendPasswordResetEmail(m); toast("E-mail envoyé : regarde ta boîte de réception"); }, $("#forgot")); };
}

function shellView(){
  document.body.classList.remove("logged-out");
  document.getElementById("app").innerHTML = `
  ${DEMO ? `<div class="demo-bar">Mode démo : rien n'est enregistré sur ton compte. <a href="./">Me connecter</a></div>` : ""}
  <main id="view" class="view"></main>
  <nav class="tabbar" aria-label="Navigation principale">
    <button data-tab="stations">${ICONS.stations}<span>Stations</span></button>
    <button data-tab="errors">${ICONS.errors}<span>Erreurs</span></button>
    <button data-tab="speed">${ICONS.speed}<span>Speed</span></button>
    <button data-tab="me">${ICONS.me}<span>Moi</span></button>
  </nav>`;
  document.querySelectorAll(".tabbar button").forEach(b => b.onclick = () => setTab(b.dataset.tab));
  setTab("stations");
}

Store.onSync(st => { const l = document.getElementById("sync-line"); if (l) l.textContent = SYNC_TEXT[st]; });

function startApp(){
  if (DEMO || !auth) {
    Store.uid = null; S = Store.loadLocal(); Store.setSync("local"); shellView(); return;
  }
  auth.onAuthStateChanged(async user => {
    if (!user) { Store.uid = null; S = EMPTY_STATE(); loginView(); return; }
    Store.uid = user.uid; Store.email = user.email || "";
    S = Store.loadLocal();
    shellView();
    const merged = await Store.pull(S);
    if (merged !== S) { S = merged; Store.saveLocal(S); if (!session) setTab(tab); }
  });
}

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
startApp();
