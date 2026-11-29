/* Contenu ajouté au cahier : corrections d'énoncés ambigus, « Pourquoi pas … ? » pour chaque
   mauvaise réponse fréquente, questions fréquentes par chapitre et la station « Tes pièges ».
   Chargé après content.js. */

/* ---------- Énoncés précisés (il manquait un repère de temps) ---------- */
const PROMPT_FIX = {
  "irr-1": "Last month, my friend ___ (bring) cheese from France.",
  "irr-2": "We ___ (eat) dim sum in Hong Kong last year.",
  "irr-3": "Last night we ___ (be) very tired after the flight.",
  "irr-4": "They ___ (be) at the concert last weekend.",
  "irr-8": "Last night I ___ (think) about it for hours.",
  "irr-9": "He ___ (catch) a cold on the plane last week.",
  "irr-11": "I ___ (fly) to Bangkok last Monday.",
  "irr-13": "We ___ (meet) at a tech meetup two years ago.",
  "irr-14": "Yesterday I ___ (pay) for dinner.",
  "irr-17": "Yesterday the meeting ___ (begin) at 9.",
  "irr-18": "Yesterday I ___ (feel) much better after the walk.",
  "irr-20": "Yesterday we ___ (drink) iced kopi at the hawker centre.",
  "irr-21": "I ___ (lose) my umbrella on the MRT last week.",
  "irr-22": "Last year he ___ (teach) me a few words of Malay.",
  "irr-23": "Yesterday I ___ (leave) the office early."
};
const EXPLAIN_FIX = {
  "irr-17": ["« Yesterday » range l'action dans le passé : prétérit. begin → began → begun.", "Sans repère de temps, « The meeting begins at 9 » (présent, horaire prévu) serait juste aussi. C'est le mot du temps qui décide."]
};
const EXTRA_ANSWERS = {
  "ff-21": ["Actually I'm Chief Product Officer", "Actually I am Chief Product Officer", "Actually I'm the Chief Product Officer", "Actually I am the CPO"],
  "ff-20": ["I'll attend the meetup this Thursday", "I'm going to attend the meetup this Thursday"],
  "ff-19": ["We've settled into Singapore well", "We've settled into life in Singapore", "We've really settled in here in Singapore"]
};

/* ---------- Pourquoi pas … ? (clé = mauvaise réponse) ---------- */
const WHY_NOT = {
  "pp-0": {"have been": "« have been » fait un bilan jusqu'à aujourd'hui. Or « last year » ferme la période : le present perfect ne supporte pas une date passée."},
  "pp-1": {"went": "« I went to Bangkok twice » n'est pas faux si tu parles d'une période finie (« en 2025, j'y suis allée deux fois »). Sans période, c'est le bilan de ta vie : have been."},
  "pp-2": {"have got": "« have got married » n'existe pas dans ce sens : l'événement est daté (in January). Et « have got » veut surtout dire « avoir » en anglais britannique."},
  "pp-3": {"are": "« We are married » est juste tout seul. Mais avec « since », l'anglais exige le present perfect : « we are married since » est un calque du français."},
  "pp-4": {"live": "Le présent simple ne va pas avec since : « I live here since » se dit en français, pas en anglais.", "lived": "« I lived » dirait que c'est fini. Or tu y habites toujours : have lived.", "am living": "Le présent en -ing ne va pas avec since. Il faut have been living."},
  "pp-5": {"eated": "eat est irrégulier : ate. « eated » n'existe pas.", "have eaten": "yesterday ferme la période : prétérit, pas present perfect."},
  "pp-6": {"never was": "Pour une expérience de vie, on fait un bilan : has never been.", "has never gone": "« gone to » voudrait dire qu'elle y est partie et y est encore. Pour l'expérience : been to."},
  "pp-7": {"are you": "« How long are you in Singapore? » se comprend comme « tu restes combien de temps ? » (futur). Pour « depuis combien de temps » : have you been.", "did you be": "be ne se conjugue jamais avec did. Et la durée qui continue demande le present perfect."},
  "pp-8": {"have you moved": "When demande une date précise, donc un moment fini : prétérit. « When have you moved? » ne se dit pas."},
  "pp-9": {"spent": "« I spent my career » laisserait entendre que ta carrière est terminée. Elle continue : have spent."},
  "pp-10": {"have seen": "ago situe l'action à un moment précis du passé : prétérit, sans exception."},
  "pp-11": {"Did you ever try": "Ça existe en américain familier, mais pour du small talk la formule naturelle est Have you ever tried… ?"},
  "pp-15": {"didn't find": "« didn't find » s'entend en américain, mais avec yet la forme correcte partout est haven't found."},
  "pp-16": {"eat": "Après « This is the first time », pas de présent simple : on fait un bilan (jamais avant, maintenant oui), donc present perfect.", "ate": "Tu l'as mis la dernière fois. Le prétérit raconte un moment fini ; ici on fait le bilan jusqu'à maintenant : have eaten."},
  "since-0": {"for": "for se met devant une durée (dix mois). February est un point sur le calendrier : since.", "ago": "ago va avec le prétérit (I arrived in February… non : I arrived ten months ago)."},
  "since-1": {"since": "since se met devant un point de départ (une date). Dix mois, c'est une durée qu'on compte : for."},
  "since-2": {"for": "Avec le prétérit (moved), « depuis » est impossible : il faut « il y a » = ago.", "since": "since demande le present perfect, et un point de départ. Ici le verbe est au prétérit : ago."},
  "since-3": {"for": "2023 est une année, donc un point de départ : since."},
  "since-4": {"since": "ages = une très longue durée : for ages."},
  "since-5": {"for": "« last Christmas » est un moment précis, le point de départ : since."},
  "since-6": {"since": "« a year » est une durée : for."},
  "since-7": {"for": "arrived est au prétérit : « il y a » = ago.", "since": "arrived est au prétérit : « il y a » = ago."},
  "since-8": {"for": "January est un point de départ : since. Avec une durée : for ten months."},
  "since-9": {"since": "« a few weeks » est une durée, même vague : for."},
  "since-10": {"for": "Après since, on peut mettre une petite phrase qui donne le départ (since we were kids). for ne peut pas être suivi d'une phrase."},
  "since-11": {"since": "Tu l'as mis la dernière fois. Vingt minutes se comptent : c'est une durée, donc for. Test : « pendant vingt minutes » marche → for."},
  "since-12": {"for": "« the beginning of the year » est un moment précis : point de départ, since."},
  "since-13": {"since": "called est au prétérit : il faut ago (il y a deux heures).", "for": "called est au prétérit : il faut ago. « for two hours » voudrait dire « pendant deux heures »."},
  "yet-0": {"for now": "for now = pour l'instant, avec une situation qui existe déjà (« For now, I'm freelancing »). Pour « pas encore » : yet.", "already": "already va dans une phrase affirmative (tâche faite). Ici c'est négatif : yet."},
  "yet-1": {"now": "« Not now » = pas maintenant (plus tard, je suis occupé·e). « Pas encore » = Not yet.", "already": "« Not already » ne se dit pas."},
  "yet-2": {"already": "« Have you already been to Japan? » suppose que la personne avait prévu d'y aller (« déjà ? si tôt ? »). Pour une expérience de vie : ever.", "yet": "yet se met en fin de question, et suppose qu'on attend que ça arrive : « Have you been to Japan yet? » (tu comptes y aller)."},
  "yet-3": {"ever": "ever sert aux questions d'expérience. Dans une phrase affirmative sur une tâche faite : already.", "yet": "yet va dans les négations et les questions, pas dans une phrase affirmative."},
  "yet-4": {"ever": "ever parle d'expérience de vie. Pour une tâche attendue : yet.", "for now": "for now décrit une situation temporaire, il ne pose pas de question sur une tâche."},
  "yet-5": {"yet": "yet = pas encore, dans une phrase négative. Ici on décrit la situation actuelle, temporaire : for now.", "already": "« I'm working remotely already » voudrait dire « je télétravaille déjà » (plus tôt que prévu)."},
  "yet-6": {"already": "Après un superlatif (the best… I've ___ had), on dit toujours ever.", "yet": "Après un superlatif, on dit toujours ever."},
  "yet-7": {"yet": "yet = pas encore, et se met en fin de phrase négative. Pour « elle cherche toujours » : still.", "already": "« She's already looking » = elle cherche déjà (plus tôt que prévu). Ce n'est pas le sens."},
  "yet-8": {"ever": "ever sert aux questions d'expérience.", "yet": "Phrase affirmative : already, pas yet."},
  "yet-9": {"yet": "never et yet ne se combinent pas. Choisis : « I've never tried durian before » ou « I haven't tried durian yet »."},
  "yet-10": {"yet": "yet se place en fin de phrase : « I haven't heard back yet ». Devant haven't, c'est still.", "already": "already ne va pas avec une négation."},
  "yet-18": {"Have you already": "Pas faux, mais ça veut dire « déjà ? si tôt ? ». Pour la curiosité sur sa vie : ever."},
  "irr-24": {"was": "was va avec I, he, she, it. Avec we : were."},
  "ff-0": {"secure": "secure parle de protection technique : un mot de passe, un bâtiment, un emploi stable. Pour une ville où on ne risque rien : safe."},
  "ff-1": {"installed": "installed s'emploie pour un logiciel, une clim, un meuble. Pour des personnes qui s'installent : settled in."},
  "ff-2": {"assist to": "« assist to » n'existe pas.", "assist": "assist = aider quelqu'un. Assister à (être présent·e) = attend."},
  "ff-3": {"resume": "Tu l'as mis la dernière fois. resume = reprendre après une pause. Résumer = sum up ou summarize. Le piège vient de « résumé » (un CV en américain)."},
  "ff-4": {"summarize": "Tu l'as mis la dernière fois. Ici on reprend la réunion après la pause : c'est justement le vrai sens de resume. Couple à retenir : resume = reprendre, sum up = résumer."},
  "ff-5": {"succeeded": "« succeeded to finish » n'existe pas. On dit « succeeded in finishing », mais le réflexe naturel est managed to."},
  "ff-6": {"actually": "actually = en fait. Actuellement = currently ou at the moment."},
  "ff-7": {"possibly": "Tu l'as mis la dernière fois. possibly = éventuellement, peut-être. eventually = finalement, au bout du compte : c'est le sens de la phrase."},
  "ff-8": {"exercise": "exercise = faire du sport, ou un exercice d'école. Pratiquer une langue = practise."},
  "ff-9": {"take": "« take a coffee » = prendre un café à emporter. Prendre un café ensemble : grab ou have a coffee."},
  "ff-10": {"assurance": "assurance en anglais = une garantie (ou une assurance). L'aisance = confidence."},
  "ff-11": {"sensible": "sensible = raisonnable (« a sensible choice »). Délicat = sensitive."},
  "ff-12": {"story": "Tu l'as mis la dernière fois. story = une histoire qu'on raconte (une anecdote, un récit). L'Histoire d'un pays = history."},
  "ff-13": {"kitchen": "Tu l'as mis la dernière fois. kitchen = la pièce où l'on cuisine. La gastronomie = cuisine (le mot français) ou simplement food."},
  "ff-14": {"formation": "formation n'a pas ce sens en anglais (c'est une formation rocheuse, une formation militaire). Une formation pro = a training course."},
  "ff-15": {"searching": "search demande un complément (search for something). Pour un job, le plus naturel est look for."},
  "prep-0": {"in": "in s'utilise pour un secteur (in PropTech). Pour l'entreprise elle-même : at.", "for": "« I work for a company » est juste. Mais avec un titre (the CPO ___ a company), on dit at ou of."},
  "prep-2": {"in": "impact se construit toujours avec on.", "for": "impact se construit toujours avec on.", "of": "« the impact of AI » marche pour la cause ; la chose touchée prend on : an impact on cities."},
  "prep-3": {"for": "open se construit avec to : open to ideas, open to change.", "at": "open se construit avec to."},
  "prep-4": {"by": "« interested by » est un calque de « intéressé par ». L'anglais dit interested in.", "on": "interested se construit avec in."},
  "prep-5": {"in": "Jour de la semaine : on.", "at": "Jour de la semaine : on.", "the": "« the Sunday » ne se dit pas pour une habitude : on Sundays."},
  "prep-6": {"all days": "« all days » ne se dit pas. Chaque jour = every day.", "everyday": "everyday en un mot est un adjectif : « everyday life ». Pour « chaque jour », deux mots : every day."},
  "prep-7": {"a": "On choisit a ou an d'après le son. Asian commence par un son de voyelle : an."},
  "prep-8": {"an": "university se prononce « you- » : son de consonne, donc a."},
  "prep-9": {"a": "Le h de hour ne se prononce pas : son de voyelle, donc an."},
  "prep-10": {"a": "AI se lit « ay-eye » : son de voyelle, donc an."},
  "prep-11": {"an": "GenAI se lit « djen » : son de consonne, donc a."},
  "prep-12": {"As": "Devant un simple nom (many people), « comme » = like. As marcherait avec une phrase complète : « As many people do… »."},
  "prep-13": {"like": "« I work like a CPO » = je travaille comme si j'étais CPO. En tant que = as."},
  "prep-14": {"with": "married with s'utilise pour « married with two kids ». Marié·e à quelqu'un : married to."},
  "prep-15": {"of": "« depend of » est le calque de « dépendre de ». L'anglais dit depend on."},
  "prep-16": {"in": "« good in » ne se dit pas pour une compétence : good at."},
  "prep-17": {"on": "on va avec un jour. Un mois seul : in."},
  "prep-18": {"in": "Dès qu'il y a un jour précis, c'est on : on 3 February."},
  "prep-20": {"in": "in va avec mois, années, moments de la journée (in the morning). Une heure précise : at.", "on": "on va avec les jours. Une heure précise : at."},
  "ing-0": {"finding": "Tu as déjà fait cette erreur. find it hard est suivi de to + verbe. -ing marcherait après « I have trouble » : I have trouble finding."},
  "ing-1": {"see": "Ici to est une préposition (comme « à »), pas le to de l'infinitif. Après une préposition : -ing."},
  "ing-2": {"to visit": "recommend n'est jamais suivi de to + verbe. Soit recommend + -ing, soit recommend that you visit."},
  "ing-3": {"to cycle": "enjoy est toujours suivi de -ing. (love et like acceptent les deux, enjoy non.)"},
  "ing-4": {"to grab": "suggest n'est pas suivi de to + verbe. suggest + -ing, ou suggest that we grab."},
  "ing-5": {"meeting": "manage est suivi de to + verbe : managed to meet."},
  "ing-6": {"interesting": "« I'm interesting » = je suis intéressant·e. Ce que tu ressens : -ed, interested."},
  "ing-7": {"interested": "« The talk was interested » voudrait dire que le talk ressent de l'intérêt. La chose qui provoque : -ing."},
  "ing-8": {"frustrated": "frustrated décrit la personne qui ressent. Le télétravail est la cause : frustrating."},
  "ing-9": {"exhausting": "exhausting décrit ce qui épuise (le vol). Toi, tu étais exhausted."},
  "ing-10": {"bored": "bored décrit la personne. Le film qui ennuie : boring."},
  "ing-11": {"learning": "have + -ing tout seul n'existe pas. Il faut have been + -ing : I've been learning."},
  "ing-12": {"marrying": "marrying désigne la cérémonie, qui ne dure pas depuis janvier. L'état : married."},
  "ing-13": {"am used to": "« I'm used to » = j'ai l'habitude de (+ -ing). Pour « avant, je vivais » : used to + base."},
  "ing-14": {"eat": "Dans be used to, to est une préposition : -ing obligatoire."},
  "ing-15": {"joining": "decide est suivi de to + verbe : decided to join."},
  "q-0": {"you went": "Sans auxiliaire, ce n'est pas une question standard. Il faut did avant le sujet, et le verbe revient à la base.", "you did go": "did se place avant le sujet : did you go."},
  "q-1": {"you do": "Il manque l'auxiliaire do avant le sujet : What do you do?", "are you doing": "« What are you doing? » = qu'est-ce que tu fais en ce moment, là, tout de suite."},
  "q-2": {"you live": "Il manque l'auxiliaire, et une durée qui continue demande le present perfect.", "do you live": "« How long do you live here? » ne se dit pas : la durée qui continue demande have you lived."},
  "q-3": {"is the station": "Après « Can you tell me », la question est déjà posée : la suite reprend l'ordre normal, sans inversion."},
  "q-4": {"does she think": "Après I wonder, ce n'est plus une vraie question : pas de does, ordre normal."},
  "q-5": {"did give": "Who est le sujet (qui a donné ?) : pas d'auxiliaire. « Who did you give it to? » marche quand who est le complément."},
  "q-6": {"does the meeting start": "Question indirecte : un seul auxiliaire suffit, celui de « Do you know ». La suite reste dans l'ordre normal."},
  "q-7": {"Have": "Le concert est fini, c'est un moment précis : Did. Have irait avec une expérience : « Have you ever been to a concert here? »."},
  "q-8": {"you moved": "Une question au passé demande did avant le sujet : Why did you move?"},
  "weak-0": {"ate": "Tu l'as mis deux fois. Juste avant le trou, il y a have : il faut le participe, eaten. ate s'emploie seul (I ate)."},
  "weak-1": {"eaten": "eaten a toujours besoin de have devant (I have eaten). Ici il n'y a rien : prétérit, ate."},
  "weak-2": {"forgot": "Tu l'as tapé la dernière fois. Après have (I've) : le participe, forgotten."},
  "weak-3": {"forgotten": "forgotten a besoin de have. Sans have, au passé : forgot."},
  "weak-4": {"drunk": "Tu l'as tapé la dernière fois. drunk est le participe (après have). Seul au passé : drank."},
  "weak-5": {"drank": "Après have (Have you ever…), il faut le participe : drunk."},
  "weak-6": {"wrote": "Après has : le participe, written. wrote s'emploie seul."},
  "weak-7": {"written": "written a besoin de has / have. Seul au passé : wrote."},
  "weak-8": {"flew": "Après have (I've) : le participe, flown."},
  "weak-9": {"begun": "begun a besoin de have. Seul au passé : began."},
  "weak-15": {"resume": "Tu l'as mis la dernière fois. resume = reprendre. Résumer = sum up."},
  "weak-16": {"sum up": "Après le déjeuner, on reprend : resume. sum up = résumer."},
  "weak-17": {"history": "history = l'Histoire, le passé. Une anecdote racontée = story."},
  "weak-18": {"story": "Le passé de l'entreprise, son Histoire : history."},
  "weak-19": {"possibly": "possibly = peut-être. Pour « finalement, au bout du compte » : eventually."},
  "weak-20": {"eventually": "eventually = finalement. Pour « éventuellement, peut-être » : possibly."},
  "weak-21": {"cuisine": "cuisine = la gastronomie. La pièce de la maison : kitchen."},
  "q-9": {"do you": "« at the moment » = action en cours : présent en -ing, donc l'auxiliaire est are."}
};
/* Mauvaises réponses tapées fréquentes (questions à trous) */
const WHY_NOT_TYPED = {
  "irr-0": {"seen": "seen est le participe (après have). Seul, au passé : saw.", "seed": "see est irrégulier : saw."},
  "irr-1": {"bought": "bought vient de buy (acheter). Apporter = bring → brought.", "bringed": "bring est irrégulier : brought."},
  "irr-2": {"eated": "eat est irrégulier : ate.", "eaten": "eaten est le participe (après have). Seul, au passé : ate."},
  "irr-3": {"was": "was va avec I, he, she. Avec we : were."},
  "irr-4": {"was": "they → were."},
  "irr-5": {"buyed": "buy est irrégulier : bought.", "brought": "brought vient de bring (apporter). Acheter = buy → bought."},
  "irr-6": {"saw": "Après have, c'est le participe : seen."},
  "irr-7": {"ate": "Tu l'as mis deux fois. ate est le prétérit, il s'emploie seul (I ate). Après have, il faut le participe : eaten. Moyen simple : have → la forme en -en."},
  "irr-8": {"thinked": "think est irrégulier : thought."},
  "irr-9": {"catched": "catch est irrégulier : caught."},
  "irr-10": {"finded": "find est irrégulier : found."},
  "irr-11": {"flight": "Tu l'as tapé : flight est le nom (un vol). Le verbe fly au passé : flew.", "flied": "fly est irrégulier : flew.", "flaught": "Forme inventée (tu l'as tapée). fly → flew → flown, comme grow → grew → grown.", "flown": "flown est le participe (après have)."},
  "irr-12": {"forgot": "Tu l'as tapé. forgot est le prétérit (I forgot). Après have : forgotten.", "forgetted": "forget est irrégulier : forgot, forgotten."},
  "irr-13": {"meeted": "meet est irrégulier : met."},
  "irr-14": {"payed": "Tu l'as tapé. pay s'écrit paid au passé, comme say → said et lay → laid."},
  "irr-15": {"spended": "spend est irrégulier : spent."},
  "irr-16": {"wrotten": "Forme inventée (tu l'as tapée). write → wrote → written : le participe garde le i de write et double le t.", "wrote": "wrote est le prétérit. Après has : written."},
  "irr-17": {"begin": "Il faut le prétérit (yesterday) : began.", "begun": "begun est le participe (après have). Seul, au passé : began.", "begined": "begin est irrégulier : began."},
  "irr-18": {"feeled": "feel est irrégulier : felt.", "fell": "fell vient de fall (tomber). feel → felt."},
  "irr-19": {"chose": "chose est le prétérit. Après have : chosen."},
  "irr-20": {"drunk": "Tu l'as tapé. drunk est le participe (après have), et veut aussi dire « ivre ». Le prétérit seul : drank. Famille i → a → u : drink, drank, drunk."},
  "irr-21": {"loose": "Tu l'as tapé. loose (deux o) est un adjectif : lâche, ample. Perdre = lose → lost."},
  "irr-22": {"tought": "Tu l'as tapé. Le son est le même que thought, mais l'orthographe vient de teach : taught (t-a-u-g-h-t), comme caught.", "teached": "teach est irrégulier : taught."},
  "irr-23": {"leaved": "leave est irrégulier : left."},
  "since-0": {"for": "February est un point de départ : since."},
  "since-1": {"since": "Dix mois = une durée : for."},
  "since-11": {"since": "Vingt minutes = une durée : for."},
  "prep-0": {"in": "Pour l'entreprise elle-même : at (in s'utilise pour un secteur)."},
  "prep-1": {"a": "« a Chief Product Officer » laisserait croire qu'il y en a plusieurs. Le poste est unique : the."},
  "prep-15": {"of": "depend se construit avec on, jamais of."},
  "prep-4": {"by": "interested se construit avec in."},
  "ing-15": {"join": "Il manque to : decide to + verbe."}
};

/* ---------- Questions fréquentes par chapitre ---------- */
const FAQ = {
  pp: [
    ["Et s'il n'y a aucun mot de temps dans la phrase ?", "Demande-toi si on parle d'un moment précis et fini (même sous-entendu) ou d'un bilan jusqu'à aujourd'hui. « Did you like the concert? » : le concert est fini, c'est un moment précis → prétérit. « Have you seen my keys? » : je les cherche encore → present perfect."],
    ["Pourquoi les Américains disent « Did you eat yet? » ?", "L'anglais américain utilise plus souvent le prétérit avec yet et already. C'est accepté à l'oral. En entretien, le present perfect britannique reste le plus sûr."],
    ["Peut-on dire « I've been to Bangkok in 2025 » ?", "Non : dès qu'il y a une date, c'est le prétérit (I went to Bangkok in 2025). Sans date : I've been to Bangkok."]
  ],
  since: [
    ["Peut-on avoir ago et since dans la même phrase ?", "Jamais dans le même morceau. Mais since peut introduire une petite phrase au prétérit qui contient ago : « I've lived here since I moved ten months ago. » Chaque morceau garde sa règle."],
    ["for marche-t-il seulement avec le present perfect ?", "Non. Pour une période terminée, for va avec le prétérit : « I lived in Paris for five years » (je n'y habite plus)."],
    ["Et « since ten months ago » ?", "Ça s'entend à l'oral familier, mais ce n'est pas standard. Dis plutôt « for ten months » ou « since February »."],
    ["since veut aussi dire « puisque » ?", "Oui : « Since you're here, let's start. » (Puisque tu es là…). Le contexte fait la différence."]
  ],
  yet: [
    ["Où se place yet ?", "Presque toujours en fin de phrase : « I haven't applied for the job yet. »"],
    ["already dans une question, c'est faux ?", "Non, mais ça exprime la surprise : « Have you finished already? » = « Déjà ? Si vite ? »."],
    ["still ou yet ?", "still = ça continue (« I'm still looking »). yet = ça n'est pas encore arrivé (« I haven't found anything yet »). Avec une négation, still marque l'impatience : « I still haven't heard back »."]
  ],
  irr: [
    ["Comment savoir s'il faut le prétérit ou le participe ?", "Regarde s'il y a have / has / had juste avant. Oui → participe (eaten, forgotten, written). Non → prétérit (ate, forgot, wrote)."],
    ["Pourquoi tant de verbes en -ought / -aught ?", "C'est une famille : bring → brought, buy → bought, think → thought, catch → caught, teach → taught. Ceux qui viennent d'un verbe en -ch s'écrivent souvent -aught (catch, teach)."],
    ["Faut-il tous les apprendre ?", "Non. Une cinquantaine couvrent l'essentiel de la conversation. Ceux de ce chapitre sont ceux qui t'ont posé problème."]
  ],
  ff: [
    ["Comment repérer un faux ami ?", "Méfie-toi des mots qui te viennent « trop facilement » parce qu'ils ressemblent au français : actually, eventually, resume, assist, sensible, formation. Ce sont presque toujours des pièges."],
    ["resume, summarize, résumé : je mélange tout.", "resume (verbe) = reprendre. summarize / sum up = résumer. a résumé (nom, américain) = un CV. Pour retenir : re-sume = re-prendre."],
    ["« I suggest you to… », c'est faux ?", "Oui. Dis « I suggest we… », « I suggest that you… » ou « I'd suggest + -ing ». suggest n'est jamais suivi de quelqu'un + to."]
  ],
  prep: [
    ["Y a-t-il une logique pour in, on, at ?", "Pour le temps, oui : plus c'est précis, plus le mot est petit. in (mois, année) → on (jour, date) → at (heure)."],
    ["Pourquoi « the CPO at » et pas « of » ?", "Les deux existent. « at » insiste sur l'endroit où tu travailles et sonne plus naturel à l'oral ; « of » est un peu plus formel."],
    ["a ou an devant un sigle ?", "On écoute le premier son : an MBA (« em »), an SDK (« ess »), mais a PM (« pi »), a UX designer (« you »)."]
  ],
  ing: [
    ["Comment savoir si un verbe prend to ou -ing ?", "Pas de règle parfaite. Tendance : to pour une intention ou un but (want, decide, plan, hope), -ing pour l'activité elle-même (enjoy, finish, avoid, suggest)."],
    ["Pourquoi « look forward to seeing » et pas « to see » ?", "Parce qu'ici to est une préposition. Test : si tu peux mettre un nom à la place (« I look forward to the weekend »), le verbe prend -ing."],
    ["Comment ne plus oublier been dans I've been -ing ?", "Dis-le comme un seul mot, « I've-been-working », et répète trois fois à voix haute les phrases de ce chapitre."]
  ],
  q: [
    ["Pourquoi pas d'inversion dans « Do you know where it is? »",  "Le début (Do you know) porte déjà la question. La suite est une information, dans l'ordre normal."],
    ["Peut-on poser une question juste avec l'intonation ?", "À l'oral familier, oui : « You work here? ». Mais en entretien ou en networking, la forme avec auxiliaire est plus sûre."],
    ["Et « Since how long… » ?", "C'est du français traduit mot à mot. « Depuis combien de temps » = How long have you… ?"]
  ],
  tr: [
    ["Ma traduction est différente mais juste ?", "Plusieurs versions sont acceptées. Si la tienne est refusée alors qu'elle te semble correcte, touche « J'avais juste » : elle sera comptée, et je la verrai dans ton journal."],
    ["Faut-il traduire mot à mot ?", "Non : cherche ce qu'un collègue dirait. Souvent la phrase la plus simple est la plus naturelle."]
  ],
  weak: [
    ["Pourquoi cette station ?", "Elle est faite à partir de tes réponses enregistrées : participes passés (ate / eaten), orthographe des irréguliers, resume / sum up, « Since how long », « I suggest you to », « I know him for ». Elle s'enrichira avec tes prochaines erreurs."]
  ]
};

/* ---------- Station « Tes pièges » : faite à partir de tes erreurs ---------- */
TOPICS.push({ id:"weak", title:"Tes pièges", traps:"ate / eaten · forgot / forgotten · resume / sum up · « Since how long » · « suggest you to »",
  rule:`<p><b>Pourquoi cette station ?</b> Ces questions viennent de tes réponses enregistrées : ce sont les erreurs qui sont revenues.</p>
<p><b>Prétérit ou participe ?</b> Regarde juste avant le trou : have / has / had → participe (eaten, forgotten, written, drunk). Rien → prétérit (ate, forgot, wrote, drank).</p>
<p><b>Orthographe :</b> taught et caught (verbes en -ch) · thought, brought, bought · paid, said · lost (lose, un o).</p>
<p><b>Les calques à éviter :</b> « Since how long… » → How long have you… · « I suggest you to… » → I suggest we… · « I know him since / for… » → I've known him for…</p>`,
  items:[
  ["c","Have you ___ yet?",["eaten","ate"],"Après have, le participe : eaten.","have → la forme en -en : eaten, forgotten, written, chosen, taken."],
  ["c","I ___ at 7, before the meeting.",["ate","eaten"],"Pas de have : c'est le prétérit seul, ate.","« I eaten » n'existe pas : eaten a toujours besoin de have."],
  ["c","I've ___ my password again!",["forgotten","forgot"],"Après have : forgotten.","forgot = prétérit seul (« I forgot »)."],
  ["c","Yesterday I ___ my umbrella at home.",["forgot","forgotten"],"Pas de have, moment passé : forgot.","Même famille que got / gotten en américain."],
  ["c","We ___ too much kopi yesterday.",["drank","drunk"],"Pas de have : prétérit, drank.","i → a → u : drink, drank, drunk. Le prétérit prend le a."],
  ["c","Have you ever ___ durian juice?",["drunk","drank"],"Après have : le participe drunk.","drunk avec have = bu. drunk seul = ivre."],
  ["c","She has ___ three articles this month.",["written","wrote"],"Après has : written.","written garde le i de write et double le t."],
  ["c","He ___ a great post on LinkedIn yesterday.",["wrote","written"],"Pas de have, moment passé : wrote.","write → wrote : le i devient o."],
  ["c","I've ___ to Bangkok three times.",["flown","flew"],"Après have : flown.","fly, flew, flown, comme grow, grew, grown."],
  ["c","The film ___ at 8 last night.",["began","begun"],"Pas de have : began.","begin, began, begun : i → a → u."],
  ["f","My teacher ___ (teach) me a lot last year.",["taught"],"teach → taught.","Verbes en -ch → -aught : teach / taught, catch / caught."],
  ["f","Yesterday I ___ (pay) the bill.",["paid"],"pay → paid (pas payed).","Comme say → said, lay → laid."],
  ["f","I ___ (lose) my keys last week.",["lost"],"lose → lost.","lose (perdre, un o) ≠ loose (ample, deux o)."],
  ["f","Last night I ___ (think) about my sister.",["thought"],"think → thought.","Famille en -ought : think, bring, buy."],
  ["f","Last week we ___ (fly) to Penang.",["flew"],"fly → flew.","flight est le nom (un vol), pas le verbe."],
  ["c","Can you ___ your project in one sentence?",["sum up","resume"],"Résumer = sum up / summarize.","resume = reprendre. Pense « re-prendre »."],
  ["c","Let's ___ after lunch.",["resume","sum up"],"Reprendre après une pause : resume.","« The meeting will resume at 2 pm. »"],
  ["c","She told me a funny ___ about her first day.",["story","history"],"Une anecdote, un récit : story.","history = l'Histoire, le passé d'un pays ou d'une entreprise."],
  ["c","The ___ of the company goes back to 1990.",["history","story"],"Le passé de l'entreprise : history.","Tu peux dire « the company's history »."],
  ["c","At first it was hard, but I ___ got used to it.",["eventually","possibly"],"Finalement, au bout du compte : eventually.","possibly = peut-être."],
  ["c","We could ___ meet next week, if you're free.",["possibly","eventually"],"Peut-être, éventuellement : possibly.","eventually ne veut jamais dire « éventuellement »."],
  ["c","My ___ is tiny but I love cooking there.",["kitchen","cuisine"],"La pièce : kitchen.","cuisine = la gastronomie (Peranakan cuisine)."],
  ["e","Since how long have you lived in Singapore?",["How long have you lived in Singapore?","How long have you been living in Singapore?","How long have you been in Singapore?"],"« Depuis combien de temps » = How long, sans since.","Tu l'as écrit la dernière fois. Retiens : How long have you… ?"],
  ["e","I suggest you to try the laksa.",["I suggest you try the laksa","I suggest that you try the laksa","I suggest trying the laksa","I'd suggest trying the laksa","You should try the laksa"],"suggest n'est jamais suivi de quelqu'un + to.","Trois façons justes : I suggest you try · I suggest trying · You should try."],
  ["e","I know her for five years.",["I have known her for five years","I've known her for five years"],"Connaître depuis = present perfect : I've known.","know ne se met pas en -ing : jamais « I've been knowing »."],
  ["e","I manage to convince my manager last week.",["I managed to convince my manager last week","Last week I managed to convince my manager"],"last week → prétérit : managed.","Tu as oublié le -ed dans une traduction. Avec un repère passé, vérifie toujours la terminaison."],
  ["e","This is the first time I eat chilli crab.",["This is the first time I have eaten chilli crab","This is the first time I've eaten chilli crab","This is the first time I've had chilli crab","This is the first time I've tried chilli crab"],"Après « This is the first time » : present perfect.","Tu as mis le prétérit la dernière fois (ate). Bilan jusqu'à maintenant = have eaten."],
  ["t","On a emménagé il y a dix mois.",["We moved here ten months ago","We moved ten months ago","We moved in ten months ago"],"« il y a » → ago, avec le prétérit (moved).","Tu avais écrit « We had settled here for 10 months ago » : ago seul suffit, et le prétérit simple."],
  ["t","Je ne l'ai pas encore mangé.",["I haven't eaten it yet","I have not eaten it yet","I haven't had it yet","I haven't tried it yet"],"pas encore → haven't + participe + yet.","Participe : eaten, pas ate."],
  ["t","Tu as déjà oublié ?",["Have you already forgotten?","Have you forgotten already?","Did you already forget?","You've already forgotten?"],"have + forgotten (participe). already ici exprime la surprise.","Participe de forget : forgotten."]
]});
