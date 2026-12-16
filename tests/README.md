# Tests

Automated checks. Run them before merging any change into `main`. GitHub also runs all of them on every push (see the Actions tab).

| Script | What it checks |
| --- | --- |
| `v21.js` | 35 checks for version 2.1, loaded by `run.js`: the hunt for packs, pack rules, no repeats, levels, Dig deeper with a simulated relay, the relay worker itself, the new screens and the update from 2.0 data |
| `run.js` | 100 checks for version 2.0, named after the requirement they prove (US-, FR-, NFR-): tips and explanations for every built-in question, the upgrade from saved 1.0.0 data (a long-used person, a new person, two people with a PIN), backup codes, the daily AI quest and its checks, the Library, voice, the Now, Today and Week views, the look, privacy and size. Runs in a simulated phone with a simulated phone database, so it needs only Node. |
| `suite.py` | 44 checks in browser journeys in Chrome at phone size: a real update from 1.0.0 through the "A new version is ready" prompt, a full ride and the Library with the network off, view switching, voice settings, touch-target sizes and iPad layouts. It starts its own local server. |

## Run

```
cd tests
npm install
npm test
```

`suite.py` needs Python 3 and Playwright:

```
pip install playwright
playwright install chromium      # or set CHROME_PATH to a Chrome you already have
python3 tests/suite.py           # from the project folder
```

Each script prints its results and exits with code 0 when everything passes. Screenshots taken during a run are saved to `tests/screenshots/`, which is not committed.

## Saved data from older versions

`fixtures/v1.0.0.json` is what version 1.0.0 really stored on a phone: four people, two PINs, three weeks of progress and a backup code. `run.js` loads it into the new version and compares every value; `suite.py` uses the 1.0.0 files themselves, taken from git. Before each release, save a fixture of the current version with `make-fixture.js` (see `docs/DEVELOPMENT.md`).
