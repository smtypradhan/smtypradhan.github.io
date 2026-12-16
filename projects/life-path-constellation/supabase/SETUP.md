# Turn on accounts, cloud saves and files (Supabase)

With Supabase set up, the app opens only for people who sign up: each person's map, check-ins, journal and files are saved to their account and stay private to them. (A copy with no Supabase project runs as a guest app that saves in the browser.) About 10 minutes, free tier is enough.

| Step | Where in Supabase | What to do |
|---|---|---|
| 1 | supabase.com | Create a new project. Note the region and the database password. |
| 2 | SQL Editor > New query | Paste all of [`schema.sql`](schema.sql) and press Run. It creates the tables, the row-level security rules, and the private `lifepath-files` bucket. It is safe to run again. |
| 3 | Authentication > URL Configuration | Set **Site URL** to the app's address (the Vercel address, see [Run it on Vercel](#run-it-on-vercel)) and add it under **Redirect URLs**. Confirmation and password-reset emails send people back here. |
| 4 | Authentication > Sign In / Providers > Email | Keep **Confirm email** on (recommended), and set up your own email sender: see [Sign-up emails for the beta](#sign-up-emails-for-the-beta). |
| 5 | Project Settings > API Keys | Copy the **Project URL** and the **Publishable key** (`sb_publishable_…`, or the legacy `anon` key). Never use the secret or `service_role` key in the page. |
| 6 | `demos/index.html` | Paste them into `SUPABASE_URL` and `SUPABASE_KEY` near the top of the script, commit, and push. |

## What gets stored

| Table or bucket | Holds | Who can reach it |
|---|---|---|
| `profiles` | Display name, made automatically at sign-up | Only that person |
| `life_maps` | The whole map as JSON: pillars, goals, virtues, weekly focus, intention, check-ins and virtue reflections | Only that person |
| `user_files` | File name, size, type, optional goal and note | Only that person |
| `lifepath-files` (private bucket) | The files themselves, in a folder named by the user's id, 10 MB max, images, PDFs, text, Markdown and audio | Only that person, through links that expire after 5 minutes |

Visitors who aren't signed in can't read or write any of it: the tables grant nothing to `anon`, and every policy checks `auth.uid()`.

## How syncing behaves
- First sign-in: the browser's map becomes the account's map. If the account already has a different map, the app asks which to keep (Escape keeps the account's).
- Signed in: every change saves to the browser and, within a second, to the account. Returning to the tab pulls changes made on another device. If two devices edit at once, the last save wins.
- Sign out: the browser's copy is cleared, so a shared computer doesn't keep your entries.

## Run it on Vercel

Vercel is the app's home. The app is one static page, so Vercel serves it with no build step. The same page stays published on GitHub Pages, where it forwards visitors to Vercel.

| Step | Where | What to do |
|---|---|---|
| 1 | vercel.com > Add New > Project | Import `smtypradhan/smtypradhan.github.io` from GitHub. |
| 2 | Configure Project | Set **Root Directory** to `projects/life-path-constellation/demos`. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Deploy, and note the address (for example `https://lifepath-constellation.vercel.app/`). |
| 3 | Supabase > Authentication > URL Configuration | Set **Site URL** to the Vercel address. Under **Redirect URLs** add that address and a pattern for preview deployments that matches your preview links (for example `https://lifepath-constellation-*-<your-team-slug>.vercel.app/**`; never `https://*.vercel.app/**`, which would let any Vercel site receive sign-in links). Remove the GitHub Pages address once forwarding is on. |
| 4 | `demos/index.html` | Set `APP_URL` near the top of the page to the Vercel address, ending in `/`. Commit and push. The GitHub Pages copy then forwards to Vercel, keeping `?src=` and `#signup`, so old links and QR codes keep counting sign-ups. |
| 5 | QR code | Make the sign-up QR code point to `<Vercel address>?src=hackathon#signup` (change `hackathon` for each event or channel). |
| 6 | Optional: Vercel > Project > Settings > Domains | Add a custom domain, then add it to Supabase Redirect URLs and `APP_URL` too. |

Every push to `main` redeploys automatically, and each pull request gets its own preview link. `vercel.json` in the app folder adds basic security headers.

## Sign-up emails for the beta

**Confirm email** sends every new person a link. Supabase's built-in sender is meant for testing and is heavily limited, so set up your own before an event:

| Step | Where in Supabase | What to do |
|---|---|---|
| 1 | Authentication > Emails > SMTP Settings | Turn on custom SMTP. Gmail: host `smtp.gmail.com`, port `465`, username and sender = your Gmail address, password = a Google app password. Resend (needs your own domain): host `smtp.resend.com`, port `465`, username `resend`, password = Resend API key, sender on your verified domain. |
| 2 | Authentication > Rate Limits | Raise the emails-per-hour limit (for example to 100) so a room scanning the QR code at once isn't held up. |
| 3 | Authentication > Emails > Templates > Confirm signup | Optional: a friendly subject such as "Confirm your Lifepath account". |
| 4 | The app | Sign up with a second address of yours and check the email arrives and its link opens the app. |

## Track beta members and sign-ups

[`beta-tracking.sql`](beta-tracking.sql) adds three read-only views in a private `beta` schema. Run it once in **SQL Editor** after `schema.sql`; it is safe to run again.

| View | Shows |
|---|---|
| `beta.members` | Every account, newest first: email, name, sign-up source, joined, confirmed, last sign-in, last save, stage, goals and goals done, check-ins, journal entries, files |
| `beta.signups_by_day` | New accounts per day, with how many confirmed, logged in, became active and checked in |
| `beta.signups_by_source` | The same per source, with percentages, so you can compare events and channels |

**Stages**, furthest step reached: `signed_up` (email not confirmed) → `confirmed` (never opened the app) → `logged_in` → `active` (ticked a goal or wrote a journal entry) → `checked_in` (saved a weekly check-in).

**Where to see them:** Table Editor, then pick the `beta` schema in the menu at the top left. Or in SQL Editor, for example `select * from beta.signups_by_source;`. Table Editor can also export a view as CSV.

**Source:** a sign-up link with `?src=hackathon` (any letters, numbers or dashes, up to 32) records that word on the account. Links without it count as `direct`.

**Privacy:** the `beta` schema isn't exposed through the API and grants nothing to visitors or signed-in app users, so only people with access to your Supabase dashboard can read it. Leave `beta` out of Project Settings > API > Exposed schemas.
