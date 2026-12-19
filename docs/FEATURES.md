# Theo’s Bible plan builder: every feature

What each part of the site does, how a reader uses it, where it lives in the code, and which automated tests cover it (IDs from [tests/TEST-CASES.md](../tests/TEST-CASES.md)). For how plans are calculated see the [design document](DESIGN.md); for how the pieces fit together see the [architecture](ARCHITECTURE.md).

Live at **https://theorabible.com**. All code paths below are in `source/` unless they say otherwise; `index.html` is built from them with `python3 source/build.py`.

## Contents

1. [Start page and getting in](#1-start-page-and-getting-in)
2. [Accounts](#2-accounts)
3. [Building a plan](#3-building-a-plan)
4. [The plan page](#4-the-plan-page)
5. [Encouragement: Theora, daily manna and progress pictures](#5-encouragement-theora-daily-manna-and-progress-pictures)
6. [My plans, backups and export](#6-my-plans-backups-and-export)
7. [Together: groups and accountability partners](#7-together-groups-and-accountability-partners)
8. [Information pages](#8-information-pages)
9. [Contact, feedback and giving](#9-contact-feedback-and-giving)
10. [Appearance and language](#10-appearance-and-language)
11. [Saving, offline and privacy](#11-saving-offline-and-privacy)
12. [Addresses, header and footer](#12-addresses-header-and-footer)
13. [What has no automated test yet](#13-what-has-no-automated-test-yet)

## 1. Start page and getting in

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Start page | Hero with Theora, “Reading plans for every season” gallery, three-step how-it-works, sign-in card. | `template.html` (`#auth`) | B-01…B-03, M-01 |
| Pick a plan before signing in | Tapping a gallery card remembers it (`brp.pick`); after sign-in, sign-up or “Try it without an account” the builder opens with that plan set up. | `app.js` `pickPlan`, `usePick` | B-02 |
| Try it without an account | Guest mode: everything works, saved only in this browser. | `app.js` `aGuest` | B-02, AC-17, K-15 |
| Signed-out guards | `/new`, `/plans`, `/together`, `/account` show the start page when nobody is in. | `app.js` `show()` | R-04, K-15 |

## 2. Accounts

Sign-in is Supabase Auth (email and password). Names, language, theme and other settings are kept in the account’s user metadata.

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Create account | First name (required), last name, email, password (8+ characters), and a privacy-notice checkbox; the time of consent is saved. With email confirmation on, the reader is told to click the link in the email first. | `app.js` `authSubmit` | AC-01…AC-04 |
| Sign in | Clear messages for a wrong password, an unconfirmed email and too many tries. | `app.js` `authSubmit` | AC-05, AC-08, LV-05 |
| Show password | An eye button beside every password box shows or hides what was typed; it resets to hidden when the form is sent or switched. | `app.js` `pwShow` | PW-01…PW-06 |
| Forgot password | Sends a reset link without saying whether the email has an account; the link opens a “choose a new password” box. | `app.js` `authSubmit`, `setNewPw` | AC-06, AC-18 |
| Greeting | “Good morning, Jo” on the main pages. | `app.js` `renderGreet` | AC-01, AC-14 |
| Change name | Account page, first and last name. | `app.js` `saveName` | AC-14 |
| Move guest plans in | After signing in on a browser with guest plans, “Move them into my account”. | `app.js` `guestOffer`, `moveGuest` | AC-13 |
| Sign out | Back to the start page, no plans left on screen. | `app.js` `signOut` | AC-07 |
| Download all my data | One JSON file: name, email and every plan (also works as a backup). | `app.js` `exportAll` | AC-15 |
| Delete account | Two taps; removes the account and every plan, group owned, partner link and progress summary (database function `delete_my_account`). | `app.js` `deleteAccount`, `supabase/schema.sql` | AC-16, DB-18 |

## 3. Building a plan

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Plan gallery | “Build your own” plus ready-made plans in sideways rows: Bible in a year, Chronological year, Daily mix, M’Cheyne, Gospels in 30 days, New Testament in 90 days, Psalms & Proverbs in 30 days; kids (Bible stories, Jesus stories); preteens (The big story, Luke & Acts, Proverbs for growing up). | `app.js` `QUICK`, `art.js` | G-01…G-09 |
| Timeline | Start date (today, next Monday, 1 January), length 30 days to 3 years, any number of days or a finish date; or minutes per weekday and weekend day. Reading days of the week, lighter or heavier weekends. | `app.js` builder, `engine.js` | T-01…T-10, E-xx |
| Books | Whole Bible, a testament, Gospels and other presets, or any books; book info pop-ups (author, summary) on hover or tap. | `app.js`, `bookinfo.js` | T-xx, BI-01…BI-12, E-15 |
| Order | Bible order, chronological, daily mix, M’Cheyne-style; daily Psalm and/or Proverbs (a few verses, or a chapter a day by date). | `engine.js` | T-xx, E-01…E-09 |
| Readings that make sense | Days end at chapter ends, sections and paragraphs, never mid-sentence; known bad chapter breaks fixed (Genesis 1–2:3, Isaiah 52:13–53:12). | `engine.js`, `bible-data.json` | E-12, E-14 |
| Story plans for children | Whole stories with child-friendly titles, never split; “Talk about it” question. | `engine.js`, `tools/stories/` | C-03, E-13 |
| Reading speed and test | Reading time from word counts at 110–250 words a minute; a timed speed test sets your own speed. | `app.js` `openSpeed` | G-07 (speed setting only) |
| Live preview | First week, daily load, finish date and total hours update as settings change. | `app.js` `preview` | C-01…C-04 |
| Bible version for links | English opens BibleGateway (NKJV default and others); German opens bibleserver.com (Lutherbibel 2017 default and others). | `app.js` `link` | K-04, L-xx |

## 4. The plan page

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Today | Today’s readings with tick boxes, minutes, section titles, links. | `app.js` `renderToday` | K-01…K-04 |
| Readings list and calendar | List by month or calendar; filter all, from today, not yet read; tick a whole day in the calendar. | `app.js` `renderList`, `renderCal` | K-06, K-07, K-14 |
| Progress | Percent read (by words), day N of M, ahead or behind, finish date, streak, time left, chart and timeline bar. | `app.js` `stats`, `drawChart` | K-01…K-03 |
| Skip a day | Push the plan back a day; undo is possible. | `app.js` `skipDay`, `unskip` | K-05 |
| Catch up | When behind: “Restart from today” or “Spread over the days left” (keeps the finish date). | `app.js` `restartToday`, `spreadOut` | X-01, X-02 |
| Edit plan | Change settings; finished readings are kept, the rest re-planned. | `app.js` `startEdit`, `applyEdit` | K-08, K-09 |
| Several plans | Switch between plans; rename by tapping the title. | `app.js` `switchPlan`, `tName` | K-10 |
| Delete plan | Two taps. | `app.js` `delBtn` | K-11, AC-11 |
| Print or save as PDF | Printable plan with a tick box per reading, compact or roomy, titles, “Talk about it” lines, faint watermark. | `app.js` `openPrint`, `doPrint` | K-13 |

## 5. Encouragement: Theora, daily manna and progress pictures

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Theora the angel | Floats in the corner with 50 verses; greets once a day, cheers when today is done, is sad but encouraging after a skip. Tap for another verse; “Hide Theora” leaves a small halo to bring her back; also a switch on Account. | `app.js` `angelSay`, `angelDaily` | X-07 |
| Daily manna | Streak of reading days in a row (only the plan’s chosen days count; a skipped or missed day starts it again), basket of manna that fills up, best streak. | `app.js` `lampHtml` | ST-01 to ST-07 |
| Progress pictures | Nehemiah’s wall, Noah’s ark, the tree by the water, the house on the rock; Theora carries each new piece in. Setting: animated, still or hidden. | `builds.js`, `app.js` `renderBuild`, `setProg` | X-08 |
| Group temple | The group page builds a temple of living stones from the group’s overall progress. | `builds.js`, `app.js` `renderGroupBuild` | none yet |

## 6. My plans, backups and export

| Feature | How it works | Code | Tests |
|---|---|---|---|
| My plans | Cards with picture, dates, percent and status (on track, behind, finished). | `app.js` `renderPlans` | K-12 |
| Download backup / Copy backup | One plan as a JSON file, or as text to paste anywhere. | `app.js` `dlBackup`, `backupBtn` | X-03 |
| Restore from a backup | From a file or pasted text (one plan or an all-data file); goes into the account if signed in. | `app.js` `restoreFrom` | X-03, X-04 |
| Download CSV / Copy plan as text | For Excel, Google Sheets or a note. | `app.js` `csvBtn`, `copyBtn` | X-05 |

## 7. Together: groups and accountability partners

Needs an account. Each reader publishes a numbers-only summary of one plan to `progress`; nobody ever sees another person’s readings, other plans or email.

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Create a group | Name it; get an invite link and an 8-letter code (no look-alike letters); the maker is the leader. | `app.js` `newGroup`, `create_group()` | TG-03, DB-08 |
| Join a group | Open `?join=CODE` (signed out: sign in first, the code is kept) or type the code; confirm “Join ‘name’?”. | `app.js` `joinByCode`, `peek_group()`, `join_group()` | TG-02, TG-04, TG-05, DB-09 |
| Group page | Invite code (copy, link, share), group progress, on schedule, read today, this week, 4-week chart, this-week chart, members. | `app.js` `renderGroupPage` | TG-04, TG-06 |
| Leave, remove, delete | Members leave; the leader removes members; the owner deletes the group (each two taps). | `app.js` click handler | TG-07, TG-08, DB-11, DB-12 |
| Accountability partner | One-time link valid 14 days; once accepted, both see today, this week, overall, readings behind, last tick, streak and a 4-week calendar. Waiting links can be cancelled; either partner can end it. | `app.js` `addPartner`, `acceptPartner`, `partnerCard` | TG-09…TG-12, DB-13, DB-14 |
| My sharing | Choose the name others see and which plan is shared, or share nothing. | `app.js` `renderTogether` | TG-13, TG-14 |

## 8. Information pages

| Feature | How it works | Code | Tests |
|---|---|---|---|
| About us (`/story`) | Visitors see a short “About me” (no family names or photo) and the meaning of Theora; signed-in readers see the full story and family photo from the database table `members_content`. | `app.js` `renderStory`, `supabase/members-content.sql` | S-01…S-12, P-01…P-07, DB-16, LV-07 |
| About the app (`/about`) | How the planner works and what makes it different. | `template.html` `#appView` | P-04, S-06 |
| How to read the Bible (`/how-to-read`) | First steps for new believers, a path for people exploring, illustrated study methods (SOAP, REAP, 5W, verse mapping) with passage links. | `template.html` `#readView`, `app.js` `initRead` | HR-01…HR-09 |
| Privacy notice | `privacy.html`, English and German. | `privacy.html` | R-05 |

## 9. Contact, feedback and giving

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Contact & feedback (`/contact`) | Name and email optional (filled in when signed in), topic, message, up to 3 images or PDFs of 5 MB (chosen or pasted). A hidden spam trap and a 30-second pause between messages. Messages go to the `feedback` table, files to the private `feedback` bucket; nobody can read them back through the site. No owner email is shown. | `app.js` `sendFeedback`, `addFiles` | CF-01…CF-10, P-05, DB-05…DB-07 |
| Giving pop-up | “Support this planner” after the first plan, then after 7 ticked readings and at most every 30 days, with “Continue for free” and “Don’t ask again”; always in the footer as Give. Bank transfer with EPC QR code or an online link once set in `SITE.give`; until then it says ways to give are being set up. | `app.js` `openGive`, `maybeAskGive`, `drawQR` | GV-01, GV-02 |

## 10. Appearance and language

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Light, dark or automatic | Account → Appearance; automatic follows the device. | `app.js` `setTheme`, `applyTheme` | X-06 |
| Colour themes | 31 themes including “Match my plan” (default) and seasonal ones; saved on the device and in the account. | `app.js` `PALS` | X-06 |
| English and German | EN/DE switch in the header and on Account; German devices open in German; saved with the account. German Bible quotes use Luther 1912. | `i18n.js`, `i18n-de.json` | L-01…L-09, S-07, S-12 |

## 11. Saving, offline and privacy

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Instant local save | Every tick is saved in the browser first. | `app.js` `persist` | K-01 |
| Sync to the account | Changes are written to `plans` about 0.6 s later; on sign-in the newer copy of each plan wins and plans deleted elsewhere disappear. | `app.js` `pushDirty`, `loadCloud` | AC-09…AC-11 |
| Offline | “Kept on this device”; retried every 20 s, when back online and on the next visit. | `app.js` `pushDirty` | AC-12 |
| Privacy rules | Row Level Security: own plans only; progress only for self, group members and partners; groups and partnerships only through invite functions; messages write-only; visitors get nothing. | `supabase/schema.sql` | DB-01…DB-18, LV-06 |
| No tracking | Fonts and libraries served from the site; no ads, no analytics. | `fonts/`, `supabase.js`, `qrcode.js` | none (by inspection) |
| No private data in public files | The repository and site are public; family names and photo are only in the database. | test S-08 | S-08 |

## 12. Addresses, header and footer

| Feature | How it works | Code | Tests |
|---|---|---|---|
| Page addresses | `/`, `/new`, `/plans`, `/together`, `/account`, `/story`, `/about`, `/how-to-read`, `/contact`; refresh, back and forward work. | `app.js` `ROUTES`, `_redirects` | R-01…R-04, LV-01 |
| Old address | `theos-bible-plan.pages.dev` forwards (301) to theorabible.com with path and query. | Cloudflare Bulk Redirect, fallback script in `template.html` | LV-03 |
| Header | Name (opens Why I built this), About us, How to read the Bible, EN/DE. | `template.html` | H-01…H-06 |
| Bottom menu | Today, Readings, Progress, My plans, Together, Account. | `template.html` `#tabs` | F-01, K-xx |
| Footer | How to read the Bible, About the app, Why I built this, Contact & feedback, Give, Privacy notice; kept clear of Theora. | `template.html` `#siteFoot` | F-01, GV-02 |
| Security headers | No framing, no type sniffing, strict referrer, no camera/microphone/location. | `_headers` | LV-02 |

## 13. What has no automated test yet

- Daily manna (streak) and its rest days, and the group temple picture.
- Theora’s daily greeting and cheering (only hiding and showing is tested).
- The reading speed test itself (the builder speed setting is tested).
- Print options (compact or roomy, titles, ticks) beyond opening the print view.
- The giving QR code with real bank details (none are set yet).
- Real emails from Supabase (confirmation and reset) and the Supabase dashboard settings; these are checked by hand.
