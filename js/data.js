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

const EMPTY_STATE = () => ({items:{}, review:{}, current:{}, phrases:{}, sessions:0, ruleSeen:{}, updatedAt:0});

const Store = {
  uid: null,
  email: "",
  syncState: "local",          // local | syncing | synced | offline | error
  listeners: [],
  onSync(fn){ this.listeners.push(fn); },
  setSync(s){ this.syncState = s; this.listeners.forEach(fn => { try { fn(s); } catch(e) {} }); },
  key(){ return "lah-state-" + (this.uid || "demo"); },
  loadLocal(){
    try { const raw = localStorage.getItem(this.key()); if (raw) return Object.assign(EMPTY_STATE(), JSON.parse(raw)); } catch(e) {}
    return EMPTY_STATE();
  },
  saveLocal(state){ try { localStorage.setItem(this.key(), JSON.stringify(state)); } catch(e) {} },
  async pull(local){
    if (!db || !this.uid) return local;
    this.setSync("syncing");
    try {
      const snap = await db.collection("users").doc(this.uid).get();
      const remote = snap.exists ? snap.data().state : null;
      this.setSync(navigator.onLine === false ? "offline" : "synced");
      if (remote && (remote.updatedAt || 0) > (local.updatedAt || 0)) return Object.assign(EMPTY_STATE(), remote);
      if (!remote || (local.updatedAt || 0) > (remote.updatedAt || 0)) this.push(local, true);
      return local;
    } catch(e) {
      this.setSync(navigator.onLine === false ? "offline" : "error");
      return local;
    }
  },
  timer: null,
  push(state, now){
    this.saveLocal(state);
    if (!db || !this.uid) return;
    clearTimeout(this.timer);
    const send = () => {
      this.setSync("syncing");
      db.collection("users").doc(this.uid).set({state, updatedAt: state.updatedAt, email: this.email}, {merge: false})
        .then(() => this.setSync("synced"))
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
