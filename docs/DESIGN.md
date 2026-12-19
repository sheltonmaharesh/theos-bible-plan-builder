# Theo’s Bible plan builder: design document

| | |
|---|---|
| Owner | Shelton Maharesh Sundersingh |
| Status | Version 1, live as a website with accounts |
| Last updated | 17 December 2026 |
| Related | [Every feature](FEATURES.md) · [Architecture](ARCHITECTURE.md) · [Setup and operations](OPERATIONS.md) · [Database setup](../supabase/schema.sql) · [Test cases](../tests/TEST-CASES.md) |

## 1. Purpose

Most Bible reading plans are fixed: one order, one length, chapters cut at random points. This planner lets each person build the plan that fits their life, and then helps them keep it.

A person chooses three things:

1. **Timeline**: a start date, and either how long they want to take (30 days to 3 years, any number of days, or a finish date) or how many minutes they can read on weekdays and weekends.
2. **Books**: the whole Bible, a testament, the Gospels, or any hand-picked set of books.
3. **Order**: Bible order, chronological, a daily mix, or M’Cheyne-style.

The planner then splits the reading into daily portions that end at natural places (a chapter end, a section, a paragraph), gives a daily checklist, and shows progress against the timeline.

**Who it is for:** individuals and church members who want a personal plan. Each person’s plans are private.

## 2. Features

| Area | What a person can do |
|---|---|
| Build | Choose start date, length or minutes per day, reading days of the week, lighter or heavier weekends, reading pace, books, order, Bible version for links, plan name. See the first week and the daily load before creating. |
| Orders | Bible order; chronological (approximate, Psalms beside David’s life, prophets beside their kings, Gospels as a harmony); daily mix (Old Testament + New Testament + a Psalm + a few verses of Proverbs); M’Cheyne-style (four streams: Old Testament once, New Testament and Psalms twice). Bible order and chronological can add a daily Psalm and/or daily Proverbs. Proverbs can be **a few verses a day** (read once over the whole plan) or **a chapter a day** (matches the date, read once a month). Every stream finishes on the plan’s last day. |
| Track | Tick and untick each reading; links open the passage on BibleGateway in the chosen version; list and calendar views; filters (all, from today, not yet read). |
| Skip and catch up | Skip a day: either push the whole plan back a day, or keep the finish date and spread the rest out. When behind: “Restart from today” or “Spread over the days left”. |
| Progress | Percent read (by words), day N of M, days behind or ahead, finish date, reading streak, time left, two views with a Journey | Books switch (remembered on the device): **Journey**, a winding road from start to finish with the 25/50/75% milestones and their planned dates, your marker, a dashed "Target" marker for where you should be today, and two bars (you’ve read / target for today) with an Ahead, On track or Behind tag; **Books**, a Bible map (every book of the Bible as a tile that fills as you read it; finished books turn gold, the book you are reading now is outlined, books outside the plan are faint) and a timeline bar. |
| Plans | Many plans per person; My plans page with progress cards; edit (keeps finished readings, re-plans the rest); delete. |
| Account | Sign up with first name, last name, email and password; sign in; reset password; an eye button beside every password box shows or hides it; greeting by name; change name; sign out; download all my data; delete account. |
| Appearance | Under Account: **Automatic** (follows the phone or computer’s light or dark setting), **Light** or **Dark**, and 32 colour themes. **Calm blue** (a calm, light-to-mid blue) is the default for anyone who has not picked a theme. **Match my plan** takes the colours of the plan you are reading, from its picture; with no plan it uses Burgundy & gold. **Plan pictures** (13 themes, one per plan picture: Sunrise path, Timeline, Woven streams, Candlelight, Galilee, Journeys, Night harp, Rainbow ark, Bethlehem star, Garden to city, Open road, Deep roots, Blueprint) can also be picked directly. The earlier themes stay: **Classic** (Calm blue; Burgundy & gold; Midnight navy; Royal purple; Parchment; Charcoal), **Seasonal** (Snow; Christmas), **Pink & pastel** (Rose, Blush, Lavender, Mint, Peach), **Nature** (Forest green, Ocean teal, Meadow, Autumn) and **Kids** (Rainbow, Sky & sunshine). The working pages stay calm: the top bar, the builder band and the plan dashboard show only the theme colour with a soft gradient, with no patterns, corner pictures or snow. Patterns, the corner picture and gentle snow appear only on the first page (softened by a veil of the theme colour) and on the story page’s support box. Each theme has a light and a dark version, all checked for readable contrast (at least 4.5:1 for text; python3 source/tools/themes/pal.py). The choice is saved on the device and, when signed in, in the account. It is applied before the page draws (for Match my plan, the last plan’s colours are remembered), so there is no flash of the wrong colours. |
| Accent colours | On top of any theme, a few accent colours are used only for highlighting (defined in the `refresh` style block at the end of template.html, each with a light and dark version): green for done and reached (ticks, month bars, reached milestones), amber for "next" and Old Testament, sky for Psalms, violet for Proverbs and Theora, plus rose and teal for footer icons. The current month row is tinted green; a reached milestone is filled green with "Reached"; the next milestone has a dashed amber outline with a bar showing how close it is. Readings show at most two section titles. |
| Site icon | The whole Theora angel (same artwork as on the page): on a transparent background in browser tabs, on a soft light-blue tile for phone icons: `favicon.ico` (16/32/48), `icons/` (32px tab icon, 180px Apple touch icon, 192/512px and a maskable 512px for Android) and `site.webmanifest` so the site can be added to a home screen. Made from `theora.png`. |
| Order pictures | Each reading order in step 3 has a small drawing (in `ORDER_PIC`, app.js): a shelf of books for Bible order, a timeline for chronological, four coloured streams for the daily mix, and four streams with New Testament and Psalms split in two for M’Cheyne. |
| Progress bars | Bars fill in from empty when a page opens (not again after each tick; never with reduced motion). The plan timeline bar is thicker with a round marker where you are; month bars are split into one block per reading day; the big percentage counts up once when a plan opens. |
| Month rows | In Readings, each month row has fixed columns (month, “x of y days read”, bar, percent), so the bars line up whatever the month’s name; on phones, month and percent on one line, count and bar on the next. |
| Progress picture | On the plan page (Progress in the menu goes there), something is built as you read, by the share of words read: **Nehemiah’s wall** (82 stones; milestones the Sheep Gate, the Tower of the Hundred, the Tower of Hananel, Nehemiah 3:1, and the wall is finished, Nehemiah 6:15), **Noah’s ark** (61 planks; a door in its side and three decks and a roof, Genesis 6:16; two by two, 7:9; the rainbow, 9:13), **The tree by the water** (80 steps of growth; planted by the rivers of water, Psalm 1:3; birds rest in its branches, Matthew 13:32; its leaf shall not wither and fruit in its season, Psalm 1:3) and **The house on the rock** (74 bricks; a door to come in, John 10:9; light in the windows, Matthew 5:14; unless the Lord builds the house, Psalm 127:1; it did not fall, Matthew 7:25). Milestones sit at 25, 50, 75 and 100%. "Match my plan" (the default) picks the ark for kids’ plans, the house for Gospels, New Testament and Luke & Acts, the tree for Psalms & Proverbs, the big story and Proverbs, and the wall for the rest; each plan can choose its own (saved with the plan). Unbuilt pieces show as a faint outline, and the piece being worked on shows faintly, a little more with every reading, so every tick counts. When you have read more since you last saw the picture, Theora flies over carrying a stone (plank, leaf or brick), sets it down where the new piece goes, and flies back to her corner; if the picture is not on screen yet, she waits until you scroll to it, and she follows the card if the page is still moving. She stays put when she is hidden or the device asks for reduced motion. New pieces slide in (the last 24 at most), milestones pop in, and reaching one shows a short message; nothing ever falls down after a missed day. No motion when the device asks for reduced motion. Drawn in source/builds.js. |
| Group temple | Each group page shows **The temple of living stones** (1 Peter 2:5), 105 stones, built from the group’s overall progress (the average share of each member’s own plan). Milestones: they sang as the foundation was laid (Ezra 3:11), Jachin and Boaz (1 Kings 7:21), overlaid with gold (1 Kings 6:22), the glory of the Lord filled the house (1 Kings 8:11). It shows the group’s total only, never who laid which stone, keeping the group privacy promise. Your own latest ticks count at once on your device. Theora flies the new stones in, as on your own picture. Each group card in the list shows a small picture of its temple. |
| Daily manna (streak) | On Today, “Daily manna” (Exodus 16; Deuteronomy 8:3) counts the days in a row you read: each reading day gathers manna into a basket that fills up with the streak (empty basket with flakes on the ground at 0). Internally the code still calls it the lamp (lampCalc, .lamp). Only the plan’s chosen reading days count, and days not in the plan are not shown at all. Any chosen reading day without a reading starts it again, also a skipped or pushed-back day (strict: no grace day, no exemptions; owner’s choice, Dec 2026). The row of circles has one slot per reading day of the week (5 on a Mon–Fri plan). The top “reading streak” figure, Theora’s 7-day cheer and the streak shared with groups and partners all use this same count. The pile of manna grows at 1, 3, 7, 14 and 30 days. If it starts again: “His compassions fail not. They are new every morning” (Lamentations 3:22–23) and an invitation to gather again. Short messages at 7, 30, 100 and 365 days. Your best streak is shown only when it is higher than the current one. |
| Progress picture setting | Account: Progress pictures “Show, with Theora carrying the pieces” (default), “Show, without animation”, or “Hide” (hides your picture, the group temple and the small group pictures). Saved on the device and in the account. |
| Language switch | The top bar shows an EN | DE switch with the active language highlighted. |
| Kids and preteens | Five story plans in two sections of the Plan step. **For kids (ages 6–9):** *Bible stories* (95 favourite stories from Creation to the new heaven and earth) and *Jesus stories* (40). **For preteens (ages 10–13):** *The big story* (164 key readings, Genesis to Revelation), *Luke & Acts* (53) and *Proverbs for growing up* (31). Each reading is a whole story with a child-friendly title and is never split; a shorter plan puts two or three stories on a day, balanced by story count and length. Every reference is checked against the Bible data (verses exist, starts and ends on a full sentence) by `source/tools/stories/check.py`. Choosing one sets the length to one story a day and the reading speed to “Reading with a child” (110 words a minute); book choices don’t apply. The Today card adds a “Talk about it” question. |
| Print / PDF | “Print or save as PDF” on a plan: a printable copy titled Theo’s Bible Plan Builder with the plan name, type, books, version, dates, length, reading days (and progress if wanted), a “This plan belongs to” line, then every reading by month with a tick box. Options: empty boxes or my ticks; compact (one line per day, two columns, about 12 A4 pages for a one-year daily mix) or roomy (one column with titles); section or story titles; “Talk about it” writing lines for story plans. A very faint diagonal “Theo’s Bible Plan Builder” watermark is on every page. The browser’s print window saves it as a PDF. |
| Language | English or German (Deutsch). A German phone or computer opens in German (the app keeps its name, Theo’s Bible plan builder); the EN/DE button in the header and Account → Appearance switch it, and the choice is saved with the account. The app is written in English; `source/i18n.js` swaps every text on the page for its German version from `source/i18n-de.json` (built from `source/tools/i18n/`), with rules for sentences that contain numbers, dates or names. German shows German dates (Mo., 14. Dez.), numbers, book names (1. Mose, Matthäus) and references with a comma (Johannes 3,16). Plan names, people’s names and Bible text are never changed. Section titles come from an English Bible, so German shows only the children’s story titles (translated). Theora’s 50 verses and the speed-test passages use the Lutherbibel 1912 (public domain) in German. The privacy notice has a German version. |
| Bible versions | English readings open on BibleGateway, NKJV by default (also NIV, ESV, KJV, NLT, NASB, CSB, AMP, MSG). German readings open on bibleserver.com, Lutherbibel 2017 by default (also Elberfelder, Schlachter 2000, Hoffnung für alle, Neue Genfer Übersetzung); the link opens the chapter at the first verse. |
| Page addresses | Each page has its own address, so refreshing, the back button and shared links keep you on the same page: `/` (your plan), `/new`, `/plans`, `/together`, `/account`, `/story` (Why I built this), `/about` (About the app) and `/contact`. The app name in the header opens `/story`. Cloudflare serves the same `index.html` for every address (see `_redirects`). |
| Plan gallery | "Choose a plan" starts with one wide "Build your own" card, then the ready-made plans in sideways-scrolling rows (swimlanes), one per group, with arrow buttons when a row is wider than the screen. It replaces the old Quick start box and the kids/preteen options in step 3. Read through the Bible: Bible in a year, Chronological year, Daily mix in a year, M’Cheyne in a year, Gospels in 30 days, New Testament in 90 days, Psalms & Proverbs in 30 days, Build your own. For kids (6–9): Bible stories, Jesus stories. For preteens (10–13): The big story, Luke & Acts, Proverbs for growing up. Picking a card resets the plan settings it covers (books, order, length, daily Psalm/Proverbs) and keeps your start date, reading days, pace and version. The highlighted card follows the current settings; when nothing matches, Build your own is highlighted. Below the gallery, "Make it yours" holds step 1 Timeline, step 2 Books and step 3 Order (reading order only). The pictures are original flat SVG scenes made by source/tools/art/art.py into source/art.js; My plans shows the matching picture on each card. |
| First page | A hero with Theora and a landscape edge, then "Reading plans for every season" with the same gallery and a three-step "how it works". Picking a card before signing in remembers it (brp.pick); after signing in, creating an account or trying without one, the builder opens with that plan set up. |
| Reading time | Estimated from word counts at a chosen reading speed: with a child (110 words a minute), careful (130), unhurried (150, the default), average (200) or quick (250). Times are rounded up. A **reading speed test** (in the builder and on the plan page) times you reading one short passage from the Berean Standard Bible (2 Kings 4:1–7, Nehemiah 1:4–11 or the well-known Psalm 128), with a timer you can hide, and sets your own speed, which new plans then use. The speed can be changed on the plan page at any time; it only changes the time estimates (to change how much is read each day, use Edit plan). |
| Theora | The floating angel is called Theora (picture in `theora.webp`, with `theora.png` for older browsers). She floats gently; when sad after a missed day she shows a sad face (theora-sad.webp) with a tear and a small rain cloud; when cheering she jumps with sparkles. Her name shows at the top of her speech bubble. |
| About the app | A page explaining how the planner works, what makes it different and good-to-know notes, linked from the sign-in screen, the footer and Account. |
| About | “Why I built this” (`/story`, the **About us** button in the header). Everyone sees a short **About me** from the author (Shelly), dedicated to his wife, son and whole family and to all brothers and sisters in Christ, with no family names or photo, then the meaning of the name Theora and buttons to share, support and write. **Signed-in readers** instead see the full story with names and the family photo: it is not in the website’s files at all, but in the database table `members_content` (readable only when signed in, see supabase/members-content.sql) and is loaded after sign-in. The content itself is added once in the Supabase SQL editor and is not kept in this public repository. |
| Without an account | Everything works in the browser only, with backup download and restore. Plans can be moved into an account later. |
| Angel | A small floating angel (an original drawing) in the corner with 50 encouraging verses: love for Scripture (18), strength to keep going (15), grace after a missed day (12) and joy (5). It greets once a day with a verse for today (or gentle encouragement when someone is behind), **cheers** with arms raised when today’s reading is finished (and at 7-day streaks), and looks **sad but encouraging** after a skip, with a grace verse. Tap it for another verse. “Hide the angel” shrinks it to a small gold halo button in the same corner; one tap brings it back (there is also a switch under Account). Verses are quoted from the Berean Standard Bible (public domain). |
| Together | Three tabs: **Groups**, **Accountability**, **My sharing**. Each group has its own page with the invite code always shown (copy code, copy link, share), key figures, a 4-week chart of readings done against readings due, a this-week chart of how many members finished each day, and the member list. **Groups:** create a group, share its invite link or 8-letter code through any app (WhatsApp, Signal, email); anyone with it can join after a confirmation. Members see who is in the group and the group’s overall progress (average % of each person’s own plan, % on schedule, readings this week, how many read today). Leaders can remove members and delete the group; members can leave. **Accountability partners:** share a one-time partner link (valid 14 days); once accepted, both partners see each other’s daily (today), weekly and overall progress, readings behind, last tick, streak and a 4-week calendar of done / part / missed days. Either can end it. Each person picks the name others see and which plan they share (or none). |
| Contact & feedback | A form (name and email optional; topic; message; up to 3 screenshots or files, images or PDF up to 5 MB, chosen or pasted straight into the message) on its own page, linked from the footer of every page and from Account, also for people who are not signed in. Messages go to the `feedback` table; the owner’s email address is never shown. An optional dedicated contact address can be shown. |
| Giving | A “Support this planner” pop-up: an online giving link and/or bank transfer details with an EPC QR code (“GiroCode”) that banking apps scan, with €5/€10/€20/€50/Other. It appears once after someone creates their first plan, then after 7 ticked readings, then at most once every 30 days, always with **Continue for free** and **Don’t ask again**; it is always reachable as “Give” in the footer and Account. Until giving details are filled in, it says that ways to give are being set up. |
| Backups | Download a backup file of one plan, download all data, copy a backup as text, restore from a file or pasted text. Spreadsheet (CSV) export of a plan. |

## 3. How a plan is built

This is the core of the planner. The code is in [`source/engine.js`](../source/engine.js).

### 3.1 Bible data

The planner never ships the Bible text. It ships a small index (`bible-data.json`, about 250 KB) made from the **Berean Standard Bible**, which is in the public domain. For each of the 31,102 verses it knows:

- the **number of words**, used for reading time and for making days equal in length
- whether a **section heading** starts there (about 3,000 headings, such as “The Beatitudes”)
- whether a **paragraph or stanza** starts there
- whether the verse **ends mid-sentence**

The index is rebuilt with [`source/tools/build_bible_data.py`](../source/tools/build_bible_data.py).

### 3.2 Reading days

From the timeline settings the planner lists the reading days and gives each a weight:

- **Finish within N days:** every chosen weekday in the span. Weekdays weigh 1. Saturdays and Sundays weigh ½, 1, 1½ or 2, as chosen.
- **Minutes a day:** days are added until the minutes, times the reading pace (150, 200 or 250 words per minute), cover all the reading. Each day weighs its minutes.

A day’s **target** is its weight’s share of the total words.

### 3.3 Reading streams

The chosen order gives one or more streams. Each stream is split on its own and the streams are read side by side each day.

| Order | Streams |
|---|---|
| Bible order | One stream, Genesis to Revelation. Optional extra Psalm and Proverbs streams. |
| Chronological | One stream from a chapter-level chronological list. Optional extra Psalm and Proverbs streams. |
| Daily mix | Old Testament, New Testament, Psalms, Proverbs. |
| M’Cheyne-style | Genesis–2 Chronicles; Matthew–Revelation; Ezra–Malachi; Acts–Revelation then Matthew–John then Psalms. |

A book that has its own daily stream is removed from the main stream, so it is never read twice.

All streams share the same reading days, so **every stream finishes on the plan’s last day**: a 1-year daily mix ends with Malachi, Revelation 22, Psalm 150 and the last verses of Proverbs on the same day.

**Proverbs has two modes:**

- **A few verses a day** (default): Proverbs is one more stream, split over the whole plan like the others.
- **A chapter a day:** the chapter follows the date (Proverbs 14 on the 14th). On the last day of a shorter month the remaining chapters are added (28 February: Proverbs 28–31), so all 31 come every month. In a 1-year plan Proverbs is read about 12 times. With “minutes a day”, the length of the plan allows for one Proverbs chapter a day. After a skip or restart, open Proverbs readings are matched to their new dates again.

### 3.4 Pieces and stopping places

Each stream is cut into **pieces**. A chapter stays whole unless it is longer than about 70% of the smallest day’s target. Then it is cut, in this order of preference: at section headings, then at paragraph or stanza starts, then at verse ends. **A cut is never allowed after a verse that ends mid-sentence.**

Every possible stopping place gets a **quality score**:

| Stopping place | Score |
|---|---|
| End of a book | 1.0 |
| End of a big story section (e.g. Genesis 11 → 12, Exodus 18 → 19) | 0.85 |
| End of a known passage that runs past a chapter end (see below) | 0.85 |
| End of a psalm | 0.8 |
| End of a chapter | 0.6 |
| Section heading inside a chapter | 0.38 (main) / 0.3 (sub) |
| Paragraph or stanza | 0.14 (0.24 in Proverbs 10–29, where each verse is a saying) |
| Other sentence end | 0 (0.12 in Proverbs 10–29) |
| Chapter end that cuts a passage in two | 0.2 |
| Mid-sentence | not allowed |

**Chapter divisions that cut a passage in two** are corrected. The real stopping place is: Genesis 2:3 (creation), Isaiah 52:12 (so the Servant song 52:13–53:12 stays together), Mark 9:1, 1 Corinthians 11:1, 2 Corinthians 7:1, Ephesians 5:2, Philippians 4:1 and Colossians 4:1. Chapters whose last verse ends mid-sentence (Deuteronomy 31:30, Acts 21:40) are found automatically and stay joined to what follows.

**Psalm 119** is never cut below its 22 eight-verse stanzas. In normal-length plans it is always split across at least two days, at verse 88/89.

### 3.5 Choosing where each day ends

The planner chooses all the day boundaries at once with **dynamic programming**: it finds the set of cuts with the lowest total cost, where each day costs

```
(words that day − day's target)² / target²   +   λ × (1 − quality score of its last stopping place)
```

So a day may be a little longer or shorter if that lets it end at a better place. λ is 0.35 for normal streams. For small daily streams (a Psalm or a few Proverbs a day, under 400 words) it rises to 0.9, so a complete psalm or saying matters more than equal length. If a selection is too short to fill every day (e.g. Jude over 30 days), the pieces are spread out and some days stay empty.

**Measured results** (how each day’s reading ends):

| Plan | Chapter end | Section or paragraph | Sentence end | Mid-sentence |
|---|---|---|---|---|
| Whole Bible, 1 year | 357 | 8 | 0 | 0 |
| Chronological, 1 year | 362 | 3 | 0 | 0 |
| New Testament, 1 year | 200 | 165 | 0 | 0 |
| Gospels, 1 year | 85 | 280 | 0 | 0 |
| Daily mix, 1 year (4 readings a day) | 719 | 637 | 104 | 0 |
| M’Cheyne-style, 1 year (4 a day) | 1,030 | 430 | 0 | 0 |

In a whole-Bible year, days vary by about ±13% in length. Building a plan takes 20–400 milliseconds in the browser.

### 3.6 Labels and section titles

Each reading is labelled the usual way, e.g. “Genesis 1–3”, “Matthew 5:1–26”, “Psalms 119:89–129”, “Ruth 4; 1 Samuel 1–2”. Up to three section titles are shown under it, e.g. “The Creation · The Seventh Day · Man and Woman in the Garden”. Links go to BibleGateway with the chosen version.

## 4. Tracking

- **Tick:** stores the date each reading was ticked.
- **Skip, push back:** the skipped day is recorded and every unread reading from that day on moves to the next reading day. The finish date moves.
- **Skip, keep finish date:** the skipped day is recorded and all unread readings are re-planned over the days left (see re-planning).
- **Restart from today:** overdue unread readings move so the next one is today.
- **Spread over the days left:** re-planning from today to the planned finish date.
- **Edit:** the verses already read are collected; the new settings build a plan from everything not yet read (`subtractRead` then `generate`), starting from “Continue from”. Finished readings stay ticked on their original dates. Books removed from the plan lose their ticks. A change of name or Bible version only does not re-plan.

**Re-planning** (`rebalance`) keeps finished readings, collects every unread passage per stream, and splits them again with the same method over the new reading days.

## 5. Data model

A plan is one JSON object:

| Field | Meaning |
|---|---|
| `id` | Random id, e.g. `pmj6x1k2a9f` |
| `name` | Plan name |
| `s` | Settings: `start` (day number), `pace` (`span` or `minutes`), `span`, `dow` (7 reading-day flags, Sunday first), `weLoad`, `minWk`, `minWe`, `wpm`, `books` (0–65), `style`, `mixPs`, `mixPr`, `dPs`, `dPr`, `prMode` (`verses` or `chapter`), `ver` |
| `tracks` | Stream names, e.g. `["Old Testament","New Testament","Psalms","Proverbs"]` |
| `portions` | One per reading day: `d` (day number), `r` (readings), `x` (per reading: 0 = not read, else the day number it was ticked) |
| reading | `[stream, words, book, chapter1, verse1, chapter2, verse2, …]`: one or more passages |
| `skipped` | Day numbers that were skipped |
| `pc` | Planned curve: pairs of day number and total words by then |
| `end`, `total`, `created`, `u` | Planned finish, total words, creation day, last change time (ms) |

Day numbers count days since 1 January 1970, so dates never shift with time zones or summer time.

In the database each plan is one row of `public.plans` (`user_id`, `id`, `data`, `updated_at`). See [schema.sql](../supabase/schema.sql).

## 6. Accounts and saving

- **Sign-in** uses Supabase Auth: email and password, email confirmation, password reset. First name, last name and the date the privacy notice was accepted are kept in the account’s user data.
- **Saving:** every change goes first to the browser (instant, works offline), then about 0.6 seconds later the changed plans are written to the database in one request. If that fails (e.g. offline), the changes are kept in a queue and retried every 20 seconds and whenever the device comes back online. The page shows “Saving…”, “Saved to your account” or an offline message.
- **Loading:** on sign-in, all the person’s plans are read from the database. If the browser has a newer copy of a plan (changed while offline), the newer copy wins and is uploaded. A plan that was saved before but is no longer in the database was deleted on another device, and is removed here too.
- **Without an account:** plans stay in the browser (`localStorage`). After signing in, the person is offered to move them into the account.
- **Privacy rule in the database:** Row Level Security lets each person read and write only rows with their own user id. The website only holds the public “publishable” key; it cannot bypass these rules.

## 7. Backups and export

| Who | What | Where it goes |
|---|---|---|
| Person, one plan | **Download backup** (Readings section) | A `.json` file in the device’s Downloads folder |
| Person, everything | **Download all my data** (Account) | One `.json` file with name, email and every plan; also meets the GDPR right to a copy of one’s data |
| Person, quick copy | **Copy backup** | The clipboard, to paste into a note or email |
| Person, spreadsheet | **Download CSV** | A `.csv` file that opens in Excel or Google Sheets |
| Restore | **Restore from a backup** | Choose a backup file (one plan or all data) or paste the text; restored plans go into the account if signed in |
| Owner, whole database | See [Operations](OPERATIONS.md#backups) | Supabase’s free plan has no automatic backups, so the owner exports the table regularly |

## 8. Privacy and security

- A reading plan can reveal religious belief, which the GDPR treats as special-category data. So the planner asks for **explicit consent** at sign-up, links a [privacy notice](../privacy.html), stores data in the **EU** (Supabase, Frankfurt), and lets people **delete their account** and **download their data** themselves.
- **No tracking and no ads.** Fonts and the Supabase library are served from the site itself, so no request goes to Google or another CDN.
- Passwords are handled only by Supabase (stored hashed). The page never sees them after sign-in.
- Everything from the database or backups is treated as text, never as page code. Backup files are checked before use.
- The `delete_my_account` database function runs with raised rights but only deletes the caller’s own user (`auth.uid()`).

## 9. Groups and accountability partners

- **Own plans, fair comparison:** everyone keeps their own plan. What is compared is the share of one’s **own** plan read (by words) and the share of readings due so far that are done (“on schedule”), so a 1-year and a 3-year plan can sit in the same group.
- **What is shared:** each person publishes a small summary to `public.progress` whenever their shared plan changes: chosen name, plan name, total and read words, readings due and done so far, last tick, streak, and for each day from about 120 days back to 7 days ahead the number of readings due and done. Never the readings themselves, other plans, notes or email. Viewers compute “today” and “this week” from these day counts, so the numbers stay right even if the person hasn’t opened the app for a few days.
- **Who can see it:** Row Level Security lets a person read a summary only if it is their own, they share a group, or they are partners (`can_see_progress`). Groups and members are visible only to members. Joining and accepting go through database functions (`join_group`, `accept_partner_invite`) that check the code; nobody can add themselves to a group or partnership any other way. Partner links work once and expire after 14 days.
- **Links:** `?join=CODE` and `?partner=CODE`. If the person isn’t signed in, the code is remembered while they sign in or create an account, then they are asked to confirm.
- **Tested:** in a real Postgres engine with four people (member, partner, outsider): outsiders see nothing; nobody can change another person’s summary or join without a code; non-leaders can’t remove others or delete the group; leaving or ending a partnership stops sharing immediately; anonymous visitors are refused. Also a three-browser test of the full flow (create group → join by link after sign-up → partner link → views).

## 10. Contact and giving

- **Attachments:** files go to a private Supabase Storage bucket `feedback` (images and PDF, 5 MB each, at most 3 per message). Anyone can upload; nobody can list or read files through the website. The message row stores the file paths in `attachments`.
- **Feedback storage:** `public.feedback` accepts new rows from anyone (including people not signed in) and allows **no reading** through the website, so messages can’t be seen by other visitors. Text lengths are limited in the database. A hidden “honeypot” field and a 30-second pause between messages keep simple spam robots out.
- **Giving settings:** all giving and contact details live in one settings block (`SITE`) at the top of `source/app.js`: `contactEmail`, `give.link`, `give.linkLabel`, `give.holder`, `give.iban`, `give.bic`, `give.reference`, `give.askAfterReadings`, `give.askEveryDays`. With `link` and `iban` empty, nothing about giving is shown.
- **EPC QR code:** built in the page (qrcode-generator, MIT) from the bank details and the chosen amount, following the European Payments Council format. No payment data passes through the planner.

## 11. Data sources and licences

- Berean Standard Bible: public domain (word counts, headings, paragraphs).
- Literata and Inter fonts: SIL Open Font License.
- supabase-js 2.120.0: MIT License.
- qrcode-generator 1.5.2: MIT License.
- The angel’s 50 verses: Berean Standard Bible (public domain), quoted word for word.
- Passage links: BibleGateway (external site; versions are chosen by the reader).

## 12. Testing done

- **Automated test suite (`tests/`):** 208 Playwright test cases, each run on a computer screen and a phone screen, and 19 database checks. Covered: header and page addresses, the plan gallery, timeline, books and order, creating, ticking, skipping, catching up, editing and deleting plans, backups, CSV, themes, Theora, How to read, book info, German, the plan engine (every verse read exactly once in every order), and, with a stand-in for Supabase (`tests/fake-supabase.mjs`), accounts from sign-up to delete, password reset, saving and syncing between two devices, offline saving, groups and accountability partners between two readers, and the contact form with attachments. The database privacy rules in `supabase/schema.sql` are checked on a throw-away Postgres (`tests/database/run.sh`). Read-only checks of the live site run with `npm run test:live`. The list is in tests/TEST-CASES.md; everything except the live checks also runs on every pull request (GitHub Actions).
- **Splitting:** the measurements in section 3.5; Psalm 119 rules; corrected chapter divisions; all 31,102 verses covered exactly once in every order.
- **Flows (automated browser tests with a stand-in database):** sign-up with consent and names; guest plan moved into an account; ticks and skips written to the database; two plans; reloading after wiping the browser’s data brings everything back from the database; edit keeps 10 ticked readings with no verse both read and to do, and new readings start today; rename-only edit; delete plan; delete account; backup download, restore on a new device from a file, and restore of an all-data file.
- **Proverbs modes:** a chapter a day matches the date on every day of a 1-year plan, also after a skip; both modes finish with the plan.
- **Contact and giving:** message sent and stored with name and email pre-filled for signed-in people; contact page reachable when signed out; giving pop-up appears after 7 readings, “Don’t ask again” works, QR code changes with the amount; giving hidden when not set up.
- **Screens:** desktop (1280 px) and phone (390 px).

## 13. Known limits

- The chronological order is approximate and at chapter level, as in most chronological plans.
- M’Cheyne-style follows his pattern; it is not a copy of his original calendar.
- Reading times are estimates from Berean Standard Bible word counts; other versions differ a little.
- Supabase’s built-in email sends only a few emails per hour. Many sign-ups at once need a custom email sender (see Operations).
- The free Supabase project pauses after a week with no use.

## 14. Next steps

1. **Install on phones (PWA):** home-screen icon, full screen, offline. Free, no app store.
2. **Group plans:** a leader can also offer one plan that members copy with one tap (groups and partners already exist).
3. **Daily reminders:** by email now; by notification in the phone apps.
4. **Android and iPhone apps:** the same code packaged with Capacitor.
5. **More languages** for the interface (English and German are done).
6. **Custom email sender** (the custom domain theorabible.com is done).
