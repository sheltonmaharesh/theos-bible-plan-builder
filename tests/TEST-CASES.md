# Test cases

Every automated test for Theo’s Bible plan builder, in plain words. Each line is one test in the `tests/` folder; the ID is at the start of the test’s name, so a failing test in the report can be found here.

**Computer** = Chrome at 1280×900 with a mouse. **Phone** = Pixel 7 phone screen with touch. **Logic** = the plan engine checked without a browser.

All tests run on a fixed date (Monday 2 March 2026), with the online database switched off (as a guest, or with a stand-in database where a signed-in reader is needed), and fail if the page shows any JavaScript error.

**155 test cases** in all.

## Header, pages and footer
`tests/header-and-pages.spec.mjs`

### Header

| ID | What is checked | Runs on |
|---|---|---|
| H-01 | Shows the name, About us, How to read the Bible and EN/DE on the start page | Computer + phone |
| H-02 | About us opens the About me page and turns gold | Computer + phone |
| H-03 | How to read the Bible opens its page and only that button is marked | Computer + phone |
| H-04 | Header buttons stay visible after signing in as a guest | Computer + phone |
| H-05 | Header buttons fit the screen without sideways scrolling | Computer + phone |
| H-06 | The name in the header also opens Why I built this | Computer + phone |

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
| B-02 | Picking a plan on the start page keeps it for after you are in | Computer + phone |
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
| K-07 | "Not yet read" hides finished days | Computer + phone |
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

## Not covered by these tests

- **Accounts, groups and accountability partners:** they need the real online database (Supabase). The tests block it and use the app as a guest (the About us tests S-09 to S-12 use a stand-in for a signed-in reader). These were tested separately with a stand-in database (see docs/DESIGN.md, section 12).
- **Sending the contact form and the giving pop-up:** they would write to the real database.
- **The live site on Cloudflare Pages:** the tests run against a copy of the site served on your own computer.

## Show password
`tests/password.spec.mjs`

| ID | What is checked | Runs on |
|---|---|---|
| PW-01 | The eye button shows and hides the password, and its label says what it will do | Computer + phone |
| PW-02 | Works with Tab, Enter and Space, and does not send the form | Computer + phone |
| PW-03 | Shows on Create account too; switching tabs hides the password again; hidden on Forgot password | Computer + phone |
| PW-04 | Sits inside the password box and is at least 44×44 to tap | Computer + phone |
| PW-05 | The Choose a new password box has the eye button too | Computer + phone |
| PW-06 | Labels are German in German (Passwort anzeigen / verbergen) | Computer + phone |
