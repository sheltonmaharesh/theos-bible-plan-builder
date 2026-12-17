# Theo’s Bible plan builder: architecture

How the pieces fit together. For what the planner does and why, see the [design document](DESIGN.md).

## 1. The big picture

The website is a set of plain files with no server code of its own. Everything (building plans, tracking, charts) runs in the reader’s browser. Two outside services are used: **Cloudflare Pages** serves the files, and **Supabase** handles sign-in and stores each person’s plans.

```mermaid
flowchart LR
  user(["Reader<br/>phone or computer"])

  subgraph browser["Reader's browser"]
    ui["Screens<br/>Today · Readings · Progress · My plans · Account"]
    engine["Plan engine<br/>splits readings, schedules days"]
    sync["Saving<br/>browser copy + sync queue"]
    cache[("Browser storage<br/>localStorage")]
  end

  subgraph hosting["Cloudflare Pages (static hosting)"]
    files["index.html · privacy.html<br/>bible-data.json · supabase.js · fonts"]
  end

  subgraph supabase["Supabase, Frankfurt (EU)"]
    auth["Auth<br/>accounts, email confirmation,<br/>password reset, names"]
    db[("Postgres<br/>table: plans<br/>Row Level Security")]
  end

  github[("GitHub repository<br/>theos-bible-plan-builder")]
  bg["BibleGateway<br/>(passage links)"]

  user --> ui
  ui <--> engine
  ui <--> sync
  sync <--> cache
  hosting -- "page and data files" --> browser
  sync -- "sign in / sign up" --> auth
  sync -- "read and save plans" --> db
  github -- "every push deploys" --> hosting
  ui -.->|"Read links"| bg
```

## 2. Inside the page

`index.html` is built from three source files (see [`source/`](../source)):

| File | Role |
|---|---|
| `template.html` | The page: layout, styles, all screens (sign-in, builder, tracker, My plans, Account, dialogs) |
| `engine.js` | The plan engine: Bible index, reading orders, splitting into pieces, choosing day boundaries, re-planning, labels |
| `app.js` | The app: screens and buttons, progress and charts, skip and catch-up, edit, backups, accounts and saving |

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

## 5. Data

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
    text topic
    text message
  }
```

Row Level Security rules allow each signed-in person to read, add, change and delete only rows where `user_id` is their own id. Progress summaries are readable by the person, their group members and their partners only. Groups, memberships and partnerships are created only through database functions that check the invite code. Feedback can be added by anyone and read by no one through the website. Anonymous visitors have no access. The function `delete_my_account()` deletes the caller’s user, and the plans go with it. The full setup is in [`supabase/schema.sql`](../supabase/schema.sql), and the plan JSON is described in the [design document](DESIGN.md#5-data-model).

**Browser storage keys**

| Key | Holds |
|---|---|
| `brp.u.<user id>` | Copy of the signed-in person’s plans |
| `brp.u.<user id>.cur` / `.sy` | Open plan; plans already saved online |
| `brp.plans`, `brp.plans.cur` | Plans made without an account |
| `brp.form` | Last builder settings |
| `brp.guest` | Using without an account |
| `sb-…-auth-token` | Supabase sign-in session |

## 6. Deployment

```mermaid
flowchart LR
  dev["Changes<br/>(source/ files)"] --> build["python3 source/build.py<br/>→ index.html"]
  build --> push["git push to main"]
  push --> gh[("GitHub")]
  gh --> nl["Cloudflare Pages<br/>publishes the repository root<br/>(no build step)"]
  nl --> site(["theos-bible-plan.pages.dev"])
```

Security headers and caching are in [`_headers`](../_headers). Setup steps, URL settings and backups are in [Operations](OPERATIONS.md).

## 7. Why this shape

- **No server of our own:** nothing to run, patch or pay for. Supabase and Cloudflare Pages free plans cover a church easily; Cloudflare has no visitor or bandwidth limit for static files.
- **Engine in the browser:** plans build in a fraction of a second and the preview updates as you type. The same engine will work inside phone apps later.
- **One JSON row per plan:** saving and loading a plan is one request, editing and re-planning are simple, and a backup file is the same JSON.
- **Browser copy first:** ticks never wait for the network.
- **Everything from our own site:** fonts and libraries are not loaded from Google or CDNs, which keeps EU privacy simple.
