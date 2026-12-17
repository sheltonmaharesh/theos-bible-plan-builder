# Tests

Automated browser tests for the whole site, written with [Playwright](https://playwright.dev).
The list of every test case, in plain words, is in [TEST-CASES.md](TEST-CASES.md).

Each test runs twice: on a computer screen (Chrome, mouse) and on a phone screen (Pixel 7, touch).
The plan engine tests run once, without a browser.

## Run them

You need Node.js 18 or newer. From the `tests` folder (the test tools live there, so the website itself stays free of build tools):

```bash
cd tests
npm install                          # once: installs Playwright
npx playwright install chromium      # once: downloads the test browser
npm test                             # runs everything (about 2 minutes)
```

Only the computer or only the phone: `npm run test:desktop`, `npm run test:phone`.
One test by its ID: `npx playwright test -g "G-06"`.
To use Chrome that is already installed instead of downloading one: `CHROME_PATH=/path/to/chrome npm test`.

After a run, `npm run report` opens a report in the browser with a screenshot and a step-by-step trace for every test that failed.

## How they work

- `server.mjs` serves the site like Cloudflare Pages does (the addresses in `_redirects`, such as `/story` and `/how-to-read`, all open `index.html`). Playwright starts it by itself.
- `fixtures.mjs` sets every test up the same way: a fixed date (Monday 2 March 2026) so plans always come out the same, the online database blocked (tests use the app as a guest), and a test fails if the page shows any JavaScript error.
- The tests check the built `index.html`, so run `python3 source/build.py` before testing a change to `source/`.

## When you add a feature

Add a test to the matching `*.spec.mjs` file with the next free ID at the start of its name, and add the same line to TEST-CASES.md.
