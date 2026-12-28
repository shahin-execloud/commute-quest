<p align="center">
  <img src="icons/icon-192.png" width="96" height="96" alt="">
</p>

<p align="center">
  <a href="https://shahin-execloud.github.io/commute-quest/"><img src="docs/qr-code.svg" width="240" alt="QR code"></a>
</p>

# Commute Quest

**Turn your commute into a daily brain game.** Quizzes, puzzles, memory challenges, Persian words and poems, fun facts to share, and two minutes of calm on the way home. Free, no sign-up, and it works offline (even in tunnels).

### [▶ Open the app](https://shahin-execloud.github.io/commute-quest/)

Or scan the QR code above with your phone camera.

<img src="docs/screens.jpg" alt="The Now view with the next exercise and the daily goal ring, a question with its level and combo meter, a right answer, and the level of each topic">

## Start in one minute

1. Scan the QR code with your phone camera, or tap **Open the app**.
2. Put it on your home screen:
   - **Android (Chrome):** tap **Install the app on this phone** on the welcome screen. If you don't see it, open the ⋮ menu and choose **Install app**.
   - **iPhone (Safari):** tap **Share** (on newer iPhones, tap ⋯ next to the address bar first), choose **Add to Home Screen**, keep **Open as Web App** on and tap **Add**.
3. Open Commute Quest from its new icon, type your name, pick your topics and start your first ride.

> **iPhone:** set up from the home-screen icon, not in Safari. iPhone keeps the two apart, so anything done in Safari does not appear in the installed app.

## What it does

- **Now, Today, Week.** *Now* shows your next exercise and starts it with one tap. *Today* lists both rides stage by stage, with minutes and what is done. *Week* shows Monday to Sunday: what you did and what is planned. Tap the switch or swipe sideways.
- **Two rides a day.** *To work* is for learning: cards due today, Persian, a quick quiz, architecture practice, a talking point and estimation puzzles. *Home* is for recall and unwinding: questions on what you learnt that morning, a memory challenge, a couplet duel, then two minutes of slow breathing. Choose 10, 20 or 30 minutes.
- **New questions every week.** Whenever the app has signal it looks for new question packs on its own site and keeps them on your phone. A question you have answered is not asked again. Each day's quest of 12 is built from the packs for today and tomorrow, so it plays in a tunnel. (The earlier daily AI quest, written by Claude through the relay or by copy and paste, still works when packs run out.)
- **Levels.** Every question has a level from Warm-up to Master, and so does each of your topics. Right answers without a tip raise the level, and harder questions earn more XP.
- **Dig deeper.** With an access code from the host, one tap gives tips and further reading from Claude on any question. Everyone gets a further-reading link on new questions.
- **Tips and explanations.** Every question has a *tip* before you answer (it halves the XP), a short explanation after every answer, and a longer one behind *Tell me more*. All of it is stored on the phone.
- **Library.** Every question you have met, with your last answer. Search by word, or filter by topic, date, right, wrong and saved. Open one to read it, try it again or add it to your deck.
- **Voice.** Questions, answers and explanations read aloud in a voice you choose from those on your phone: one for English, one for Persian, at three speeds. It works offline, and nothing is sent to a speech service.
- **Your topics.** Each person picks what they want: Persian, Poetry, Music, People & news, Sport, Tech & AI, Architect, General knowledge. Memory games, talking points and calm are always on.
- **Built to make things stick.** Anything you miss, new Persian words and saved talking points go into a deck that brings them back after 1, 2, 4, 8, 16 and 35 days. The evening ride tests the morning's material.
- **Fun to come back to.** XP in 11 skills, levels and ranks from *Passenger* to *Legend of the Line*, answer streaks that multiply your XP, three daily quests, ride rewards, short celebrations and 18 badges. Weekends don't break your streak, and you can earn streak freezes.
- **Games:** word match, memory pairs, proverb builder, couplet duel (Hafez, Saadi, Rumi, Ferdowsi, Khayyam and more), digit span, grid sequence, tech anagrams and Fermi estimates.
- **More from Claude (needs signal).** *Extra packs* of six new questions on a topic, *Headline → card* for today's news, and *Ask Claude* for more on any answer. These open the Claude app with the request filled in; you paste the answer back. No keys and no cost. Hosts can switch on a direct connection instead: see [relay/README.md](relay/README.md).

#### New in version 2.2

- **A softer look, same energy.** Every screen now looks like soft graphite cloth: rounded cards raised on a gentle shadow, buttons that feel like soft pills and sink a little when you tap them, and more room around each section so your eyes rest on one thing at a time. Lime and cyan still mark what to do next.
- Nothing you stored changes. The update arrives by itself as before.

#### New in version 2.0

- Now, Today and Week views, with a sneak peek of the next exercise.
- A daily AI quest, with today and tomorrow kept on the phone.
- A tip, a short explanation and a longer one for every question, built-in ones included.
- The Library of every question you have met.
- Voice: read aloud in the English and Persian voices you choose.
- A new look made for a busy Tube: one clear action per screen, large buttons, an offline marker, and a set of 3D icons.
- The update arrives by itself and keeps everything: profiles, PINs, progress, decks and backups. See [CHANGELOG.md](CHANGELOG.md).

## Several people, one phone

Each person taps **Add a person** and gets their own topics, deck and progress. An optional 4-digit PIN stops people opening someone else's profile by mistake. There is no sign-up, so there's no password to forget.

## Private, and works offline

Everything stays on the phone: no accounts, no adverts, no tracking. After the first visit the app works without internet; a small marker shows when you are offline, and the few things that need signal say so. To move to a new phone, go to **Me → Save a backup**, then use **Restore from a backup** on the new phone.

## Share it

- In the app, tap **Me**, then **Share the app**, for a full-screen card with a QR code to scan.
- Print the [poster](https://shahin-execloud.github.io/commute-quest/poster.html).
- Or send the link: https://shahin-execloud.github.io/commute-quest/

> The *News* questions are a snapshot dated November 2026 and will age. For current news, use **Headline → card**.

<details>
<summary><b>For the person who looks after this copy</b></summary>

- **Publish:** Settings → Pages → Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)** → **Save**. The app appears at https://shahin-execloud.github.io/commute-quest/ within a minute or two.
- **QR code:** an automatic task (`.github/workflows/qr-code.yml`) redraws `docs/qr-code.svg` and `docs/qr-code.png` and corrects the links on this page after every change, so a renamed or copied repository always gets the right code. To run it yourself: `node .github/make-qr.js https://shahin-execloud.github.io/commute-quest/`
- **Update the app:** change the files on a branch, then raise the version in `js/app.js` (`VERSION`) and in `sw.js` (`CACHE`), add any new file to the list in `sw.js`, and add a section to `CHANGELOG.md`. Installed apps show **A new version is ready** the next time they open with internet, and keep all saved progress. How to release: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
- **Versions:** every released version has a tag (for example `v2.0.0`), created automatically when the version number on `main` changes. The list is in [CHANGELOG.md](CHANGELOG.md).
- **Tests:** `cd tests && npm install && npm test`, and `python3 tests/suite.py` for the browser journeys. GitHub runs all of them on every push (see the Actions tab).
- **Add content:** questions, Persian words, proverbs, couplets, talking points and puzzles live in `js/data.js`, each list with a comment showing its shape. Every question also needs a tip and a longer explanation in `js/explain.js`; the tests fail if one is missing or if a tip gives the answer away.
- **Files:** `index.html` is the page; `js/app.js` holds the version number and loads the parts: `js/core.js` (saved data, questions, rides), `js/games.js`, `js/quest.js` (daily AI quest and Claude), `js/voice.js`, `js/store.js` (the phone database) and `js/views.js` (screens). `js/data.js` and `js/explain.js` are the content; `js/config.js` the optional Claude relay switch; `icons/3d/` the icon set; `sw.js` makes it work offline; `manifest.webmanifest` holds the home-screen settings; `poster.html` is the printable poster; `relay/` is the optional Cloudflare Worker.
- Plain HTML, CSS and JavaScript: no build step and no server code.
- **Licence:** MIT (see `LICENSE`). Fonts (Inter, Space Grotesk, Vazirmatn) are under the SIL Open Font Licence; the QR generator is MIT. The classical Persian couplets are public domain.

</details>
