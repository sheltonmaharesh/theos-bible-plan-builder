# Test cases

Every automated test for Theora, in plain words. Each line is one test in the `tests/` folder; the ID is at the start of the test’s name, so a failing test in the report can be found here.

**Computer** = Chrome at 1280×900 with a mouse. **Phone** = Pixel 7 phone screen with touch. **Logic** = the plan engine checked without a browser.

All browser tests run on a fixed date (Monday 2 March 2026), never touch the real online database (they use the app as a guest, or a stand-in database for signed-in readers, groups, partners and the contact form), and fail if the page shows any JavaScript error. **Database** = a check of the privacy rules on a throw-away Postgres. **Live site** = read-only checks of theorabible.com, run only on request.

**236 browser test cases** (7 of them read-only checks of the live site, run only on request) and **20 database checks** in all.

## Header, pages and footer
`tests/header-and-pages.spec.mjs`

### Header

| ID | What is checked | Runs on |
|---|---|---|
| H-01 | Shows the name, About us, How to read the Bible and EN/DE on the start page | Computer + phone |
| H-02 | About us opens the About me page and turns gold | Computer + phone |
| H-03 | How to read the Bible opens its page and only that button is marked | Computer + phone |
| H-04 | In the app, About us, How to read and the language move into the More menu | Computer + phone |
| H-05 | Header buttons fit the screen without sideways scrolling | Computer + phone |
| H-06 | The name in the header also opens Why I built this | Computer + phone |
| H-07 | The “Loading the Bible text” note stays hidden on a normal start (no flash) and only shows when loading takes over 2 seconds | Computer + phone |

### Page addresses

| ID | What is checked | Runs on |
|---|---|---|
| R-01 | /story opens directly (shared link or refresh) | Computer + phone |
| R-01 | /about opens directly (shared link or refresh) | Computer + phone |
| R-01 | /how-to-read opens directly (shared link or refresh) | Computer + phone |
| R-01 | /contact opens directly (shared link or refresh) | Computer + phone |
| R-02 | Browser Back and Forward move between pages | Computer + phone |
| R-03 | An unknown address falls back to the start page | Computer + phone |
| R-04 | /new and /plans need you to be in; signed out you get the start page | Computer + phone |
| R-05 | Privacy notice opens | Computer + phone |

### About me page (Why I built this)

| ID | What is checked | Runs on |
|---|---|---|
| P-01 | Shows the short story, the three pillars and the signature | Computer + phone |
| P-02 | Back on Why I built this returns to where you were | Computer + phone |
| P-07 | Explains the name Theora: Theo (God) + Ora (pray) | Computer + phone |
| P-03 | Write to me opens the contact page | Computer + phone |

### Other pages

| ID | What is checked | Runs on |
|---|---|---|
| P-04 | About the app explains the features, and Back returns to the start page | Computer + phone |
| P-05 | Contact form has name, email, topic and message and checks for an empty message | Computer + phone |
| P-06 | Start page links open the three information pages | Computer + phone |

### Footer

| ID | What is checked | Runs on |
|---|---|---|
| F-01 | Footer links open each page once you are in | Computer + phone |

### Phone layout

| ID | What is checked | Runs on |
|---|---|---|
| M-01 | On a phone the start page has no sideways scrolling | Phone |

## About us: short version for visitors, full story for signed-in readers
`tests/about-story.spec.mjs`

### About me for visitors

| ID | What is checked | Runs on |
|---|---|---|
| S-01 | A visitor sees About me with a dedication but no family names and no photo | Computer + phone |
| S-02 | A visitor is told that signed-in readers get the full story, and can go and sign in | Computer + phone |
| S-03 | A guest (no account) also gets only the short version | Computer + phone |
| S-04 | Nothing is asked from the database for visitors | Computer + phone |
| S-05 | The old family photo addresses are gone | Computer + phone |
| S-06 | About the app names no family members | Computer + phone |

### About me for visitors, in German

| ID | What is checked | Runs on |
|---|---|---|
| S-07 | German visitors see "Über mich" with the dedication and no untranslated text | Computer + phone |

### No family names in the public files

| ID | What is checked | Runs on |
|---|---|---|
| S-08 | No website file names a family member | Files (no screen) |

### Full story for signed-in readers

| ID | What is checked | Runs on |
|---|---|---|
| S-09 | A signed-in reader sees the full story and the photo from the database | Computer + phone |
| S-10 | If the database has no story yet, a signed-in reader still sees About me | Computer + phone |
| S-11 | A story without a photo shows no broken picture | Computer + phone |

### Full story for signed-in readers, in German

| ID | What is checked | Runs on |
|---|---|---|
| S-12 | A German signed-in reader gets the German story | Computer + phone |

## Plan builder
`tests/builder.spec.mjs`

### Start page and guest

| ID | What is checked | Runs on |
|---|---|---|
| B-01 | Try it without an account opens the plan builder at /new | Computer + phone |
| B-02 | Picking a plan on the start page starts it straight away, without an account | Computer + phone |
| B-03 | The sign-in form shows its fields and switches to Create account | Computer + phone |

### Plan gallery

| ID | What is checked | Runs on |
|---|---|---|
| G-01 | Shows Build your own first and 12 ready-made plans in three rows | Computer + phone |
| G-02 | A fresh builder highlights Bible in a year (the default settings) | Computer + phone |
| G-03 | Gospels in 30 days sets its books and length | Computer + phone |
| G-03 | New Testament in 90 days sets its books and length | Computer + phone |
| G-03 | Psalms & Proverbs in 30 days sets its books and length | Computer + phone |
| G-04 | Chronological year picks its reading order | Computer + phone |
| G-04 | Daily mix in a year picks its reading order | Computer + phone |
| G-04 | M’Cheyne in a year picks its reading order | Computer + phone |
| G-05 | Story plan "Bible stories" hides the book and order choices | Computer + phone |
| G-06 | Build your own after "Bible stories" brings books and order back | Computer + phone |
| G-05 | Story plan "Jesus stories" hides the book and order choices | Computer + phone |
| G-06 | Build your own after "Jesus stories" brings books and order back | Computer + phone |
| G-05 | Story plan "The big story" hides the book and order choices | Computer + phone |
| G-06 | Build your own after "The big story" brings books and order back | Computer + phone |
| G-05 | Story plan "Luke & Acts" hides the book and order choices | Computer + phone |
| G-06 | Build your own after "Luke & Acts" brings books and order back | Computer + phone |
| G-05 | Story plan "Proverbs for growing up" hides the book and order choices | Computer + phone |
| G-06 | Build your own after "Proverbs for growing up" brings books and order back | Computer + phone |
| G-07 | A story plan sets the slow "with a child" reading speed, Build your own puts it back | Computer + phone |
| G-08 | Changing the books by hand moves the highlight to Build your own | Computer + phone |
| G-09 | The row arrows scroll a row that is wider than the screen | Computer |

### Timeline, books and order

| ID | What is checked | Runs on |
|---|---|---|
| T-01 | Each length chip changes the plan length | Computer + phone |
| T-02 | Turning off reading days lowers the number of reading days | Computer + phone |
| T-03 | Turning off every reading day shows a warning and blocks creating | Computer + phone |
| T-04 | Book presets select the right number of books | Computer + phone |
| T-05 | A book chip toggles one book on and off | Computer + phone |
| T-06 | All / none on a group clears and refills it | Computer + phone |
| T-07 | No books shows "Pick at least one book" | Computer + phone |
| T-08 | Order "bible" can be chosen | Computer + phone |
| T-08 | Order "chrono" can be chosen | Computer + phone |
| T-08 | Order "mix" can be chosen | Computer + phone |
| T-08 | Order "mcheyne" can be chosen | Computer + phone |
| T-09 | Minutes a day pace shows the minutes boxes | Computer + phone |
| T-10 | The plan name is filled in for you when left empty | Computer + phone |

### Create a plan

| ID | What is checked | Runs on |
|---|---|---|
| C-01 | Create my plan opens the plan page with day 1 ready | Computer + phone |
| C-02 | A custom name is used for the plan | Computer + phone |
| C-03 | Story plan "Bible stories" can be created and has titled readings | Computer + phone |
| C-03 | Story plan "Jesus stories" can be created and has titled readings | Computer + phone |
| C-03 | Story plan "The big story" can be created and has titled readings | Computer + phone |
| C-03 | Story plan "Luke & Acts" can be created and has titled readings | Computer + phone |
| C-03 | Story plan "Proverbs for growing up" can be created and has titled readings | Computer + phone |
| C-04 | The plan is kept after a reload (saved in this browser) | Computer + phone |

## Plan page
`tests/tracker.spec.mjs`

### Plan page

| ID | What is checked | Runs on |
|---|---|---|
| K-01 | Ticking a reading raises the progress and survives a reload | Computer + phone |
| K-02 | Unticking a reading takes the progress back to 0% | Computer + phone |
| K-03 | Ticking every reading reaches 100% | Computer + phone |
| K-04 | Reading links open BibleGateway in a new tab | Computer + phone |
| K-05 | Skip today moves the reading on by one day (push plan back) | Computer + phone |
| K-06 | The list can be switched to a calendar and back | Computer + phone |
| K-06b | A new visitor sees the calendar (with a month progress bar) by default; it stays after a refresh, and a List choice is remembered | Computer + phone |
| K-07 | "Still to read" hides finished days | Computer + phone |
| K-08 | Edit plan keeps ticked readings | Computer + phone |
| K-09 | Cancel on Edit plan changes nothing | Computer + phone |
| K-10 | Two plans can be kept and switched between | Computer + phone |
| K-11 | Delete this plan needs two taps | Computer + phone |
| K-12 | My plans lists the plan | Computer + phone |
| K-13 | Print opens a printable plan with a tick box for every reading | Computer + phone |
| K-14 | A 1-year plan has a reading on every day, shown month by month | Computer + phone |

### Signed-out guards

| ID | What is checked | Runs on |
|---|---|---|
| K-15 | A guest who wipes the browser storage is back on the start page | Computer + phone |

## How to read the Bible and book info
`tests/how-to-read-and-book-info.spec.mjs`

### How to read the Bible

| ID | What is checked | Runs on |
|---|---|---|
| HR-01 | Opens on "I’m new to faith in Jesus" with the exploring path hidden | Computer + phone |
| HR-02 | "I’m exploring" switches the path | Computer + phone |
| HR-03 | "Ways to study" scrolls to the study methods | Computer + phone |
| HR-04 | Study method tabs show one method at a time | Computer + phone |
| HR-05 | Study method tabs work with the arrow keys | Computer + phone |
| HR-06 | Bible references link to BibleGateway (BSB) and open in a new tab | Computer + phone |
| HR-07 | The bookshelf has 66 books | Computer + phone |
| HR-08 | Back returns to the start page when signed out | Computer + phone |
| HR-09 | All illustrations on the page load | Computer + phone |

### Book info on a computer (hover)

| ID | What is checked | Runs on |
|---|---|---|
| BI-01 | Resting the pointer on a book chip shows its author and summary | Computer |
| BI-02 | Moving the pointer away hides the tooltip | Computer |
| BI-03 | Hovering a book does not change the selection | Computer |
| BI-04 | The tooltip stays inside the window, also for the last book | Computer |
| BI-05 | Hovering a spine on the bookshelf shows that book | Computer |
| BI-06 | The small i buttons are hidden on computers and clicking a book opens no pop-up | Computer |
| BI-07 | Keyboard focus on a book shows the tooltip | Computer |

### Book info on a phone (tap)

| ID | What is checked | Runs on |
|---|---|---|
| BI-08 | Tapping the i next to a book opens the pop-up; the close button closes it | Phone |
| BI-09 | Tapping a book name still selects or unselects it (no pop-up) | Phone |
| BI-10 | Tapping a spine on the bookshelf opens that book | Phone |
| BI-11 | Tapping outside the pop-up closes it | Phone |
| BI-12 | No hover tooltip appears on a phone | Phone |

## English and German
`tests/german.spec.mjs`

### Language switch

| ID | What is checked | Runs on |
|---|---|---|
| L-01 | EN/DE switches the whole page to German and back | Computer + phone |
| L-02 | The chosen language is remembered after a reload | Computer + phone |

### German pages

| ID | What is checked | Runs on |
|---|---|---|
| L-03 | / has no untranslated English text | Computer + phone |
| L-03 | /story has no untranslated English text | Computer + phone |
| L-03 | /about has no untranslated English text | Computer + phone |
| L-03 | /how-to-read has no untranslated English text | Computer + phone |
| L-03 | /contact has no untranslated English text | Computer + phone |
| L-04 | The plan builder and a new plan have no untranslated English text | Computer + phone |
| L-05 | About us shows "Über mich" and stays marked | Computer + phone |
| L-10 | The name Theora is explained in German | Computer + phone |
| L-06 | How to read links open the Lutherbibel on bibleserver.com | Computer + phone |
| L-07 | German book names in the builder (1. Mose, Matthäus) | Computer + phone |
| L-08 | German book info tooltip says "Verfasser" | Computer |
| L-09 | German readings use German references with a comma | Computer + phone |

## Today first, compact header, pop-ups and one name
`tests/daily-ux.spec.mjs`

| ID | What is checked | Runs on |
|---|---|---|
| UX-01 | The plan page opens with the plan and its progress on top, and today’s reading (with a “Read today’s Scripture” link) right below | Computer + phone |
| UX-02 | “Mark as read” ticks today’s reading, and the streak says “1-day reading streak” (no separate Best line while best = current) | Computer + phone |
| UX-03 | Ask Theora sits once in today’s card, as a button, and opens about today’s reading | Computer + phone |
| UX-04 | The % says what it measures (the plan’s text, by length) | Computer + phone |
| UX-05 | The main tabs are Today, My plans, Progress, Together and Account, on one row with the name | Computer + phone |
| UX-06 | Today jumps to today’s reading; Progress goes back to the top | Computer + phone |
| UX-07 | The More menu switches the language | Computer + phone |
| UX-08 | The More menu works with the keyboard and closes with Escape | Computer + phone |
| UX-09 | Only one pop-up is open at a time | Computer + phone |
| UX-10 | Theora does not speak up over an open pop-up, and steps aside when one opens | Computer + phone |
| UX-11 | A message Theora starts herself folds away after a few seconds; one you open stays | Computer |
| UX-12 | The app is called Theora everywhere: header, footer, tab title and public files | Computer + phone |
| UX-13 | Today’s card and the More menu are in German, with no untranslated text | Computer + phone |
| UX-14 | Each number shows once on the plan page: no timeline bar, no repeated % / streak / finish date cards, no % on the progress picture | Computer + phone |
| LP-01 | The start page leads with “Start reading for free”; signing in is a small header button and the form is not on the first screen | Computer + phone |
| LP-02 | “Start reading for free” opens the plan builder as a guest | Computer + phone |
| LP-03 | The three plan doors (Whole Bible, New believers, Kids & families) start that plan straight away | Computer + phone |
| LP-04 | The header Sign in button takes you to the sign-in form | Computer + phone |
| LP-05 | The start page is in German, with no untranslated text | Computer + phone |
| BS-01 | The builder shows four steps (what, how much time, when, review), with books, order, pace and translation folded under Advanced | Computer + phone |
| BS-02 | Build your own opens Advanced settings | Computer + phone |
| BS-03 | The 5/10/15/20 minute buttons set minutes a day | Computer + phone |
| BS-04 | The four steps and Advanced settings are in German, with no untranslated text | Computer + phone |

## Plan engine
`tests/engine.spec.mjs`

### Plan engine

| ID | What is checked | Runs on |
|---|---|---|
| E-01 | The Bible index has 66 books and 31,102 verses | Logic (no screen) |
| E-02 | Bible in a year: every verse exactly once, 365 days, none empty | Logic (no screen) |
| E-03 | Chronological year: every verse exactly once | Logic (no screen) |
| E-04 | Daily mix: Old Testament, New Testament, Psalms and Proverbs streams | Logic (no screen) |
| E-05 | M’Cheyne-style: four streams, every stream finishes on the last day | Logic (no screen) |
| E-06 | A 30-day Gospels plan reads Matthew–John once and finishes within 30 days | Logic (no screen) |
| E-06 | A 50-day Gospels plan reads Matthew–John once and finishes within 50 days | Logic (no screen) |
| E-06 | A 90-day Gospels plan reads Matthew–John once and finishes within 90 days | Logic (no screen) |
| E-06 | A 182-day Gospels plan reads Matthew–John once and finishes within 182 days | Logic (no screen) |
| E-06 | A 730-day Gospels plan reads Matthew–John once and finishes within 730 days | Logic (no screen) |
| E-07 | Weekdays only: no readings on Saturday or Sunday | Logic (no screen) |
| E-08 | Minutes a day: no day runs to double the minutes set | Logic (no screen) |
| E-09 | Daily Proverbs "a chapter a day" matches the date | Logic (no screen) |
| E-10 | No reading days gives a clear message | Logic (no screen) |
| E-11 | No books gives a clear message | Logic (no screen) |
| E-12 | Genesis: no reading stops at 1:31 (the creation story runs to 2:3) | Logic (no screen) |
| E-13 | Story plans: every reading has a child-friendly title (Luke & Acts and Proverbs use the Bible’s own headings) | Logic (no screen) |
| E-14 | Reading labels read well (Genesis 1–3, Psalm 23) | Logic (no screen) |
| E-15 | Every book has an author and a summary in English and German | Logic (no screen) |
## Owner dashboard and usage counts
`tests/admin.spec.mjs` (with a stand-in database)

| ID | What is checked | Runs on |
|---|---|---|
| A-01 | The owner sees /admin with numbers, both charts, the pace table and the feature list (30 days and all time) | Computer + phone |
| A-02 | Someone else signed in gets “only for the site owner”, no numbers, and no dashboard link on Account | Computer + phone |
| A-03 | The Account page links to the dashboard for the owner | Computer + phone |
| A-04 | A visitor who is not signed in sees the sign-in page at /admin, not the dashboard | Computer + phone |
| A-05 | Usage counts are sent once per feature per day, survive a quick page change, and carry only feature names | Computer + phone |
| A-06 | The planner works as normal when counts can’t be sent | Computer + phone |
| A-07 | Opening the About me page, the Give box and hiding Theora are each counted | Computer + phone |
| A-08 | Every feature the planner counts is in the database allowlist (`log_use()`) and has a label on the dashboard | Computer + phone |
| A-09 | Creating a ready-made plan and ticking a reading counts the plan card, Create button, which plan, its length, books and pace, and reading in that kind of plan; names only | Computer + phone |
| A-10 | The dashboard shows Plans (created, read in, finished), How new plans are set up, and Buttons and settings, with readable names | Computer + phone |

## Ask Theora
`tests/ask-theora.spec.mjs` (the browser tests answer `/api/ask` themselves; AT-06 to AT-08 run `functions/api/ask.js` directly with a stand-in model and database)

| ID | What is checked | Runs on |
|---|---|---|
| AT-01 | Every reading has an Ask Theora button; a guest is asked to sign in first and nothing is sent | Computer + phone |
| AT-02 | A signed-in reader asks about a reading: the question, the reading and the sign-in go to `/api/ask`, the answer shows with the AI note and the questions left | Computer + phone |
| AT-03 | When today’s questions are used up, the reader is told to come back tomorrow | Computer + phone |
| AT-04 | Theora the angel takes general Bible questions (no reading attached) | Computer + phone |
| AT-05 | In German the box, the AI note and the count are German, and the question is sent as German | Computer + phone |
| AT-06 | The server gives the model the KJV text of the reading and the Bible-only, no-worldly-advice rules, after counting the question in Supabase. It also gets the app guide so it can explain features (e.g. "Spread over the days left"). | Files (no screen) |
| AT-07 | German questions get the Luther 1912 text and the German rules | Files (no screen) |
| AT-08 | The server refuses visitors, too short or long questions, bad readings and readers over their limit or the site cap, without using the model; it says so if the model isn’t connected | Files (no screen) |
| AT-09 | If the main model fails or gives no text, a small fallback model answers; if every try fails the reader is told to try again, with the technical reason in small print | Files (no screen) |

## Accounts and saving
`tests/accounts.spec.mjs` · uses the stand-in database (`tests/fake-supabase.mjs`)

### Create an account

| ID | What is checked | Runs on |
|---|---|---|
| AC-01 | A new reader creates an account, confirms the email and signs in | Computer + phone |
| AC-02 | The form checks email, password length, first name and the privacy box before sending anything | Computer + phone |
| AC-03 | Signing up with an email that already has an account says so | Computer + phone |
| AC-04 | Without email confirmation switched on, a new account is signed in straight away | Computer + phone |

### Sign in and out

| ID | What is checked | Runs on |
|---|---|---|
| AC-05 | A wrong password is refused with a clear message | Computer + phone |
| AC-06 | Forgot your password sends a reset link without saying whether the account exists | Computer + phone |
| AC-07 | Sign out returns to the start page and leaves no plans on screen | Computer + phone |
| AC-08 | A reader who is still signed in from last time goes straight to their plan | Computer + phone |
| AC-18 | The reset link from the email lets the reader choose a new password | Computer + phone |

### Account quick menu
`tests/account-menu.spec.mjs` · uses the stand-in database

| ID | What is checked | Runs on |
|---|---|---|
| AM-01 | Signed in, Account opens a menu with the name, email and a prominent Sign out, without leaving the page | Computer + phone |
| AM-02 | Sign out in the menu signs the reader out | Computer + phone |
| AM-03 | Account settings and Contact & feedback open their pages, Download saves the file | Computer + phone |
| AM-04 | The menu works with the keyboard (arrows, Home/End, Enter) and closes on Escape or a click outside | Computer + phone |
| AM-05 | The menu drops down from the header on a computer and opens upwards from the bottom bar on a phone, fully on screen | Computer + phone |
| AM-06 | Guests get no menu: the tab still goes straight to the page | Computer + phone |
| AM-07 | The menu is fully in German | Computer + phone |
| AM-08 | The owner sees a Dashboard item in the menu that opens /admin (in `admin.spec.mjs`) | Computer + phone |
| AM-09 | Anyone else signed in has no Dashboard item (in `admin.spec.mjs`) | Computer + phone |

### Plans saved to the account

| ID | What is checked | Runs on |
|---|---|---|
| AC-09 | A new plan and every tick are saved online under the reader’s own account | Computer + phone |
| AC-10 | The plan and its ticks appear on a second device after signing in there | Computer + phone |
| AC-11 | A plan deleted on one device is gone from the other after a reload | Computer + phone |
| AC-12 | Without a connection, changes are kept on the device and saved once it is back | Computer + phone |
| AC-13 | Plans made as a guest can be moved into a new account | Computer + phone |

### Account page

| ID | What is checked | Runs on |
|---|---|---|
| AC-14 | The reader can change their name and the greeting follows | Computer + phone |
| AC-15 | Download all my data saves one file with the name, email and every plan | Computer + phone |
| AC-16 | Delete my account needs two taps and removes the account and every plan | Computer + phone |

### Signed out

| ID | What is checked | Runs on |
|---|---|---|
| AC-17 | Guests never call the database for plans (the only call is the anonymous usage count, feature names only) | Computer + phone |

## Together: groups and accountability partners
`tests/together.spec.mjs` · two readers on two devices, stand-in database

### Together without an account

| ID | What is checked | Runs on |
|---|---|---|
| TG-01 | A guest is asked to make a free account first | Computer + phone |
| TG-02 | A signed-out visitor who opens an invite link is asked to sign in to join | Computer + phone |

### Groups

| ID | What is checked | Runs on |
|---|---|---|
| TG-03 | A reader creates a group and gets an invite link and an 8-letter code | Computer + phone |
| TG-04 | A second reader joins through the link and both see two members | Computer + phone |
| TG-05 | Join with a code: a wrong code and a too-short code are refused | Computer + phone |
| TG-06 | Group progress shows when a member reads today | Computer + phone |
| TG-07 | The leader can remove a member (two taps); the member can leave | Computer + phone |
| TG-08 | The leader can delete the group (two taps) and it is gone for everyone | Computer + phone |

### Accountability partners

| ID | What is checked | Runs on |
|---|---|---|
| TG-09 | A partner link is accepted and both see each other’s progress | Computer + phone |
| TG-10 | A partner sees today, this week and overall once the other reads | Computer + phone |
| TG-11 | Opening your own partner link, or a used one, gives a clear message | Computer + phone |
| TG-12 | A waiting partner link can be cancelled, and a partner removed with two taps | Computer + phone |

### My sharing

| ID | What is checked | Runs on |
|---|---|---|
| TG-13 | The shared name and plan can be changed, or sharing switched off | Computer + phone |
| TG-14 | The shared summary holds only numbers: no readings, no email, no other plans | Computer + phone |

## Contact & feedback and giving
`tests/contact.spec.mjs` · stand-in database

### Contact & feedback

| ID | What is checked | Runs on |
|---|---|---|
| CF-01 | A visitor sends a message and it is stored with its topic and page | Computer + phone |
| CF-02 | Name and email may be left empty | Computer + phone |
| CF-03 | An empty message or a wrong email address is not sent | Computer + phone |
| CF-04 | A second message straight after the first is held back for a moment | Computer + phone |
| CF-05 | Screenshots are uploaded with the message; other files and a fourth file are refused | Computer + phone |
| CF-06 | A file over 5 MB is refused | Computer + phone |
| CF-07 | A spam robot that fills the hidden field is thanked but nothing is sent | Computer + phone |
| CF-08 | If the message cannot be sent, the reader is told and the text is kept | Computer + phone |
| CF-09 | Signed-in readers find their name and email filled in | Computer + phone |
| CF-10 | No contact email address is shown on the page | Computer + phone |

### Giving pop-up

| ID | What is checked | Runs on |
|---|---|---|
| GV-01 | The giving pop-up never opens by itself (turned off for now), not after a new plan or 15 readings | Computer + phone |
| GV-02 | Give in the footer can be clicked with Theora showing and opens the pop-up without “don’t ask again” | Computer + phone |

## Plan tools and settings
`tests/plan-tools.spec.mjs`

### Catching up

| ID | What is checked | Runs on |
|---|---|---|
| X-01 | After missed days, Restart from today moves the open readings to start today | Computer + phone |
| X-02 | Spread over the days left keeps the finish date | Computer + phone |

### Backups and export

| ID | What is checked | Runs on |
|---|---|---|
| X-03 | A downloaded backup restores the plan and its ticks on another device | Computer + phone |
| X-04 | Restoring text that is not a backup explains what to do | Computer + phone |
| X-05 | Download CSV gives one row per reading day, ready for a spreadsheet | Computer + phone |

### Settings

| ID | What is checked | Runs on |
|---|---|---|
| X-06 | Dark mode and a colour theme are applied at once and kept after a reload | Computer + phone |
| X-07 | Theora can be hidden to a small halo and brought back | Computer + phone |
| X-08 | Progress pictures can be switched off | Computer + phone |

## Look of the plan page

`tests/look.spec.mjs`

| ID | What is checked | Runs on |
|---|---|---|
| VR-01 | Reached progress-picture milestones are marked "Reached"; the next one is set apart | Computer + phone |
| VR-02 | This month's row is marked as the current month, a finished month as done | Computer + phone |
| VR-03 | Readings show at most two section titles (no "+N more") and a coloured stream label | Computer + phone |
| VR-04 | Footer links line up, each with an icon | Computer + phone |
| VR-05 | The site has a tab icon, phone icon and web app manifest, all served | Computer + phone |
| VR-06 | Each reading order (Bible order, chronological, daily mix, M’Cheyne) shows its own small picture | Computer + phone |
| VR-07 | The Bible map shows all 66 books, marks those outside the plan, the book being read, and finished books | Computer + phone |
| VR-08 | The journey view shows you as Moses with his staff with a cloud leading just ahead, landmarks instead of numbered milestones (Red Sea, Mount Sinai, the camp) and Canaan at the finish, with no date labels; switching to Books is remembered after a reload | Computer + phone |

## Reading streak (Daily manna)
`tests/streak.spec.mjs` · the streak on Today, the top "reading streak" figure and the streak shared with groups/partners use one count

| ID | What is checked | Runs on |
|---|---|---|
| ST-01 | Days in a row count; today stays open until it is over; a 7-day plan shows 7 slots | Computer + phone |
| ST-02 | Days off don't break the streak; a Mon–Fri plan shows 5 slots, one per reading day | Computer + phone |
| ST-03 | A missed reading day starts the streak again (no grace day); best streak is kept | Computer + phone |
| ST-04 | A skipped day starts the streak again (strict); the best streak shows only when higher than the current one | Computer + phone |
| ST-05 | "Restart from today" moves the readings but doesn't save the streak | Computer + phone |
| ST-06 | Several readings on one day count as one day | Computer + phone |
| ST-07 | A boy gathers manna; the basket is empty at 0 and fills as the streak grows | Computer + phone |

## Live site (only on request)
`tests/live.spec.mjs` · read-only, runs only with `npm run test:live` (sets `LIVE_URL=https://theorabible.com`)

### Live site

| ID | What is checked | Runs on |
|---|---|---|
| LV-01 | Every page address opens the app | Computer, live site |
| LV-02 | The security headers are sent | Computer, live site |
| LV-03 | The old pages.dev address forwards to theorabible.com, keeping the page and query | Computer, live site |
| LV-04 | A visitor can build a guest plan and tick a reading | Computer, live site |
| LV-05 | Signing in with a wrong password reaches the real sign-in service and is refused | Computer, live site |
| LV-06 | The real database refuses visitors who are not signed in | Computer, live site |
| LV-07 | The members-only story table exists | Computer, live site |

## Database privacy rules
`tests/database/run.sh` + `rls-tests.sql` · runs `supabase/schema.sql`, `supabase/members-content.sql` and `supabase/admin-dashboard.sql` on a throw-away Postgres with a stand-in for Supabase’s roles, sign-in and storage (`supabase-shim.sql`), with Supabase’s default grants. 89 checks in all; `npm run test:db`.

| ID | What is checked | Runs on |
|---|---|---|
| DB-00 | The setup scripts (including the dashboard one) run cleanly, and running them a second time is safe | Database |
| DB-01 | A reader can save plans and sees them (the owner is filled in from the sign-in) | Database |
| DB-02 | A reader cannot save a plan under someone else’s account | Database |
| DB-03 | Another reader cannot see, change, delete or take over someone’s plans | Database |
| DB-04 | Visitors who are not signed in cannot read or save plans | Database |
| DB-05 | Anyone can send a message, nobody can read messages; a signed-in reader’s message is linked to their account | Database |
| DB-06 | Messages need 3+ characters, a known topic, at most 3 attachments, and can’t be sent in someone else’s name | Database |
| DB-07 | Screenshots can be uploaded into the private `feedback` folder only (5 MB limit) and can’t be listed or read | Database |
| DB-08 | Groups are made only through `create_group()`, with a trimmed name, an 8-letter code and the maker as leader | Database |
| DB-09 | Groups are invisible to outsiders; `peek_group()` and `join_group()` need the right code; joining twice adds no duplicate | Database |
| DB-10 | Group members see each other’s progress summary but never plans; strangers see nothing; leaving hides it again | Database |
| DB-11 | Members can’t remove the leader, rename or delete the group; the leader can remove a member; a member can leave | Database |
| DB-12 | Only the owner deletes a group, and its members go with it | Database |
| DB-13 | Partner links: 8 letters, 14 days, not your own, invisible to others, work once, and then partners see each other’s progress | Database |
| DB-14 | Used and expired partner links are refused; strangers can’t see, end or make partnerships; either partner can end one | Database |
| DB-15 | Visitors can’t call the group, partner or delete-account functions or read progress | Database |
| DB-16 | The members-only story is readable when signed in, not by visitors, and can’t be changed through the website | Database |
| DB-17 | The daily keep-alive call works without signing in; the heartbeat table can’t be read | Database |
| DB-18 | Delete my account removes the account, plans, progress, owned groups and partner links, keeps messages without the link, removes the reader’s active-day records, and leaves others alone | Database |
| DB-19 | Owner dashboard: only an account in `app_admins` gets `admin_stats()`; visitors and readers can’t read or write the counts or make themselves admin; `log_use()` keeps daily totals only, ignores unknown names and the owner’s own use, and notes active days for signed-in readers only | Database |
| DB-20 | Ask Theora limits: visitors can’t ask; a reader gets 10 questions a day (the owner 50), the 11th is refused, the whole site stops at 300 a day, and readers can’t read or reset the counts | Database |

## Not covered by these tests

- **The real Supabase project:** the browser tests answer every database call with the stand-in in `tests/fake-supabase.mjs`, and the privacy rules are checked on a local Postgres, so no test writes to the real database or sends email. The live checks (LV-xx) only read. Creating a real account, confirmation and reset emails, and the Supabase dashboard settings (Site URL, redirect URLs, email confirmation on) are checked by hand.
- **Real phones:** the phone tests use Chrome with a Pixel 7 screen and touch, not Safari on an iPhone.
- **Printing to paper and sharing to other apps** (the share sheet, copying to the clipboard): the tests check that the print view and the links are made, not what the phone does with them.
