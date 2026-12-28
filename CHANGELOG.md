# Commute Quest: version history

Every released version has a tag on GitHub (for example `v2.0.0`), created automatically when the version number on `main` changes. To see the app's code as it was in any version, open that tag under [Releases](https://github.com/shahin-execloud/commute-quest/releases).

| Version | Released | Tag | Built on branch | Stored data format |
| --- | --- | --- | --- | --- |
| 2.2.0 | 2026-12-28 | `v2.2.0` | `feature/soft-fabric` | 2 |
| 2.1.0 | 2026-12-16 | `v2.1.0` | `feature/the-hunt-and-levels` | 2 |
| 2.0.1 | 2026-12-14 | `v2.0.1` | `fix/first-visit-reload` | 2 |
| 2.0.0 | 2026-12-14 | `v2.0.0` | `feature/daily-quest-and-programme-views` | 2 |
| 1.0.0 | 2026-12-13 | `v1.0.0` | `main` | 1 |

Version numbers: the first number changes for a big change, the second for a new feature, the third for a bug fix. An upgrade never changes or removes what a person's phone has stored; it only adds new settings.

## 2.2.0 · 2026-12-28 · A softer look

**Open the app:** https://shahin-execloud.github.io/commute-quest/

The same calm, tactile style as the owner's other apps, with Commute Quest's own lime and cyan.

### New
- **Soft fabric.** Screens look like soft graphite cloth with a fine weave and a gentle light from above. Cards, the hero and the tab bar are raised on a soft shadow and have rounder corners.
- **Soft pills.** Buttons, chips and answer options are rounded pillows that sink a little when tapped. Reduce Motion turns the movement off.
- **Pressed in.** Search, text fields and switches sit slightly into the cloth, so it is clear where to type and choose.
- **Room to breathe.** More space between sections, so you look at one thing at a time on a busy ride.
- **Same energy.** Lime still marks the next action and cyan the highlights. Wrong-answer coral is a shade lighter so it stays readable on the grey cloth. Text keeps at least 4.5 to 1 contrast.

### Kept
- Nothing stored changes; the format stays 2. The update arrives by itself as before. No new files.

### For maintainers
- Every colour and shadow is still a variable in `:root`; the new ones are `--page`, `--weave`, `--cloth`, `--pillow`, `--wellbg`, `--seam`, `--tabon`, `--soft`, `--lift`, `--well`, `--glowl`, `--gap`, `--r-card` and `--r-row`. The soft fabric layer is the last section of `css/app.css`.
- `tests/v22.js` adds checks for the look (contrast, the shared values, states that keep their colours). The FR-2.15 check now names the new base colours.

## 2.1.0 · 2026-12-16 · New questions every week, levels and Dig deeper

**Open the app:** https://shahin-execloud.github.io/commute-quest/

This version delivers the user stories for version 2.1 (US-3.1 to US-3.10).

### New
- **The hunt.** Whenever the app has a connection it looks on its own site for new question packs, downloads them in the background and keeps them for offline play. Home shows what it found that day. A new pack is published every week.
- **255 new questions** in the first set: technology split evenly between recent and historic, software architecture, general knowledge, people, music and sport.
- **Persian beyond the basics.** Formal and literary vocabulary, idioms and proverbs at levels 2 to 5, and poetry from Rudaki to the twentieth century: who wrote it, how the couplet ends, what it means, the forms and the devices.
- **No repeats.** A question you have answered is not asked again in rides, quests or packs. Misses return only in the deck. When a topic has nothing new left, the round is marked as a replay.
- **Levels.** Every question has a level from 1 (Warm-up) to 5 (Master), and so has each of your topics. Right answers without a tip raise a topic's level; harder questions earn more XP. A new level is celebrated.
- **Daily quest with nothing to paste.** The quest of 12 is now built from packs for today and tomorrow. The route through Claude is used only if packs cannot fill it.
- **Dig deeper** for people with an access code: one tap after an answer, or on any Library question, returns why it matters, a way to remember it, a related fact and three things to read. It is saved with the question and opens offline. Codes are given out by the host and checked by the relay.
- **Further reading for everyone.** Every pack question has a link under Tell me more.
- **A livelier app.** A combo meter, sparks for a right answer and a gentle shake for a miss, varied words of encouragement, a ring for the daily goal on Home, stars and a personal best at the end of a ride, and each topic's level on Progress. Reduce Motion turns the movement off.

### Kept
- Everything a person has stored is unchanged. The stored format stays at 2: the new values (levels, access code, markers) are added with defaults.
- People who already have the app see "A new version is ready" and tap Update. A What's new card appears once.

### For hosts
- **Relay.** `relay/worker.js` now accepts `ACCESS_CODES`, an optional daily cap per code (`DIG_DAILY` with a `LIMITS` counter store) and writes the Dig deeper prompt itself. Deploy the new file to switch Dig deeper on. Steps are in `relay/README.md`.
- **Packs.** `docs/FEED.md` explains how to write one; `node feed/build.js` checks and builds it. Packs change only `feed/` and need no version change.

### For maintainers
- 35 new checks named after FR-3.xx and NFR-26 to NFR-33, in `tests/v21.js`, and eight new browser checks. Totals: 135 checks and 44 browser checks.

### Not in this version
- Questions written live for each person through the relay remain available but are not the main source.
- The design file is not redrawn; the app keeps its colours, fonts and icons.

## 2.0.1 · 2026-12-14 · No reload during a first visit

### Fixed
- On a first visit the page reloaded itself once, a few seconds in, when its offline copy was ready. A new person could lose the name they had just typed in setup. The page now reloads only when an update is accepted.

### For maintainers
- The browser journeys wait for version 1.0.0's own first reload before the update journey starts, which had made one run on GitHub fail. A new check covers the first visit. The checks read the version number from `js/app.js`, so a new version needs no edits to them.

## 2.0.0 · 2026-12-14 · Daily AI quest, programme views and a new look

**Open the app:** https://shahin-execloud.github.io/commute-quest/

This version delivers both releases of the requirements document in one update: Release 1 (US-1.1 to US-1.9) and Release 2 (US-2.1 to US-2.8).

### New
- **Now, Today and Week.** Now shows the next exercise with its topic, type, minutes and XP, and one Start button. Today lists both rides stage by stage. Week shows Monday to Sunday, done and planned. Tap the switch or swipe sideways; a day opened from Week goes back to Week at the same place.
- **A daily AI quest.** Twelve new questions a day, written by Claude for each person's topics and level. Today's and tomorrow's quests are kept on the phone, so they play with no signal. In copy-and-paste mode one request and one paste deliver both days; with the relay they download by themselves.
- **Tips and explanations.** A tip before answering (it halves the XP), a short explanation after every answer, and a longer one behind Tell me more: for AI questions and for all 117 built-in questions, 78 Persian words and 18 couplets.
- **Library.** Every question met, with search and filters for topic, date, right, wrong and saved, the last answer, past attempts, Try again and Add to deck.
- **Voice.** Read aloud with voices installed on the phone: one for English, one for Persian, three speeds, a choice of what is read, and auto-read. Where a language has no voice, its speaker buttons are hidden and Voice says why.
- **Extra packs.** Six new questions on a chosen topic, stored on the phone and playable later offline.
- **A new look.** One shared set of colours, sizes and components; one main action per screen as a large button; five labelled navigation items; an offline marker; "needs signal" labels; and a set of 18 3D icons that replaces every emoji.
- **Celebrations** under two seconds for a finished ride, a new level and an extended streak. A tap skips them, and Reduce Motion turns them off.
- **Share card.** A full-screen card with the QR code, two taps from home: Me, then Share the app.
- **Report a mistake.** A flagged question leaves that person's rides and deck.

### Improved
- New versions download as one complete set, and the page is served from that same set, so a phone never runs a mix of old and new files.
- The app looks for a new version, and for missing quests, each time it is opened or brought back to the front.
- Backups now hold voice settings, answer history and answered AI questions, and can be saved as a file.
- Automated checks run on GitHub on every change: 100 checks named after the requirement they prove, and 35 browser checks in Chrome (36 from 2.0.1), including a real update from 1.0.0.

### Kept
- Everything stored by 1.0.0 is unchanged after the update: names, PINs, topics, XP, levels, streaks, freezes, badges, bests, decks and day history. Storage names are the same.
- Questions answered in 1.0.0 appear in the Library. Dates and results of each attempt are recorded from 2.0.0.
- An untouched copy of each person's 1.0.0 data is kept on the phone for 30 days and can be restored from Me.
- Backup codes made in 1.0.0 still restore.
- A What's new tour of three cards appears once per person and can be skipped.

### For hosts
- The optional relay (`relay/worker.js`) now allows longer requests and answers. If you had set it up, deploy the new file.

### Not in this version
- FR-2.10, replaying a finished stage from Today without earning its XP twice, and FR-2.25, a redrawn Home Screen icon, were marked "Could" and are left for a later version. A light colour scheme (Q8) is also left out.

## 1.0.0 · 2026-12-13 · First public release

### New
- Two rides a day, built from quizzes, Persian vocabulary and proverbs, classical couplets, memory games, estimation puzzles, talking points and slow breathing.
- XP in 11 skills, levels and ranks, streaks with freezes, three daily quests and 18 badges.
- A spaced-repetition deck for misses, new words and saved talking points.
- Several people on one phone, each with their own topics and an optional PIN; backup codes.
- Private and offline: no sign-up, no tracking, and it works without internet after the first visit.
- Fresh packs, Headline → card and Ask Claude through the Claude app, or through an optional relay.

Code of this release: commit `6a1ebee`.
