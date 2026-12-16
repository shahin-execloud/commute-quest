# Optional: let Commute Quest ask Claude directly

By default the app works with **no keys and no cost**: for the daily AI quest, extra packs, headline cards and "Ask Claude", it opens the Claude app with the request filled in and you paste the answer back. In that mode one paste a day delivers today's and tomorrow's quests.

If you'd rather the app asks Claude by itself, for everyone who uses your copy, switch on this small relay. With it, the quests for today and tomorrow download by themselves whenever the app is opened with signal. It keeps your Anthropic API key secret on Cloudflare, so the key is never in the app or on anyone's phone.

> **Never put an API key in `js/config.js` or anywhere in this repository.** The site is public: anyone could copy the key and run up charges.

## What it costs

- Cloudflare Workers: free plan (100,000 requests a day).
- Anthropic API: you pay per use. A daily quest for one person is 12 questions with explanations, about six thousand tokens: around a cent or two with the default fast model. Set a monthly spend limit (step 1) so it can never surprise you.

## Set it up (about 15 minutes)

1. **API key with a limit.** At [console.anthropic.com](https://console.anthropic.com), create an API key. Under **Settings → Limits**, set a low monthly spend limit (for example $5).
2. **Create the Worker.** At [dash.cloudflare.com](https://dash.cloudflare.com) (free account), go to **Workers & Pages → Create → Create Worker**, name it `commute-quest-relay`, deploy, then **Edit code**, replace everything with [`worker.js`](worker.js) and **Deploy**.
3. **Add the settings.** In the Worker, open **Settings → Variables and Secrets** and add:
   - `ANTHROPIC_API_KEY` (type **Secret**): your key from step 1.
   - `PASSCODE` (type **Secret**): a passcode you'll give family and friends, e.g. `river-lantern-42`.
   - `ALLOWED_ORIGIN` (type **Text**): your app's site, e.g. `https://shahin-execloud.github.io`.
4. **Point the app at it.** Copy the Worker's address (like `https://commute-quest-relay.yourname.workers.dev`), put it in [`js/config.js`](../js/config.js) as `relayUrl`, and raise the version in `sw.js` (`CACHE`) and `js/app.js` (`VERSION`) so installed apps update.
5. **Give people the passcode.** In the app, **Me → New questions** asks for it once per phone.

## Dig deeper: access codes (version 2.1)

Dig deeper gives a person tips and further reading from Claude on one question. Only people whose access code is in the relay's settings can use it.

1. Deploy the current [`worker.js`](worker.js) to your Worker (paste it in and press Deploy).
2. In **Settings → Variables and Secrets**, add `ACCESS_CODES` (type **Secret**): one code per person, separated by commas, for example `PLUM-4821,KITE-7730`. Make each code hard to guess.
3. Give each person their code. They enter it once under **Me → Dig deeper access**.
4. To withdraw access, remove that code from `ACCESS_CODES`. It stops working at once.
5. Optional daily cap. Create a KV namespace (**Storage & Databases → KV**), bind it to the Worker under **Settings → Bindings** with the variable name `LIMITS`, and add `DIG_DAILY` (type **Text**), for example `30`. Each code is then limited to that many requests a day. Without the binding, codes are still checked but not counted.

One Dig deeper request costs a fraction of a cent with the default model. The monthly spend limit from step 1 above is the hard ceiling whatever happens.

> **Upgrading from version 1.0?** Version 2.0 asks for longer answers. If you set up the relay before, paste the new [`worker.js`](worker.js) into your Worker and deploy it again.

To switch it off again, empty `relayUrl` (and bump the versions). The app goes back to the copy-paste helper.
