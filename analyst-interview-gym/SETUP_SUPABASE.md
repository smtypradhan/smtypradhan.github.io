# Supabase setup

Project: `analyst-gym` (ref `jdaxcfdksjwpufzwhtnc`). Tables, row level security and `delete_my_account()` are already applied. `supabase/schema.sql` is the same SQL for reference or a fresh project.

## One manual step: auth URLs (Supabase dashboard, Authentication, URL Configuration)
- Site URL: `https://smtypradhan.github.io/analyst-interview-gym/` (change if your Pages URL differs)
- Redirect URLs: add the same URL, plus `http://localhost:8000/` for local testing.
Without this, magic links send people back to localhost.

## Optional: Google and GitHub buttons
Email-link sign-in works without these. To add them, create the credentials yourself and paste them into Supabase (Authentication, Providers). Never share the secrets in chat or commit them.
- Callback URL for both: `https://jdaxcfdksjwpufzwhtnc.supabase.co/auth/v1/callback`
- GitHub: Settings, Developer settings, OAuth Apps, New. Homepage URL is your Pages URL. Copy the Client ID, generate a Client Secret.
- Google: Google Cloud Console, APIs and Services, Credentials, Create OAuth client ID (Web application), add the callback URL as an authorized redirect URI. You may need to set up the consent screen first.
- Then set `oauth: ["google", "github"]` in `config.js` (list only the ones you enabled).
- Authentication, Email templates: add `{{ .Token }}` to the Magic Link template if you want a 6-digit code option for shared devices.
- Free-tier projects can pause after a period of inactivity. Check the current terms in your dashboard, and open the app weekly or upgrade if that matters.

## Keys
`config.js` holds the project URL and the public anon key. These are meant to be public; row level security protects the data. Never put a service_role key in this repo.

## What is stored
Email, quiz and game attempts, checklist ticks, optional coach-session notes, weekly reviews, and a weekly goal. People can export or delete everything from the Weekly tab.
