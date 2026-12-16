# Writing a question pack

The app looks for new questions on its own site every time it has a connection (version 2.1, US-3.1). A pack is one text file in `feed/src/`. This page is the guide for whoever writes one, person or Claude.

Packs are content, not code. Adding one changes only the `feed/` folder: no version number changes, and nobody has to update the app to receive it.

## Steps

1. Create `feed/src/YYYY-MM-DD.txt`, named for the day it is published. Never edit or delete an older pack: phones that already hold it will not download it again.
2. Write the questions in the format below.
3. Run `node feed/build.js`. It checks every question, stops with a list of problems if any rule is broken, and otherwise writes `feed/<pack>.json` and `feed/index.json`.
4. Run the tests: `cd tests && node run.js`.
5. Commit on a branch named `feed/YYYY-MM-DD`, push, wait for the Tests workflow to pass on GitHub, then merge to `main`. If a check fails, fix the pack; do not publish it.

## Format

```
# date: 2026-12-22

@ tech 3 recent g=rust
Q Which programming language, whose version 1.0 arrived in 2015, promises memory safety without a garbage collector?
A Rust
O Go | Kotlin | Swift
T It grew up at Mozilla, and its mascot is a crab.
X Rust checks memory use at compile time through its ownership rules, so it needs no garbage collector.
M A longer explanation of 35 to 130 words that adds something the short one did not say.
R Rust (programming language) ; Memory safety
```

| Line | Meaning |
| --- | --- |
| `# date:` | The publication date. Required once, near the top. |
| `@` | Starts a question: topic, level, then for `tech` either `recent` or `historic`, then an optional subject tag `g=`. |
| `F` | Persian text shown large above the question. Optional. |
| `Q` | The question, in English. |
| `A` | The right answer. |
| `O` | Exactly three wrong answers, separated by `\|`. |
| `T` | A tip. It must help and must not contain the answer. |
| `X` | The short explanation, 50 words at most. |
| `M` | The longer explanation, 35 to 130 words. |
| `R` | Further reading: one to three titles separated by `;`. Use the exact title of an English Wikipedia article. The app opens each as a search, so a slightly wrong title still leads somewhere useful. |

Topics: `fa` Persian, `poet` poetry, `music`, `people`, `sport`, `tech`, `arch` (software architecture), `know` general knowledge.

When the answer and all three wrong answers are in Persian script, the app shows the options right to left by itself.

## Level

| Level | Name | Who gets it right |
| --- | --- | --- |
| 1 | Warm-up | Almost everyone who follows the subject a little |
| 2 | Steady | An interested general reader |
| 3 | Sharp | Someone who reads about the subject regularly |
| 4 | Tough | Someone who has studied or worked in it |
| 5 | Master | A specialist, or a lucky guess |

Aim for a spread in every topic of roughly 15% level 1, 25% level 2, 30% level 3, 20% level 4 and 10% level 5. Persian (`fa`) starts at level 2: players already know the everyday words.

## Rules for a good pack

- **Size.** About 100 questions, at least 10 in each of the eight topics. A pack must stay under 300 KB.
- **No repeats.** Do not ask something an earlier pack or the built-in set already asks, even in other words. `feed/build.js` refuses an identical question; read the earlier packs for the rest.
- **Technology.** Equal numbers of `recent` (2010 onwards) and `historic`.
- **Stable facts only.** Nothing that is likely to be wrong within a year: no current office holders, prices, rankings or "the record is". Dated events and firsts are safe. Check anything from the last two years against a reliable source before including it.
- **Persian.** Go beyond everyday vocabulary: formal and literary words, compound verbs, idioms, proverbs. Give the Persian in Persian script.
- **Poetry.** Quote only poets whose work is out of copyright (the classical poets). Questions about twentieth-century poets are factual and carry no lines of verse. Quote a line only if you are certain of its wording.
- **Subject tags.** Give questions on the same subject the same `g=` tag, so the app does not ask them back to back.
- **Wrong answers** must be plausible and clearly wrong. No trick questions, and no "all of the above".
- **Tone.** Plain English, no slang, no emoji. An explanation should teach something a curious adult would repeat to a friend.
- **Neutrality.** No questions that ask for an opinion or take a side on a current political or religious dispute.
