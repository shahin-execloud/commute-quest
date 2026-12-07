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

<img src="docs/screens.jpg" alt="The morning ride, a Persian vocabulary question, the word-match game and the progress screen">

## Start in one minute

1. Scan the QR code with your phone camera, or tap **Open the app**.
2. Put it on your home screen:
   - **Android (Chrome):** tap **Install the app on this phone** on the welcome screen. If you don't see it, open the ⋮ menu and choose **Install app**.
   - **iPhone (Safari):** tap **Share** (on newer iPhones, tap ⋯ next to the address bar first), choose **Add to Home Screen**, keep **Open as Web App** on and tap **Add**.
3. Open Commute Quest from its new icon, type your name, pick your topics and start your first ride.

> **iPhone:** set up from the home-screen icon, not in Safari. iPhone keeps the two apart, so anything done in Safari does not appear in the installed app.

## What it does

- **Two rides a day.** *To work* is for learning: cards due today, Persian, a quick quiz, architecture practice, a talking point and estimation puzzles. *Home* is for recall and unwinding: questions on what you learnt that morning, a memory challenge, a couplet duel, then two minutes of slow breathing. Choose 10, 20 or 30 minutes.
- **Your topics.** Each person picks what they want: Persian, Poetry, Music, People & news, Sport, Tech & AI, Architect, General knowledge. Memory games, talking points and calm are always on.
- **Built to make things stick.** Anything you miss, new Persian words and saved talking points go into a deck that brings them back after 1, 2, 4, 8, 16 and 35 days. The evening ride tests the morning's material.
- **Fun to come back to.** XP in 11 skills, levels and ranks from *Passenger* to *Legend of the Line*, answer streaks that multiply your XP, three daily quests, ride rewards and 18 badges. Weekends don't break your streak, and you can earn streak freezes.
- **Games:** word match, memory pairs, proverb builder, couplet duel (Hafez, Saadi, Rumi, Ferdowsi, Khayyam and more), digit span, grid sequence, tech anagrams and Fermi estimates.
- **Ask Claude (optional).** Fresh question packs, *Headline → card* for today's news, and *Ask Claude* for more on any answer. These open the Claude app with the question filled in; you paste the answer back. No keys and no cost. Hosts can switch on a direct connection instead: see [relay/README.md](relay/README.md).

## Several people, one phone

Each person taps **Add a person** and gets their own topics, deck and progress. An optional 4-digit PIN stops people opening someone else's profile by mistake. There is no sign-up, so there's no password to forget.

## Private, and works offline

Everything stays on the phone: no accounts, no adverts, no tracking. After the first visit the app works without internet. To move to a new phone, go to **Me → Save a backup**, then use **Restore from a backup** on the new phone.

## Share it

- In the app, **Me** has a **Share the app** card with a QR code to scan.
- Print the [poster](https://shahin-execloud.github.io/commute-quest/poster.html).
- Or send the link: https://shahin-execloud.github.io/commute-quest/

> The *News* questions are a snapshot dated November 2026 and will age. For current news, use **Headline → card**.

<details>
<summary><b>For the person who looks after this copy</b></summary>

- **Publish:** Settings → Pages → Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)** → **Save**. The app appears at https://shahin-execloud.github.io/commute-quest/ within a minute or two.
- **QR code:** an automatic task (`.github/workflows/qr-code.yml`) redraws `docs/qr-code.svg` and `docs/qr-code.png` and corrects the links on this page after every change, so a renamed or copied repository always gets the right code. To run it yourself: `node .github/make-qr.js https://shahin-execloud.github.io/commute-quest/`
- **Update the app:** change the files, then raise the version in `sw.js` (`CACHE`) and in `js/app.js` (`VERSION`). Installed apps offer the update the next time they open with internet.
- **Add content:** questions, Persian words, proverbs, couplets, talking points and puzzles live in `js/data.js`, each list with a comment showing its shape.
- **Files:** `index.html` is the app; `js/app.js` the logic; `js/data.js` the content; `js/config.js` the optional Claude relay switch; `sw.js` makes it work offline; `manifest.webmanifest` holds the home-screen settings; `poster.html` is the printable poster; `relay/` is the optional Cloudflare Worker.
- Plain HTML, CSS and JavaScript: no build step and no server code.
- **Licence:** MIT (see `LICENSE`). Fonts (Bricolage Grotesque, Figtree, Vazirmatn) are under the SIL Open Font Licence; the QR generator is MIT. The classical Persian couplets are public domain.

</details>
