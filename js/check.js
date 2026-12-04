/* Correction des réponses : normalisation (contractions, chiffres, synonymes, orthographe UK/US),
   petites fautes de frappe tolérées, comparaison mot à mot pour montrer ce qui change. */
const CONTR = [["won't","will not"],["can't","can not"],["cannot","can not"],["shan't","shall not"],["n't"," not"],["i'm","i am"],["'re"," are"],["'ve"," have"],["'ll"," will"],["'d"," would"],["it's","it is"],["that's","that is"],["there's","there is"],["what's","what is"],["let's","let us"],["how's","how is"],["he's never","he has never"],["she's never","she has never"],["she's been","she has been"],["he's been","he has been"]];
const NUMS = {one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,hundred:100};
const ORDS = {first:"1st",second:"2nd",third:"3rd",fourth:"4th",fifth:"5th",sixth:"6th",seventh:"7th",eighth:"8th",ninth:"9th",tenth:"10th",eleventh:"11th",twelfth:"12th",twentieth:"20th",thirtieth:"30th",fortieth:"40th",fiftieth:"50th"};
const SPELL = [["summarise","summarize"],["practice","practise"],["organise","organize"],["realise","realize"],["favourite","favorite"],["centre","center"],["transportation","transport"],["learnt","learned"],["travelled","traveled"]];
const SYN = [["a lot of","many"],["lots of","many"],["so many","many"],["difficult","hard"],["tough","hard"],["really","very"],["the start of","the beginning of"],["position","job"],["role","job"],["talk","presentation"],["amazing","great"],["at the moment","now"],["right now","now"],["currently","now"],["yesterday evening","last night"]];
function norm(s){
  s = (s||"").toLowerCase().replace(/[’‘`´]/g,"'").replace(/[“”«»"]/g,"").trim();
  CONTR.forEach(([a,b]) => { s = s.split(a).join(b); });
  s = s.replace(/[.,!?;:()]/g," ").replace(/[-–—]/g," ").replace(/\s+/g," ").trim();
  s = s.split(" ").map(w => NUMS[w] !== undefined ? String(NUMS[w]) : ORDS[w] || w).join(" ");
  s = s.replace(/\b(\d+) (\d)\b/g, (m,a,b) => (+a % 10 === 0 && +a >= 20) ? String(+a + +b) : m);
  SPELL.forEach(([a,b]) => { s = s.replace(new RegExp("\\b"+a+"\\b","g"), b); });
  SYN.forEach(([a,b]) => { s = s.replace(new RegExp("\\b"+a+"\\b","g"), b); });
  return s.replace(/\s+/g," ").trim();
}
function lev(a,b){
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({length:n+1}, (_,j) => j);
  for (let i=1;i<=m;i++){ const cur = [i]; for (let j=1;j<=n;j++) cur[j] = Math.min(prev[j]+1, cur[j-1]+1, prev[j-1] + (a[i-1]===b[j-1]?0:1)); prev = cur; }
  return prev[n];
}
/* Mots anglais connus. Si le mot tapé en est un, ce n'est pas une faute de frappe mais un autre mot,
   souvent une autre forme de verbe (come/came, lives/lived, then/than) : la réponse est fausse.
   Liste fixe (formes irrégulières, mots courants) + tous les mots anglais des exercices, bonnes et mauvaises réponses. */
const COMMON_WORDS = ("be am is are was were been being have has had having do does did done doing go goes went gone going "
  + "come comes came coming become became get got gotten give gave given take took taken make made see saw seen know knew known "
  + "write wrote written drive drove driven ride rode ridden speak spoke spoken break broke broken choose chose chosen "
  + "begin began begun drink drank drunk swim swam swum sing sang sung ring rang rung run ran eat ate eaten fall fell fallen "
  + "forget forgot forgotten grow grew grown throw threw thrown fly flew flown draw drew drawn wear wore worn tear tore torn "
  + "lose lost find found think thought bring brought buy bought catch caught teach taught feel felt keep kept leave left "
  + "meet met send sent spend spent sleep slept tell told sell sold hold held stand stood understand understood win won "
  + "live lives lived living work works worked like likes liked move moves moved stay stays stayed start started "
  + "then than this thus these those there their they where were here hear wear near when what with will well "
  + "from form some same came come time tome made make mine main once ones only into onto your yours more most must much "
  + "doing going being seeing saying paying playing staying").split(" ");
let knownWords = null;
function isKnownWord(w){
  if (!knownWords){
    knownWords = new Set(COMMON_WORDS);
    const add = s => norm(s).split(" ").forEach(x => { if (/^[a-z]+$/.test(x)) knownWords.add(x); });
    if (typeof TOPICS !== "undefined") TOPICS.forEach(t => (t.items || []).forEach(it => {
      if (it[0] !== "t") add(it[1]);            // les énoncés « t » sont en français
      (it[2] || []).forEach(add);
    }));
    if (typeof EXTRA_ANSWERS !== "undefined") Object.values(EXTRA_ANSWERS).forEach(list => list.forEach(add));
  }
  return knownWords.has(w);
}
/* Petite faute de frappe : un seul mot diffère, sur un mot long, soit par deux lettres inversées,
   soit d'une lettre en donnant un mot qui n'existe pas (pas une autre forme de grammaire). */
function isTypo(gw, aw){
  if (gw.length !== aw.length) return false;
  const diff = gw.map((w,i) => [w, aw[i]]).filter(([x,y]) => x !== y);
  if (diff.length !== 1) return false;
  const [x,y] = diff[0];
  const swapped = x.length === y.length && x.length >= 3 && [...x].some((ch,i) => i < x.length-1 && x[i] !== y[i] && x[i] === y[i+1] && x[i+1] === y[i] && x.slice(i+2) === y.slice(i+2) && x.slice(0,i) === y.slice(0,i));
  if (swapped) return true;
  if (Math.min(x.length, y.length) < 4 || lev(x,y) > 1) return false;
  const [s,l] = x.length < y.length ? [x,y] : [y,x];
  if (l.startsWith(s) && /^[sd]$/.test(l.slice(s.length))) return false;
  if (isKnownWord(x)) return false;
  return true;
}
/* « It's been », « he's lived » = has ; « I'd finished » = had. norm() lit 's comme « is » et 'd comme « would » :
   on essaie aussi la lecture has/had, retenue seulement si elle donne exactement une réponse attendue. */
function hasHadVariant(s){
  return (s || "").replace(/[’‘`´]/g, "'")
    .replace(/\b(it|he|she|that|there|what|who)'s\b/gi, "$1 has")
    .replace(/\b(i|you|he|she|it|we|they)'d\b/gi, "$1 had");
}
function wordDiff(a, b){
  const m = a.length, n = b.length, L = Array.from({length:m+1}, () => new Array(n+1).fill(0));
  for (let i=m-1;i>=0;i--) for (let j=n-1;j>=0;j--) L[i][j] = a[i]===b[j] ? L[i+1][j+1]+1 : Math.max(L[i+1][j], L[i][j+1]);
  const ops = []; let i=0, j=0;
  while (i<m && j<n){ if (a[i]===b[j]) { ops.push(["=",a[i]]); i++; j++; } else if (L[i+1][j] >= L[i][j+1]) ops.push(["-",a[i++]]); else ops.push(["+",b[j++]]); }
  while (i<m) ops.push(["-",a[i++]]); while (j<n) ops.push(["+",b[j++]]);
  return ops;
}
/* Renvoie {status: "ok" | "near" | "ko", best, ops} */
function check(item, given){
  if (item.k === "c") return {status: given === item.a[0] ? "ok" : "ko", best: item.a[0]};
  const g = norm(given);
  if (!g) return {status:"ko", best:item.a[0]};
  if (item.k === "e" && g === norm(item.q)) return {status:"ko", best:item.a[0], unchanged:true};
  if (item.a.some(a => norm(a) === g)) return {status:"ok", best:item.a.find(a => norm(a) === g)};
  const g2 = norm(hasHadVariant(given));
  if (g2 !== g && item.k !== "c" && item.a.some(a => norm(a) === g2)) return {status:"ok", best:item.a.find(a => norm(a) === g2)};
  if (item.k === "f") return {status:"ko", best:item.a[0]};
  const gw = g.split(" ");
  let best = item.a[0], bestOps = null, bestCost = Infinity;
  for (const a of item.a){
    const aw = norm(a).split(" ");
    if (isTypo(gw, aw)) return {status:"near", best:a, ops:wordDiff(gw, aw)};
    const ops = wordDiff(gw, aw), cost = ops.filter(o => o[0] !== "=").length;
    if (cost < bestCost){ bestCost = cost; best = a; bestOps = ops; }
  }
  return {status:"ko", best, ops:bestOps};
}
function isRight(item, given){ return check(item, given).status !== "ko"; }
function fullSentence(item){
  if (item.k === "c" || item.k === "f") return item.q.replace(/\s*\([^)]*\)/g,"").replace("___", item.a[0]);
  return item.a[0];
}

