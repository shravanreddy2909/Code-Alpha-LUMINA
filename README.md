# Lumina Translation App

This vanilla HTML/CSS/JavaScript app translates text with Gemini through a Supabase Edge Function. Gemini credentials stay server-side in Supabase Edge Function Secrets. Signup and sign-in are separate pages: `signup.html` collects a username, email, and password; `login.html` accepts email and password. Supabase generates a unique user ID for each account, and translation history is saved privately to that account. The translator at `index.html` requires a signed-in user and redirects to login when no session exists.

## Configure the API key

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. In the Supabase project, open **Edge Functions → Secrets**. Add `GEMINI_API_KEY` with the Gemini key. Never put it in a browser JavaScript file or paste it into chat. Remove the old `SARVAM_API_KEY` secret when you no longer need it.
3. Keep `supabase-config.js` in the project root with only the Supabase URL and publishable key. For a fresh checkout, copy `supabase-config.example.js` to `supabase-config.js` and fill in those public settings.
4. For the requested no-confirmation signup flow, turn off **Confirm email** under Supabase **Authentication → Sign-in / Providers → Email**. This lets a new account sign in without proving that it owns the email address. For email links such as password recovery, allow the app origin under **Authentication → URL Configuration → Redirect URLs**. For local development add `http://localhost:8000/**`; set the Site URL to the deployed app origin when publishing.

## Deploy and run

The `lumina-translate` Edge Function is deployed to project `dptbvlvvetugxldlrqds` with JWT verification enabled. The frontend passes the signed-in user's access token. To deploy code changes, deploy `supabase/functions/lumina-translate/index.ts` as `lumina-translate` with JWT verification enabled.

The `translations` table schema is in `supabase/migrations/20261219124005_create_user_translations.sql`. Row Level Security is enabled, and read, insert, and delete policies compare each row's `user_id` with `auth.uid()`. Passwords are handled by Supabase Auth; the app never stores or displays them. The account's UUID is shown after sign-in. Usernames are display names only; account isolation uses the immutable Supabase user ID.

## Current limitations and planned features

**Document importing is not working in the current version.** Treat the Document option and import button as unavailable; importing a file may fail or may not produce a translation. This feature is planned for a future update. The planned feature is to select a document, extract its text, and translate it while keeping the original file on the user's device. Potential formats include `.txt`, `.md`, `.docx`, and text-based `.pdf`; scanned PDFs would require OCR support.

Image translation is also not available yet and is planned for future development.

Run a local web server from this folder, for example:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000/login.html` to sign in or `http://localhost:8000/signup.html` to create an account. After authentication, Lumina opens `index.html`.

`config.js` and `supabase-config.js` are Git-ignored. The old `config.js` has been removed; `index.html` only loads `supabase-config.js`. Never commit keys. Translation history stays in the user's Supabase account, not shared browser storage.

Text translation is implemented. Document import and image translation are future features and are not currently supported.
