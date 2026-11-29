// Tests de la fusion des progressions entre appareils : node tests/merge.test.cjs
const fs = require("fs"), assert = require("assert");
global.window = {}; global.location = {search: ""}; global.localStorage = {getItem: () => null, setItem() {}};
eval(fs.readFileSync(__dirname + "/../js/data.js", "utf8").replace(/^const /gm, "var "));
let n = 0; const test = (name, fn) => { fn(); n++; console.log("ok -", name); };

test("un appareil vide mais plus récent n'efface pas la progression importée", () => {
  const remote = {items: {"irr-7": {ok: 3, ko: 2, t: 100}}, review: {"irr-12": {sid: "x", t: 90}}, updatedAt: 100};
  remote.items["irr-12"] = {ok: 1, ko: 1, t: 90};
  const phone = {items: {}, review: {}, current: {pp: {idx: 0, first: {}, t: 200}}, updatedAt: 200};
  const m = mergeStates(phone, remote);
  assert.strictEqual(m.items["irr-7"].ok, 3);
  assert.ok(m.review["irr-12"]);
  assert.ok(m.current.pp);
});
test("une erreur corrigée sur un appareil disparaît aussi de l'autre", () => {
  const a = {items: {q: {ok: 2, ko: 1, t: 300, rt: 300}}, review: {}};
  const b = {items: {q: {ok: 1, ko: 1, t: 200}}, review: {q: {sid: "s", t: 200}}};
  const m = mergeStates(a, b);
  assert.ok(!m.review.q); assert.strictEqual(m.items.q.ok, 2);
});
test("une nouvelle erreur après correction revient dans la liste", () => {
  const a = {items: {q: {ok: 2, ko: 2, t: 400, rt: 300}}, review: {q: {sid: "s2", t: 400}}};
  const b = {items: {q: {ok: 2, ko: 1, t: 300, rt: 300}}, review: {}};
  assert.ok(mergeStates(b, a).review.q);
});
test("une station finie sur un appareil n'est plus « en cours » sur l'autre", () => {
  const a = {doneAt: {yet: 500}, current: {}};
  const b = {current: {yet: {idx: 4, first: {}, t: 450}}};
  assert.ok(!mergeStates(a, b).current.yet);
});
test("une station recommencée après la fin reste en cours", () => {
  const a = {doneAt: {yet: 500}, current: {yet: {idx: 1, first: {}, t: 600}}};
  assert.ok(mergeStates(a, {doneAt: {yet: 500}}).current.yet);
});
test("la remise à zéro efface aussi les anciennes données de l'autre appareil", () => {
  const a = {resetAt: 1000, items: {}, phrases: {0: "keep"}, phrasesAt: 50};
  const b = {items: {q: {ok: 1, ko: 0, t: 900}, r: {ok: 1, ko: 0, t: 1100}}, review: {q: {t: 900}}};
  const m = mergeStates(a, b);
  assert.ok(!m.items.q); assert.ok(m.items.r); assert.ok(!m.review.q); assert.strictEqual(m.phrases[0], "keep");
});
test("l'ancien format sans heures reste lisible", () => {
  const m = mergeStates({items: {q: {ok: 1, ko: 0}}, review: {q: {sid: "x"}}, current: {pp: {idx: 3, first: {}}}}, {items: {r: {ok: 1, ko: 0, t: 5}}});
  assert.ok(m.items.q && m.review.q && m.current.pp);
});
test("fusionner deux fois donne le même résultat", () => {
  const a = {items: {q: {ok: 1, ko: 1, t: 5}}, review: {q: {t: 5}}, current: {pp: {t: 7}}, updatedAt: 7};
  const b = {items: {r: {ok: 2, ko: 0, t: 6}}, updatedAt: 6};
  const m = mergeStates(a, b);
  assert.ok(sameState(m, mergeStates(m, b)) && sameState(m, mergeStates(m, a)));
});
console.log(n + " tests passés");
