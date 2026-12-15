# Turn on accounts, cloud saves and files (Supabase)

The app works without this as a guest, saving in the browser. These steps add sign-up and login, save each person's map and check-ins to their account, and add private file storage. About 10 minutes, free tier is enough.

| Step | Where in Supabase | What to do |
|---|---|---|
| 1 | supabase.com | Create a new project. Note the region and the database password. |
| 2 | SQL Editor > New query | Paste all of [`schema.sql`](schema.sql) and press Run. It creates the tables, the row-level security rules, and the private `lifepath-files` bucket. It is safe to run again. |
| 3 | Authentication > URL Configuration | Set **Site URL** to `https://smtypradhan.github.io/projects/life-path-constellation/demos/` and add the same address under **Redirect URLs**. Confirmation and password-reset emails send people back here. |
| 4 | Authentication > Sign In / Providers > Email | Keep **Confirm email** on (recommended). Optional: under Emails, add your own SMTP sender; the built-in sender is rate limited and meant for testing. |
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
- Guests: saved in the browser, as before.
- First sign-in: the browser's map becomes the account's map. If the account already has a different map, the app asks which to keep (Escape keeps the account's).
- Signed in: every change saves to the browser and, within a second, to the account. Returning to the tab pulls changes made on another device. If two devices edit at once, the last save wins.
- Sign out: the browser's copy is cleared, so a shared computer doesn't keep your entries.

## Run it on Vercel

The app is one static page, so Vercel serves it with no build step.

| Step | Where | What to do |
|---|---|---|
| 1 | vercel.com > Add New > Project | Import `smtypradhan/smtypradhan.github.io` from GitHub. |
| 2 | Configure Project | Set **Root Directory** to `projects/life-path-constellation/demos`. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Deploy. |
| 3 | Supabase > Authentication > URL Configuration | Set **Site URL** to the Vercel address (for example `https://lifepath-constellation.vercel.app/`). Under **Redirect URLs** add that address, a pattern for preview deployments that matches your preview links (for example `https://lifepath-constellation-*-<your-team-slug>.vercel.app/**`; never `https://*.vercel.app/**`, which would let any Vercel site receive sign-in links), and keep the GitHub Pages address if you still use it. |
| 4 | Optional: Vercel > Project > Settings > Domains | Add a custom domain, then add it to Supabase Redirect URLs too. |

Every push to `main` redeploys automatically, and each pull request gets its own preview link. `vercel.json` in the app folder adds basic security headers.
