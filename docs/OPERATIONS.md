# Theo’s Bible plan builder: setup and operations

How to set the site up, keep it running, update it and back it up.

## 1. One-time setup

### Supabase (accounts and database)

1. Create a project at supabase.com in the region **Central EU (Frankfurt)**. Turn on “Enable Data API” and “Enable RLS on new tables automatically”. Keep the database password in a password manager.
2. **SQL Editor → New query**: paste [`supabase/schema.sql`](../supabase/schema.sql) and click **Run**. It should say “Success. No rows returned”. (If you set up an earlier version, run only the new parts: the *Contact & feedback* block and the *Groups and accountability partners* block.)
   Then run [`supabase/members-content.sql`](../supabase/members-content.sql) the same way (the table for the members-only “Why I built this” story), and after it the private `members-story.sql` that holds the story text and photo (kept outside this public repository). Check it worked: `npm run test:live` in `tests/` includes LV-07, which fails while the table is missing.
3. **Authentication → URL Configuration**:
   - **Site URL**: the website address, `https://theorabible.com`
   - **Redirect URLs**: add `https://theorabible.com/**` (and keep `https://theos-bible-plan.pages.dev/**` so sign-ins on the old address and branch previews still work)
   Without this, the confirm-email and reset-password links go to `localhost:3000`.
4. The website uses only the **Project URL** and the **publishable key**. Both are in `source/app.js` (`SB_URL`, `SB_KEY`) and are safe to be public. **Never** put the secret / service_role key or the database password in the website or the repository.

### Cloudflare Pages (website)

The site is plain files with no build step, so it is served free by Cloudflare Pages (unlimited visitors and bandwidth, up to 500 publishes a month).

1. Sign up at cloudflare.com.
2. **Workers & Pages → Create → Pages → Import an existing Git repository → GitHub →** `theos-bible-plan-builder`.
3. Project name: e.g. `theos-bible-plan` (gives `theos-bible-plan.pages.dev`). Framework preset **None**, build command **empty**, build output directory **`/`**. Click **Save and Deploy**.
4. Security headers and caching come from the [`_headers`](../_headers) file.
5. Update the Supabase **URL Configuration** to the new address (section above).
6. Custom domain: the site's address is **theorabible.com** (registered at Cloudflare). It is added under the Pages project → **Custom domains** (add both `theorabible.com` and `www.theorabible.com`).

*Old address:* `theos-bible-plan.pages.dev` is shut off with a Cloudflare **Bulk Redirect** (account → Rules → Bulk Redirects) that sends every visit to theorabible.com, keeping the path and query. "Include subdomains" stays off so branch previews (`<branch>.theos-bible-plan.pages.dev`) keep working. Guests' plans saved only in a browser on the old address can no longer be opened there (browsers keep saved data per address). The page also has a small forwarding script as a fallback in case the redirect is ever removed.

## 2. Making changes

1. Edit the files in `source/`.
2. Run `python3 source/build.py` to rebuild `index.html`.
   Run the tests if you can (`cd tests && npm test`, and `npm run test:db` after a change in `supabase/`); they also run on every pull request. See [tests/README.md](../tests/README.md).
3. Commit and push to `main`. Cloudflare publishes the new version within a minute or two. Save up changes and push them together: each push is one publish.

The Bible index (`bible-data.json`) only changes if the splitting data is improved: see `source/tools/build_bible_data.py`.

## 3. Contact, feedback and giving

### Owner queries

[`supabase/admin-queries.sql`](../supabase/admin-queries.sql) has four ready queries for Supabase → SQL Editor:

1. **Totals:** accounts, plans, people active in the last 7 days, readings ticked (no names). Use this one for everyday checks.
2. **Who has signed up:** first and last name, email, sign-up date, email confirmed, last sign-in.
3. **Plans and progress per person:** plan name, % read, readings done / total, readings overdue, last ticked, finish date.
4. **Contact & feedback messages**, newest first.

Queries 2 and 3 show personal, religious data. Use them only to run and support the planner (for example when someone reports a problem), as the privacy notice promises.

### Reading messages

Messages from the **Contact & feedback** page are stored in Supabase: **Table Editor → feedback** (newest at the bottom; sort by `created_at`). Screenshots and files are in **Storage → feedback**, in a folder per message; the `attachments` column lists the file names for each message. Reply from your dedicated email address if the person left one. Delete messages, and their files in Storage, once they are handled. The website itself can only add messages, never read them.

### Showing a contact email

Once you have a dedicated address, put it in `source/app.js` → `SITE.contactEmail`, rebuild and push. It then appears on the Contact page. Your personal address is not shown anywhere.

### Turning on giving

Fill in `SITE.give` in `source/app.js`, rebuild and push:

| Setting | Example | Effect |
|---|---|---|
| `link` | your PayPal, Stripe Payment Link, Ko-fi or church giving page | “Give online” button |
| `linkLabel` | `Give with card or PayPal` | Text on that button |
| `holder`, `iban`, `bic` | account name, IBAN, BIC (optional) | Bank transfer details and a QR code for banking apps |
| `reference` | `Theo’s Bible plan builder` | Payment reference |
| `askAfterReadings`, `askEveryDays` | `7`, `30` | When the gentle pop-up appears |

Use an account meant for this, such as a church account, not a personal one. Gifts to a private person are not tax-deductible, and receiving regular donations may have tax or legal duties; check this before going live.

## 4. Backups

### What each reader can do

| Button | Where | Result |
|---|---|---|
| **Download backup** | Readings section of a plan | A `.json` file of that plan in the Downloads folder |
| **Download all my data** | Account | One `.json` file with name, email and all plans |
| **Copy backup** | Readings section | Backup text on the clipboard, to paste into a note or email |
| **Download CSV** | Readings section | The plan as a spreadsheet |
| **Restore from a backup** | My plans, Readings, or the first screen | Choose a backup file or paste the text |

Readers with an account don’t need backups for normal use: every change is stored in the database. Readers without an account should download a backup now and then, because clearing the browser’s site data, private windows, or Safari’s automatic clean-up can erase browser storage.

### What the owner should do

The Supabase **free plan has no automatic database backups**. Export the plans table regularly, for example monthly, and before any big change:

- **Easy way:** Supabase → **Table Editor → plans → Export → Export to CSV**. Store the file somewhere private. It contains personal data, so don’t share it.
- **Full copy:** Supabase → **Database → Backups** shows what your plan includes. On a paid plan, daily backups are automatic.

To restore a single person’s plans, they can use their own backup file with **Restore from a backup**.

### Ask Theora (questions answered by an open model)

Readers who are signed in can ask Theora short questions about a reading or the Bible. The page sends the question to `/api/ask` ([`functions/api/ask.js`](../functions/api/ask.js)), a Cloudflare Pages Function that runs the open model **Llama 3.1 8B** (`@cf/meta/llama-3.1-8b-instruct-fp8-fast`, with Gemma 3 12B as a fallback) on Cloudflare Workers AI, in your own Cloudflare account. No outside AI company is involved. The model is given the KJV or Luther 1912 text of the reading ([`bible/`](../bible), public domain, made by `source/tools/build_bible_text.py`) and strict rules: short, simple answers from the Bible only, one practical step, no worldly advice. It also gets a short guide to the app (`APP_GUIDE` in ask.js) so it can explain features such as groups or "Spread over the days left"; update that guide when a feature changes. Every answer shows a note that Theora is an AI and can make mistakes.

1. **Database:** run [`supabase/ask-theora.sql`](../supabase/ask-theora.sql) in Supabase → SQL Editor (and run `supabase/admin-dashboard.sql` again so the dashboard counts Ask Theora). It sets the limits: **10 questions a day per reader, 50 for you, 300 a day for the whole site**. Change the numbers at the top of `ask_take()` and `ask_left()` and run it again.
2. **Cloudflare:** Workers & Pages → `theos-bible-plan` → **Settings → Bindings → Add → Workers AI**, variable name **`AI`**, for Production and Preview. Then publish again (any new commit, or **Deployments → Retry deployment**).
3. **Cost:** Workers AI includes 10,000 free “neurons” a day; one question uses roughly 20 to 40, so 300 a day stays free. On the free Workers plan nothing is ever charged: when the allowance is used up, Theora says to try again tomorrow. Usage: Cloudflare → **AI → Workers AI**.
4. **Switching it off:** remove the `AI` binding and publish again; the box then says Ask Theora isn’t switched on.

## 5. Keeping it running

- **Free project pause:** Supabase pauses free projects after about a week with too little activity. To stop that, a scheduled GitHub job ([`.github/workflows/keep-alive.yml`](../.github/workflows/keep-alive.yml)) calls the `keep_alive()` database function every day at 05:17 UTC ([`supabase/keep-alive.sql`](../supabase/keep-alive.sql)). It writes one row in the private `heartbeat` table, so the database sees real activity even in a quiet week.
  - **Check it:** GitHub → the repository → **Actions → Keep database awake**. Each run shows a green tick. **Run workflow** starts a test run by hand.
  - **If a run fails,** GitHub emails you. Open the project in Supabase; if it says paused, click **Resume project** (data and settings come back as they were). Supabase also emails a warning about a week before it pauses a project.
  - **GitHub turns off scheduled jobs** in a repository with no changes for 60 days, and emails you first. Click **Enable workflow** on the Actions page, or make any small change to the repository.
  - **The only guarantee** against pausing is the paid Pro plan (about $25 a month), which also adds daily backups. It’s worth it once many people depend on the planner.
- **Free plan room:** 500 MB of database, 5 GB of downloads a month and 50,000 monthly active users. A one-year plan is about 18 KB, so the database holds well over 10,000 plans. See the size under **Project Settings → Usage**.
- **Sign-up emails:** Supabase’s built-in email service sends only a few emails per hour. Before inviting many people at once, set up your own email sender under **Authentication → Emails → SMTP settings** (for example with a transactional email provider).
- **Email wording:** the confirmation and reset emails can be edited under **Authentication → Emails → Templates**, e.g. to mention “Theo’s Bible plan builder”.
- **Who signed up:** **Authentication → Users** lists accounts. You can see emails there, but never passwords.
- **Deleting someone on request:** people can delete their own account in the app. If someone asks by email, delete their user in **Authentication → Users**; their plans are removed with it.

## 6. Privacy duties (EU)

- Keep the [privacy notice](../privacy.html) accurate if anything changes (new services, new data).
- Answer data requests (they arrive through Contact & feedback) within one month.
- Delete feedback messages once they are handled.
- Keep backup exports private and delete old ones you no longer need.
- The privacy notice is a careful starting point, not legal advice. Have it checked if a church or organisation runs the site officially.


## Changing the German text

All German wording lives in `source/tools/i18n/`: `ui1.txt`, `ui2.txt`, `extra.txt` and `books.txt` hold lines of the form `English => Deutsch`; `titles.py` holds the children’s story titles; `rx.py` holds rules for sentences with numbers, dates or names. After editing, run `python3 source/tools/i18n/build_dict.py` and `python3 source/build.py`. To find English that is still untranslated, open the app in German and type `__i18nMiss` in the browser console.
