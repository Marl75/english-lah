// Tests de la correction des réponses : node tests/check.test.cjs
const fs = require("fs"), assert = require("assert");
const load = f => fs.readFileSync(__dirname + "/../js/" + f, "utf8").replace(/^const /gm, "var ").replace(/^let /gm, "var ");
eval(load("content.js") + load("extra.js") + load("check.js"));
let n = 0; const test = (name, fn) => { fn(); n++; console.log("ok -", name); };
const item = (a, k = "e") => ({k, q: "x", a: [a]});
const status = (a, given, k) => check(item(a, k), given).status;

test("une autre forme du verbe est fausse, pas une faute de frappe", () => {
  [["I came here last year", "I come here last year"], ["He has lived here for years", "He has lives here for years"],
   ["She wrote the report yesterday", "She write the report yesterday"], ["I knew him in Paris", "I know him in Paris"],
   ["It is bigger than Paris", "It is bigger then Paris"], ["We made a plan last week", "We make a plan last week"],
   ["I drove to work yesterday", "I drive to work yesterday"], ["I have been to Bangkok", "I have seen to Bangkok"],
   ["They were at home", "They where at home"], ["I am going to apply", "I am doing to apply"],
   ["I like this job", "I like thus job"]]
    .forEach(([a, g]) => assert.strictEqual(status(a, g), "ko", g));
});
test("une vraie faute de frappe reste tolérée", () => {
  assert.strictEqual(status("I have lived here since January", "I have lived here since Janaury"), "near");
  assert.strictEqual(status("I have lived in Singapore for ten months", "I have lived in Singapure for ten months"), "near");
  assert.strictEqual(status("We have settled in well", "We have setled in well"), "near");
});
test("it's / he's = has et I'd = had quand la réponse l'attend", () => {
  assert.strictEqual(status("It has been three years", "It's been three years"), "ok");
  assert.strictEqual(status("He has lived here for ten years", "He's lived here for ten years"), "ok");
  assert.strictEqual(status("I had finished before he arrived", "I'd finished before he arrived"), "ok");
  assert.strictEqual(status("I have been here since 2025", "I've been here since 2025"), "ok");
  assert.strictEqual(status("It is raining", "It's raining"), "ok");
  assert.strictEqual(status("I would like a coffee", "I'd like a coffee"), "ok");
  assert.strictEqual(status("I ___ (be) here for a year", "It's", "f") , "ko");
});
test("chaque réponse attendue des exercices est acceptée telle quelle", () => {
  let count = 0;
  TOPICS.forEach(t => (t.items || []).forEach((it, i) => {
    const id = t.id + "-" + i, answers = it[0] === "c" ? [it[2][0]] : it[2].concat(EXTRA_ANSWERS[id] || []);
    const obj = {k: it[0], q: PROMPT_FIX[id] || it[1], a: answers};
    answers.forEach(a => { assert.notStrictEqual(check(obj, a).status, "ko", id + " : " + a); count++; });
  }));
  assert.ok(count > 100, "trop peu de réponses testées : " + count);
});
console.log(n + " tests ok");
