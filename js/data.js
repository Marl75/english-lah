/* Compte et synchronisation (Firebase Auth + Firestore), sur le modèle de Collection.
   La progression vit dans users/{uid}.state ; une copie locale permet de travailler hors connexion.
   Mode démo (?demo) : pas de compte, progression seulement sur cet appareil. */

const firebaseConfig = {
  apiKey: "AIzaSyCpx-Jsjflrny3m22MrXXrETOxFP_GRw3w",
  authDomain: "english-lah-app.firebaseapp.com",
  projectId: "english-lah-app",
  storageBucket: "english-lah-app.firebasestorage.app",
  messagingSenderId: "526130061196",
  appId: "1:526130061196:web:80fe320e4da715be0180a9"
};

const DEMO = new URLSearchParams(location.search).has("demo");
let fb = null, auth = null, db = null;
if (!DEMO && window.firebase) {
  fb = firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
  db.enablePersistence({synchronizeTabs: true}).catch(() => {});
}

const EMPTY_STATE = () => ({items:{}, review:{}, current:{}, doneAt:{}, phrases:{}, phrasesAt:0, sessions:0, ruleSeen:{}, resetAt:0, updatedAt:0});

/* Fusion de deux progressions (cet appareil et le serveur, ou deux appareils).
   Chaque élément porte l'heure de sa dernière modification (t) : on garde le plus récent,
   au lieu de remplacer tout l'état, pour qu'un appareil ne puisse plus effacer ce que l'autre a fait.
   items[id] = {ok, ko, t, rt}  (rt = heure où l'erreur a été corrigée)
   review[id] = {sid, t}        current[station] = {..., t}        doneAt[station] = fin de la station */
function mergeStates(a, b){
  if (!b) return Object.assign(EMPTY_STATE(), a);
  if (!a) return Object.assign(EMPTY_STATE(), b);
  a = Object.assign(EMPTY_STATE(), a); b = Object.assign(EMPTY_STATE(), b);
  const m = EMPTY_STATE(), T = x => (x && x.t) || 0;
  const pick = (x, y) => !x ? y : !y ? x : T(y) > T(x) ? y : T(x) > T(y) ? x : ((y.ok || 0) + (y.ko || 0) > (x.ok || 0) + (x.ko || 0) ? y : x);
  m.resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
  const alive = x => !m.resetAt || T(x) >= m.resetAt;
  for (const id of new Set([...Object.keys(a.items), ...Object.keys(b.items)])) {
    const x = a.items[id], y = b.items[id], v = Object.assign({}, pick(x, y));
    v.rt = Math.max((x && x.rt) || 0, (y && y.rt) || 0);
    if (alive(v)) m.items[id] = v;
  }
  for (const id of new Set([...Object.keys(a.review), ...Object.keys(b.review)])) {
    const v = pick(a.review[id], b.review[id]), it = m.items[id];
    if (it && T(v) >= (it.rt || 0) && alive(v)) m.review[id] = v;
  }
  for (const k of new Set([...Object.keys(a.doneAt), ...Object.keys(b.doneAt)])) m.doneAt[k] = Math.max(a.doneAt[k] || 0, b.doneAt[k] || 0);
  for (const k of new Set([...Object.keys(a.current), ...Object.keys(b.current)])) {
    const v = pick(a.current[k], b.current[k]);
    if ((!m.doneAt[k] || T(v) > m.doneAt[k]) && alive(v)) m.current[k] = v;
  }
  const pa = (a.phrasesAt || 0) >= (b.phrasesAt || 0);
  m.phrases = Object.assign({}, pa ? a.phrases : b.phrases); m.phrasesAt = Math.max(a.phrasesAt || 0, b.phrasesAt || 0);
  m.ruleSeen = Object.assign({}, a.ruleSeen, b.ruleSeen);
  m.sessions = Math.max(a.sessions || 0, b.sessions || 0);
  m.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return m;
}
const sameState = (x, y) => JSON.stringify(x) === JSON.stringify(y);

const Store = {
  uid: null,
  email: "",
  syncState: "local",          // local | syncing | synced | offline | error
  listeners: [],
  getState: null, onChange: null, unsub: null,
  onSync(fn){ this.listeners.push(fn); },
  setSync(s){ this.syncState = s; this.listeners.forEach(fn => { try { fn(s); } catch(e) {} }); },
  key(){ return "lah-state-" + (this.uid || "demo"); },
  loadLocal(){
    try { const raw = localStorage.getItem(this.key()); if (raw) return Object.assign(EMPTY_STATE(), JSON.parse(raw)); } catch(e) {}
    return EMPTY_STATE();
  },
  saveLocal(state){ try { localStorage.setItem(this.key(), JSON.stringify(state)); } catch(e) {} },
  ref(){ return db.collection("users").doc(this.uid); },
  /* Démarre la synchro : écoute le serveur en direct et fusionne ce qui arrive des autres appareils. */
  start(getState, onChange){
    this.getState = getState; this.onChange = onChange;
    if (!db || !this.uid) return;
    if (this.unsub) this.unsub();
    this.setSync("syncing");
    this.unsub = this.ref().onSnapshot(snap => {
      if (snap.metadata.hasPendingWrites) return;
      const remote = snap.exists ? snap.data().state : null;
      this.accept(remote);
      if (!remote || !sameState(mergeStates(this.getState(), remote), remote)) this.push(this.getState(), true);
      else this.setSync(snap.metadata.fromCache ? "offline" : "synced");
    }, () => this.setSync(navigator.onLine === false ? "offline" : "error"));
    // Un seul écouteur « retour du réseau », même après plusieurs connexions
    if (this.onOnline) window.removeEventListener("online", this.onOnline);
    this.onOnline = () => this.push(this.getState(), true);
    window.addEventListener("online", this.onOnline);
  },
  onOnline: null,
  /* Arrête la synchro (déconnexion, suppression du compte). */
  stop(){
    if (this.unsub) { this.unsub(); this.unsub = null; }
    if (this.onOnline) { window.removeEventListener("online", this.onOnline); this.onOnline = null; }
    clearTimeout(this.timer);
  },
  /* Appareil partagé : efface la progression gardée sur l'appareil et la copie Firestore hors connexion. */
  // key est lue avant la déconnexion : ensuite Store.uid est déjà remis à null
  async clearLocal(key){
    try { localStorage.removeItem(key); } catch(e) {}
    try { await db.terminate(); await db.clearPersistence(); } catch(e) { console.warn("Copie locale non effacée :", e); }
  },
  async signOut(){
    const key = this.key();
    this.stop();
    await auth.signOut();
    await this.clearLocal(key);
    location.reload();
  },
  /* Supprime le journal des réponses, la progression et le compte. Firebase exige une connexion
     récente : on redemande le mot de passe. Il faut être en ligne. */
  async deleteAccount(password){
    if (navigator.onLine === false) throw {code: "auth/network-request-failed"};
    const user = auth.currentUser, key = this.key();
    await user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(user.email, password));
    this.stop();
    const answers = this.ref().collection("answers");
    for (;;) {
      const qs = await answers.limit(300).get({source: "server"});
      if (qs.empty) break;
      const batch = db.batch(); qs.docs.forEach(d => batch.delete(d.ref)); await batch.commit();
    }
    await this.ref().delete();
    await user.delete();
    await this.clearLocal(key);
    location.reload();
  },
  accept(remote){
    if (!remote || !this.getState) return;
    const cur = this.getState(), merged = mergeStates(cur, remote);
    if (!sameState(merged, cur)) { this.saveLocal(merged); this.onChange && this.onChange(merged); }
  },
  timer: null,
  push(state, now){
    this.saveLocal(state);
    if (!db || !this.uid) return;
    clearTimeout(this.timer);
    const send = () => {
      this.setSync("syncing");
      const ref = this.ref();
      db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        const merged = mergeStates(this.getState ? this.getState() : state, snap.exists ? snap.data().state : null);
        tx.set(ref, {state: merged, updatedAt: merged.updatedAt, email: this.email});
        return merged;
      }).then(merged => { this.accept(merged); this.setSync("synced"); })
        .catch(() => this.setSync(navigator.onLine === false ? "offline" : "error"));
    };
    if (now) send(); else this.timer = setTimeout(send, 1200);
  },
  /* Journal des réponses : users/{uid}/answers/{question}, pour analyser les erreurs qui reviennent. */
  logAnswer(entry){
    if (!db || !this.uid) return;
    const attempt = {at: Date.now(), given: entry.given, result: entry.result, mode: entry.mode};
    db.collection("users").doc(this.uid).collection("answers").doc(entry.item).set({
      item: entry.item, topic: entry.topic, kind: entry.kind, prompt: entry.prompt, expected: entry.expected || "",
      attempts: firebase.firestore.FieldValue.arrayUnion(attempt), updated: Date.now()
    }, {merge: true}).catch(() => {});
  }
};

const AUTH_ERRORS = {
  "auth/invalid-email": "Cette adresse e-mail n'est pas valide.",
  "auth/missing-password": "Entre ton mot de passe.",
  "auth/invalid-credential": "E-mail ou mot de passe incorrect.",
  "auth/wrong-password": "E-mail ou mot de passe incorrect.",
  "auth/user-not-found": "Aucun compte avec cette adresse. Crée un compte d'abord.",
  "auth/email-already-in-use": "Un compte existe déjà avec cette adresse : connecte-toi.",
  "auth/weak-password": "Choisis un mot de passe d'au moins 6 caractères.",
  "auth/too-many-requests": "Trop d'essais. Attends quelques minutes puis réessaie.",
  "auth/network-request-failed": "Pas de connexion internet. Réessaie une fois de retour sur le réseau.",
  "auth/operation-not-allowed": "La connexion par e-mail n'est pas encore activée sur le serveur.",
  "auth/unauthorized-domain": "Ce site n'est pas encore autorisé pour la connexion."
};
const authMessage = e => AUTH_ERRORS[e && e.code] || "La connexion n'a pas marché. Réessaie dans un instant.";
