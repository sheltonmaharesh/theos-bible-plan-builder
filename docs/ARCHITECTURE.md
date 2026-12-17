# Theo’s Bible plan builder: architecture

How the pieces fit together. For what the planner does and why, see the [design document](DESIGN.md).

## 1. The big picture

The website is a set of plain files with no server code of its own. Everything (building plans, tracking, charts) runs in the reader’s browser. Two outside services are used: **Cloudflare Pages** serves the files at **theorabible.com**, and **Supabase** (EU, Frankfurt) handles sign-in, stores each person’s plans, and holds the members-only story.

```mermaid
flowchart LR
  user(["Reader<br/>phone or computer"])

  subgraph browser["Reader's browser"]
    ui["Screens<br/>Today · Readings · Progress · My plans ·<br/>Together · Account · About us · How to read · Contact"]
    engine["Plan engine<br/>splits readings, schedules days"]
    sync["Saving<br/>browser copy + sync queue"]
    cache[("Browser storage<br/>localStorage")]
  end

  subgraph cf["Cloudflare"]
    dns["theorabible.com + www<br/>(Cloudflare Registrar, custom domains)"]
    pages["Pages project theos-bible-plan<br/>index.html · privacy.html · bible-data.json ·<br/>supabase.js · qrcode.js · fonts · pictures<br/>_headers · _redirects"]
    old["theos-bible-plan.pages.dev<br/>Bulk Redirect 301 → theorabible.com<br/>(path and query kept)"]
    prev["&lt;branch&gt;.theos-bible-plan.pages.dev<br/>preview of every pull request"]
  end

  subgraph supabase["Supabase, Frankfurt (EU)"]
    auth["Auth<br/>accounts, email confirmation,<br/>password reset, names, settings"]
    db[("Postgres + Row Level Security<br/>plans · progress · groups · group_members ·<br/>partners · partner_invites · feedback ·<br/>members_content · heartbeat")]
    files[("Storage bucket feedback<br/>(private, screenshots)")]
  end

  github[("GitHub repository<br/>theos-bible-plan-builder")]
  actions["GitHub Actions<br/>tests on every PR · daily keep-alive"]
  bg["BibleGateway (English)<br/>bibleserver.com (German)<br/>passage links"]

  user --> dns --> pages
  old -. "old links" .-> dns
  pages -- "page and data files" --> browser
  ui <--> engine
  ui <--> sync
  sync <--> cache
  sync -- "sign in / sign up" --> auth
  sync -- "plans, progress, groups" --> db
  ui -- "contact form" --> db
  ui -- "attachments" --> files
  ui -- "story (signed in only)" --> db
  github -- "push to main publishes" --> pages
  github -- "pull request branch" --> prev
  github --> actions
  actions -- "keep_alive() daily" --> db
  ui -.->|"Read links"| bg
```

### Addresses

| Address | What happens |
|---|---|
| `https://theorabible.com` (and `www.`) | The live site (custom domains on the Pages project) |
| `https://theos-bible-plan.pages.dev/...` | Permanently redirected (301) to the same path and query on theorabible.com by an account-level **Bulk Redirect**. Guest plans saved only on the old address can’t be opened any more (browsers keep storage per address). A small script at the top of the page is a fallback if the redirect is ever removed. |
| `https://<branch>.theos-bible-plan.pages.dev` | A public preview of each branch and pull request (“Include subdomains” is off on the redirect, so these keep working) |
| `/story`, `/about`, `/how-to-read`, `/contact`, `/new`, `/plans`, `/together`, `/account` | All serve `index.html` (see `_redirects`); the app shows the right page for the address |
| `/?join=CODE`, `/?partner=CODE` | Group and partner invite links; the code is kept while the person signs in |

Note: Cloudflare serves the whole repository, so files such as `/source/app.js` or `/tests/README.md` can be opened by anyone. That is why nothing private (family names, the family photo, keys) may ever be committed; the members-only story lives in the database instead.

## 2. Inside the page

`index.html` is one file built by `python3 source/build.py` from these sources (see [`source/`](../source)):

| File | Role |
|---|---|
| `template.html` | The page: layout, styles, every screen (start page, sign-in, builder, plan page, My plans, Together, Account, About us, About the app, How to read the Bible, Contact, dialogs), and the small pages.dev forwarding script |
| `engine.js` | The plan engine: Bible index, reading orders, splitting into pieces, choosing day boundaries, re-planning, labels |
| `app.js` | The app: screens and buttons, routes, progress and charts, skip and catch-up, edit, backups, accounts and saving, groups and partners, contact form, giving, themes, Theora the angel, members-only story |
| `art.js` | Plan pictures (flat SVG scenes, made by `tools/art/art.py`) |
| `builds.js` | Progress pictures that are built as you read (wall, ark, tree, house, group temple) |
| `bookinfo.js` | Author and summary of every book, English and German (book info pop-ups) |
| `i18n.js` + `i18n-de.json` | German: every visible English text is looked up and swapped (built from `tools/i18n/`) |

Served next to it: `bible-data.json` (word counts, headings, paragraphs; no Bible text), `supabase.js` and `qrcode.js` (libraries, served locally), `fonts/`, Theora’s pictures and `privacy.html`.

```mermaid
flowchart TB
  data[("bible-data.json<br/>words, headings, paragraphs,<br/>mid-sentence verses")]
  subgraph engine["engine.js"]
    orders["Reading streams<br/>Bible order · chronological ·<br/>daily mix · M'Cheyne-style"]
    days["Reading days and weights<br/>span or minutes a day"]
    units["Pieces and stopping places<br/>chapter → section → paragraph → sentence"]
    dp["Day boundaries<br/>dynamic programming"]
    replan["Re-planning<br/>skip, catch up, edit"]
    labels["Labels and section titles"]
  end
  subgraph app["app.js"]
    builder["Builder screen + live preview"]
    tracker["Tracker: today, readings,<br/>progress chart, timeline"]
    plansv["My plans · Account"]
    store["Saving and sync"]
    backup["Backups and export"]
  end
  data --> units
  orders --> units --> dp
  days --> dp
  dp --> builder
  dp --> tracker
  replan --> dp
  tracker --> replan
  labels --> tracker
  builder --> store
  tracker --> store
  plansv --> store
  store --> backup
```

## 3. Building a plan

```mermaid
flowchart TD
  A["Settings<br/>timeline, books, order, daily Psalm/Proverbs"] --> B["Reading streams<br/>(1 to 4, by order)"]
  B --> C{"Editing a plan<br/>that has ticks?"}
  C -- yes --> D["Remove verses already read"]
  C -- no --> E
  D --> E["Reading days<br/>with weights (weekends, minutes)"]
  E --> F["Per stream: cut into pieces<br/>never mid-sentence"]
  F --> G["Score every stopping place<br/>book end 1.0 … paragraph 0.14"]
  G --> H["Choose all day boundaries at once<br/>(even days + good stopping places)"]
  E --> P["Proverbs 'chapter a day':<br/>chapter by date"]
  H --> I["Daily portions<br/>with labels and section titles"]
  P --> I
  I --> J["Preview: first week, daily load,<br/>finish date, total hours"]
  J --> K["Create or save the plan"]
```

## 4. Saving a tick

Every change is kept in the browser first, so it is instant and works offline, and then written to the database.

```mermaid
sequenceDiagram
  actor R as Reader
  participant UI as Page
  participant LS as Browser storage
  participant Q as Sync queue
  participant SB as Supabase (plans table)

  R->>UI: ticks "Genesis 1–3"
  UI->>UI: store tick date, update chart and counts
  UI->>LS: save plan copy (instant)
  UI->>Q: mark plan as changed
  Note over Q: waits about 0.6 s,<br/>so several taps become one save
  Q->>SB: upsert row (user_id, id, data)
  alt saved
    SB-->>Q: ok
    Q-->>UI: "Saved to your account"
  else offline or error
    SB--xQ: failed
    Q-->>UI: "Kept on this device…"
    Note over Q: retries every 20 s<br/>and when back online
  end
```

On sign-in, the page reads all of the person’s rows. The newer copy of each plan wins (browser or database), and plans deleted on another device are removed.

## 5. Signing in and the members-only story

```mermaid
sequenceDiagram
  actor R as Reader
  participant UI as Page
  participant A as Supabase Auth
  participant DB as Supabase database

  R->>UI: Create account (first name, email, password, privacy box)
  UI->>A: signUp (names + time of consent in user metadata)
  A-->>R: email with a confirmation link
  R->>UI: opens the link, then signs in
  UI->>A: signInWithPassword
  A-->>UI: session (kept in localStorage)
  UI->>DB: select plans (own rows only, by RLS)
  UI->>UI: merge with the browser copy, offer to move guest plans in
  R->>UI: opens About us (/story)
  UI->>DB: select members_content (story.en or story.de, family-photo)
  Note over DB: readable only with a signed-in session,<br/>visitors get the short "About me" from the page itself
  DB-->>UI: full story and photo
```

Forgot your password sends a reset link (Supabase email); opening it signs the reader in for a moment and shows a “choose a new password” box. Show-password eye buttons sit beside every password box.

## 6. Groups and accountability partners

Everyone keeps their own plan. Each signed-in reader publishes a small numbers-only summary of the plan they share to `progress`; groups and partners read only those summaries.

```mermaid
sequenceDiagram
  actor L as Leader
  participant DB as Supabase database
  actor M as New member

  L->>DB: rpc create_group(name)
  DB-->>L: group id + 8-letter code (leader row added)
  L-->>M: shares theorabible.com/?join=CODE (WhatsApp, email…)
  M->>M: opens link, code kept in brp.pending while signing in
  M->>DB: rpc peek_group(code) → name, member count
  M->>M: "Join this group?" → Join
  M->>DB: rpc join_group(code)
  M->>DB: upsert progress (name, plan name, day counts)
  L->>DB: select groups, group_members, progress
  Note over DB: RLS: members see their groups and each other's summaries,<br/>never plans, readings or email
```

Partner links work the same way with `create_partner_invite`, `peek_partner` and `accept_partner_invite`; a link works once, expires after 14 days, and can’t be accepted by the person who made it.

## 7. Data

```mermaid
erDiagram
  AUTH_USERS ||--o{ PLANS : "owns (deleted together)"
  AUTH_USERS {
    uuid id PK
    text email
    json user_metadata "first_name, last_name, privacy_accepted"
  }
  PLANS {
    uuid user_id PK "= auth.uid()"
    text id PK "plan id"
    jsonb data "whole plan: settings, portions, ticks, skips"
    timestamptz updated_at
  }
  AUTH_USERS ||--o| PROGRESS : "publishes summary"
  PROGRESS {
    uuid user_id PK
    text display_name
    text plan_name
    jsonb data "totals + due/done per recent day"
  }
  AUTH_USERS ||--o{ GROUPS : "owns"
  GROUPS ||--o{ GROUP_MEMBERS : "has"
  AUTH_USERS ||--o{ GROUP_MEMBERS : "is in"
  GROUPS {
    uuid id PK
    text name
    text code "8-letter invite code"
    uuid owner FK
  }
  GROUP_MEMBERS {
    uuid group_id PK
    uuid user_id PK
    text role "leader or member"
  }
  AUTH_USERS ||--o{ PARTNERS : "pairs (a < b)"
  PARTNERS {
    uuid a PK
    uuid b PK
  }
  AUTH_USERS ||--o{ PARTNER_INVITES : "creates"
  PARTNER_INVITES {
    text code PK
    uuid owner FK
    timestamptz expires_at "14 days"
  }
  AUTH_USERS ||--o{ FEEDBACK : "may send"
  FEEDBACK {
    uuid id PK
    uuid user_id "set when signed in, cleared on account delete"
    text name "optional"
    text email "optional"
    text topic "feedback, idea, problem, question, other"
    text message "3 to 2000 characters"
    text page
    text_array attachments "up to 3 paths in storage bucket feedback"
  }
  MEMBERS_CONTENT {
    text key PK "story.en, story.de, family-photo"
    text body "HTML or data URL"
  }
  HEARTBEAT {
    int id PK "always 1"
    timestamptz beat_at
    bigint beats
  }
```

`members_content` and `heartbeat` stand alone. The rows of `members_content` are added by the owner in the Supabase SQL editor from a private file and are never committed (the repository is public).

Row Level Security rules allow each signed-in person to read, add, change and delete only rows where `user_id` is their own id. Progress summaries are readable by the person, their group members and their partners only. Groups, memberships and partnerships are created only through database functions that check the invite code. Feedback can be added by anyone and read by no one through the website; attachments go to the private storage bucket `feedback` (upload only). `members_content` is readable by any signed-in reader and by no visitor. `keep_alive()` is the only thing visitors may call. Anonymous visitors have no other access. Every one of these rules is checked on a real Postgres by `tests/database/run.sh` (section 9). The function `delete_my_account()` deletes the caller’s user, and the plans go with it. The full setup is in [`supabase/schema.sql`](../supabase/schema.sql) and [`supabase/members-content.sql`](../supabase/members-content.sql), and the plan JSON is described in the [design document](DESIGN.md#5-data-model).

**Browser storage keys**

| Key | Holds |
|---|---|
| `brp.u.<user id>` | Copy of the signed-in person’s plans |
| `brp.u.<user id>.cur` / `.sy` | Open plan; plans already saved online |
| `brp.plans`, `brp.plans.cur` | Plans made without an account |
| `brp.guest` | Using without an account |
| `brp.form` | Last builder settings |
| `brp.pick` | Plan card picked on the start page before signing in |
| `brp.pending` | Group or partner invite code waiting for sign-in |
| `brp.lang` | English or German |
| `brp.theme`, `brp.theme.auto` | Colour theme and light/dark; colours of the last plan for “Match my plan” |
| `brp.prog` | Progress pictures: animated, still or hidden |
| `brp.mywpm` | Reading speed from the speed test |
| `brp.angelOff`, `brp.angelDay`, `brp.angelRecent` | Theora hidden; day of the last greeting; verses shown lately |
| `brp.giveFirst`, `brp.giveLast`, `brp.giveNever` | Giving pop-up: shown once, last shown, never again |
| `sb-zexpezpcexmlfkikbyjl-auth-token` | Supabase sign-in session |

## 8. Deployment and checks

```mermaid
flowchart LR
  dev["Changes<br/>(source/ files)"] --> build["python3 source/build.py<br/>→ index.html"]
  build --> branch["branch + pull request"]
  branch --> ci["GitHub Actions: Tests<br/>Playwright (computer + phone)<br/>+ database rules on Postgres"]
  branch --> preview["Cloudflare preview<br/>&lt;branch&gt;.theos-bible-plan.pages.dev"]
  ci --> merge["merge to main"]
  preview --> merge
  merge --> cf["Cloudflare Pages<br/>publishes the repository root<br/>(no build step)"]
  cf --> site(["theorabible.com"])
  cron["GitHub Actions: Keep database awake<br/>daily 05:17 UTC"] --> sb[("Supabase keep_alive()")]
```

Security headers and caching are in [`_headers`](../_headers). Setup steps, URL settings and backups are in [Operations](OPERATIONS.md).

## 9. How it is tested

```mermaid
flowchart TB
  subgraph local["Runs on any computer and on every pull request"]
    pw["Playwright browser tests<br/>tests/*.spec.mjs<br/>Chrome computer + Pixel 7 phone"]
    srv["tests/server.mjs<br/>serves the site like Cloudflare"]
    fake["tests/fake-supabase.mjs<br/>stand-in for Supabase in memory:<br/>accounts, plans, groups, partners,<br/>contact messages, file uploads"]
    pg["tests/database/run.sh<br/>throw-away Postgres + Supabase shim<br/>runs supabase/*.sql, checks every privacy rule"]
  end
  subgraph live["Only when asked (LIVE_URL=…)"]
    lv["tests/live.spec.mjs<br/>read-only checks of theorabible.com<br/>and the real database's refusals"]
  end
  pw --> srv
  pw --> fake
```

The browser tests never reach the real database: every call to Supabase is answered by the stand-in, which follows the same rules as `supabase/schema.sql`. Those rules themselves are checked separately on a real Postgres. See [tests/README.md](../tests/README.md) and [tests/TEST-CASES.md](../tests/TEST-CASES.md).

## 10. Why this shape

- **No server of our own:** nothing to run, patch or pay for. Supabase and Cloudflare Pages free plans cover a church easily; Cloudflare has no visitor or bandwidth limit for static files.
- **Engine in the browser:** plans build in a fraction of a second and the preview updates as you type. The same engine will work inside phone apps later.
- **One JSON row per plan:** saving and loading a plan is one request, editing and re-planning are simple, and a backup file is the same JSON.
- **Browser copy first:** ticks never wait for the network.
- **Everything from our own site:** fonts and libraries are not loaded from Google or CDNs, which keeps EU privacy simple.
