# English, lah!

**Live app: [marl75.github.io/english-lah](https://marl75.github.io/english-lah/)** · **[Try it without an account](https://marl75.github.io/english-lah/?demo)** (nothing is saved to an account)

A progressive web app to practise English as a French speaker, built from the mistakes I actually make: tenses, *since / for / ago*, *yet / already / ever*, irregular verbs, false friends, prepositions, verb + *to* or *-ing*, questions, and translations.

## Features

- **Stations**: 10 themed sets (223 exercises), each with its rule, frequently asked questions and explanations; one station, "Tes pièges", is built from my own recorded mistakes
- **Four exercise types**: multiple choice (stacked tiles), fill in the blank, translation (French → English), fix the sentence
- **Explanations that answer "why not?"**: every wrong option and every common wrong answer has its own explanation, plus a tip to remember the rule
- **Lenient checking**: contractions, numbers in digits or words, British/American spelling, common synonyms and small typos are accepted; for a wrong sentence, the app shows word by word what changes
- **Spaced practice**: a missed question comes back later in the same set, then stays in "Mes erreurs" until it is answered correctly in a later set
- **Resume anytime**: leave a station and pick it up where you stopped
- **Speed round**: 10 multiple-choice questions, 10 seconds each, weighted towards weak points
- **"Mes phrases"**: write your own sentences and copy them to have them corrected
- **Synced across devices** with an account; **works offline**; **installable** on a phone
- **Answer log** per account (`users/{uid}/answers`) to analyse recurring mistakes

## Stack

- Plain HTML, CSS and JavaScript, no build step
- Demo mode with `?demo` in the address: no account, progress kept on the device only
- [Firebase](https://firebase.google.com/) Authentication (email and password) and Firestore, with security rules in `firestore.rules` (deploy with `firebase deploy --only firestore:rules`)
- Service worker (`sw.js`) for offline use, web app manifest for installation; bump `VERSION` in `sw.js` on each release
- Icons generated from `tools/icon.html` with `tools/make-icons.sh` (headless Chrome)

## Content

- `js/content.js`: the stations, rules and exercises
- `js/extra.js`: corrected prompts, "why not?" explanations, FAQ per station and the "Tes pièges" station
- `js/check.js`: answer normalisation and comparison

## Run locally

Serve the folder with any static server, for example `python3 -m http.server 8000`, then open http://localhost:8000/?demo.
