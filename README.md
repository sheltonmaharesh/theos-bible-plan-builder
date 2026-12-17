# Theo’s Bible plan builder

Build a Bible reading plan that fits your life, then tick it off day by day.

- **Choose your timeline:** a start date and 30 days to 3 years (or any number of days, or a finish date), or just the minutes you have on weekdays and weekends. Pick your reading days.
- **Choose your books:** the whole Bible, a testament, the Gospels, or any set of books.
- **Choose your order:** Bible order, chronological, a daily mix (Old Testament + New Testament + Psalm + Proverbs), or M’Cheyne-style. Add a daily Psalm or daily Proverbs (a few verses, or a chapter a day by date).
- **Readings that make sense:** days end at chapter ends and section breaks, never mid-sentence, with known bad chapter divisions corrected (Genesis 1–2:3, Isaiah 52:13–53:12 …).
- **Track it:** tick, skip, catch up, edit a plan without losing progress, progress chart and finish-date timeline.
- **The angel:** a floating angel with 50 encouraging verses; it cheers when today’s reading is done and is sad but encouraging after a skip.
- **Together:** groups joined by an invite link or code, with overall group progress; accountability partners who see each other’s daily, weekly and overall progress. Everyone keeps their own plan; progress is compared fairly as a share of each person’s plan.
- **Contact & feedback and giving:** a message form on every page (no personal email shown) and an optional, gentle giving pop-up with bank-transfer QR code.
- **Themes:** light, dark or automatic (follows your phone), in 18 colour themes: classic, seasonal (falling snow, Christmas), pink & pastel, nature and kids.
- **English and German:** switch with the EN/DE button; German readings open in the Lutherbibel 2017.
- **Quick start:** ready-made plans such as Gospels in 30 days and New Testament in 90 days.
- **Kids and preteens:** story plans with child-friendly titles (Bible stories, Jesus stories, The big story, Luke & Acts, Proverbs).
- **Print or save as PDF:** a printable plan with a tick box for every reading.
- **How to read the Bible** (`/how-to-read`): first steps for new believers, a welcoming path for people exploring from another faith or none, and illustrated study methods (SOAP, REAP, 5W, verse mapping).
- **About the app** and **Why I built this** (the **About us** button in the header): how the planner works, and the story behind it.
- **Ask Theora:** signed-in readers can ask short questions about a reading or the Bible. An open model (Llama 3.1 8B) on the site’s own Cloudflare account answers simply, from the Bible text (KJV / Luther 1912), with one practical step and an AI note; 10 questions a day per reader.
- **Accounts:** sign up with name and email; plans and every tick are saved online and work on any device. Show-password eye button, password reset. Download your data or delete your account at any time.

## Documentation

| Document | What’s in it |
|---|---|
| [Every feature](docs/FEATURES.md) | Each feature: how it works, where it is in the code, which tests cover it |
| [Design document](docs/DESIGN.md) | Features, how plans are built and split, tracking, data model, saving, backups, privacy, tests, limits, next steps |
| [Architecture](docs/ARCHITECTURE.md) | Diagrams: system overview and addresses (theorabible.com, old-address redirect, previews), inside the page, building a plan, saving a tick, sign-in and the members-only story, groups and partners, database, deployment, testing |
| [Setup and operations](docs/OPERATIONS.md) | Supabase and Cloudflare Pages setup, making changes, backups, keeping it running, privacy duties |
| [Database setup](supabase/schema.sql) | The SQL to run once in Supabase (plus [members-content.sql](supabase/members-content.sql)) |
| [Test cases](tests/TEST-CASES.md) | Every automated test in plain words; how to run them in [tests/README.md](tests/README.md) |
| [Privacy notice](privacy.html) | What is stored and why, for readers |

## What’s in this repository

```
index.html            the website (built from source/)
privacy.html          privacy notice
bible-data.json       Bible index: words, headings, paragraphs per verse (no Bible text)
bible/                KJV and Luther 1912 text (public domain), read only by the Ask Theora server function
functions/api/ask.js  Ask Theora: Cloudflare Pages Function that asks the open model
supabase.js           Supabase client library 2.120.0 (served locally, no CDN)
qrcode.js             QR code library 1.5.2 for the bank-transfer code
fonts/                Literata and Inter (served locally, no Google Fonts)
_headers              hosting settings (Cloudflare Pages)
_redirects            page addresses (/story, /about, /how-to-read, ...) all serve index.html
supabase/schema.sql   tables (plans, feedback, progress, groups, partners, heartbeat), privacy rules, functions
supabase/members-content.sql  table for the members-only story (its rows are kept privately, never committed)
supabase/ask-theora.sql  daily question limits for Ask Theora
.github/workflows/    tests.yml: all tests on every pull request; keep-alive.yml: daily call that stops the free database pausing
source/               template.html, engine.js, app.js, art.js, builds.js, bookinfo.js, i18n.js, i18n-de.json, build.py, tools/
docs/                 every feature, design, architecture, operations
tests/                browser tests (Playwright) with a stand-in database, database rule checks, live checks; see tests/README.md and tests/TEST-CASES.md
```

## Change and publish

```bash
# edit source/template.html, source/engine.js or source/app.js, then:
python3 source/build.py
cd tests && npm test && npm run test:db && cd ..       # optional: the same checks run on every pull request
git commit -am "Describe the change" && git push    # Cloudflare Pages publishes automatically
```

## Credits

Developed by Shelly.


Word counts, section headings and paragraphs: Berean Standard Bible (public domain). Fonts: Literata and Inter (SIL Open Font License). Sign-in and database: Supabase (supabase-js, MIT License). QR codes: qrcode-generator (MIT License). Passage links open BibleGateway.
