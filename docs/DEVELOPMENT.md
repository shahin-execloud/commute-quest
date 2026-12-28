# Commute Quest: how the project is organised

Plain HTML, CSS and JavaScript. No build step, no server. `main` is the live app.

## Files

| File | Holds |
| --- | --- |
| `index.html` | The page. Its `<body>` is kept the same as in 1.0.0 on purpose (see "Updates" below) |
| `js/app.js` | `VERSION`, and the list of parts to load in order |
| `js/core.js` | Helpers, saved data and its upgrades (`DATA`, `UPGRADES`), XP and streaks, Library records, the question screens, the ride plan, celebrations |
| `js/games.js` | Word match, pairs, proverbs, digit span, grid sequence, anagrams, estimates, breathing, talking points, deck review |
| `js/quest.js` | Reaching Claude (relay or copy-and-paste), the daily AI quest, extra packs, Headline → card |
| `js/feed.js` | Version 2.1: the hunt for question packs, levels per topic, picking without repeats, the small rewards on screen, Dig deeper |
| `feed/` | Question packs: `src/*.txt` are written by hand, `build.js` turns them into the `.json` files and `index.json` that phones download. See [FEED.md](FEED.md) |
| `js/voice.js` | Read aloud with the phone's own voices |
| `js/store.js` | The phone database (IndexedDB): AI questions, quests, Library records, pre-upgrade copies |
| `js/views.js` | Every screen, people and PINs, backup, sharing, the tour, updates and taps |
| `js/data.js` | Skills, topics, questions, Persian words, couplets, proverbs, talking points, puzzles |
| `js/explain.js` | A tip and a longer explanation for every built-in question |
| `css/app.css` | The look. Every colour is a variable in `:root`; sizes are in rem. From 2.2 its last section is the soft fabric layer (cloth surfaces, soft pills, pressed-in fields, larger gaps) |
| `icons/3d/` | The 18 icons of the 3D set, one SVG each |
| `sw.js` | Offline cache: the `CACHE` name and the `FILES` list |
| `tests/` | Automated checks, and saved data from older versions in `tests/fixtures/` |

## Releasing

1. Work on a branch (`feature/...` or `fix/...`).
2. Raise `VERSION` in `js/app.js` and `CACHE` in `sw.js`. Add any new file to `FILES` in `sw.js`. Add a section to `CHANGELOG.md` and a row to its table.
3. Run `cd tests && npm install && npm test`, and the browser journeys with `python3 tests/suite.py` (see `tests/README.md`). GitHub runs all of them on every push.
4. Merge into `main`. GitHub Pages publishes it within a minute or two.
5. GitHub tags the release by itself (`v2.0.0`) with the notes from `CHANGELOG.md` (`.github/workflows/release.yml`).

## Updates on installed phones

Installed apps check for a new version each time they are opened or brought back to the front. The new files are
downloaded as one complete set. The person then sees **A new version is ready** and taps **Update**, or gets the new
version the next time the app is fully closed and reopened. A rollback must be published under a new, higher version number.

Version 1.0.0 fetched `index.html` from the network but took its scripts from the phone. So that such a phone keeps
working until Update is tapped, `index.html` still has the 1.0.0 `<body>` and loads the same four script names;
version 2 builds its own screen in `buildShell()` and loads its parts from `js/app.js`. A test compares the `<body>`
with the one saved in `tests/fixtures/v1.0.0.json`. From 2.0.0 on, the page comes from the same saved set as the
scripts, so this constraint can be dropped once nobody is left on 1.0.0.

## Stored data never gets lost

- Storage names: `cq.device` (people on this phone), `cq.p.<id>` (one person). They never change.
- The phone database `commute-quest` holds `q` (AI questions), `quest` (daily quests and extra packs), `lib` (one
  record per question a person has met) and `bak` (a person's data as it was before an upgrade, kept 30 days).
- `DATA` in `js/core.js` counts changes to the stored format (1 = 1.0.0, 2 = 2.0.0). To change the format, raise
  `DATA`, give new fields a default in `blank()` and add one entry to `UPGRADES`. A step may only add fields.
- Before a new release, save what the current version stores:
  `git worktree add /tmp/old v2.0.0 && node tests/make-fixture.js /tmp/old tests/fixtures/v2.0.0.json`,
  then add an upgrade section for that fixture in `tests/run.js`. The 1.0.0 fixture stays, so every release
  proves it can upgrade from every earlier one.

## Content rules the tests enforce

- Every question in `js/data.js` has an entry in `js/explain.js`: a one-line tip and a longer explanation of 120 to 180 words.
- A tip never contains the answer.
- Every Persian word has a pronunciation, an example sentence that contains the word, its meaning and a note.
- No emoji anywhere in the app's screens or code: icons come from `icons/3d/`, small glyphs from `GL` in `js/core.js`.

## The daily AI quest

`questPrompt()` in `js/quest.js` builds the request from topics, levels and recent question titles only.
`checkQuestions()` drops anything incomplete, ambiguous, repeated, or with a tip that gives the answer away; a quest
needs at least six valid questions. `storeQuest()` writes the questions and the quest record in one transaction.
With the relay, `ensureQuests()` fetches missing quests three questions per request, each request limited to 20 seconds.
