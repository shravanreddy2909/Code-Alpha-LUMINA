# Lumina Translation App

Lumina is a simple translation app made with HTML, CSS, and JavaScript. It uses Gemini through a Supabase Edge Functions.

## Main features

- Translate text between languages.
- Create an account with a username, email, and password.
- Sign in with email and password.
- Keep each user's translation history private.
- Show a unique ID for every account.

## Important files

- `signup.html` — create an account.
- `login.html` — sign in.
- `index.html` — use the translator.
- `app.js` — translator behavior.
- `auth-page.js` — signup and login behavior.
- `styles.css` — page design.
- `supabase/functions/lumina-translate/index.ts` — secure Gemini request.

## Setup

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Add the key to Supabase Edge Function Secrets with the name `GEMINI_API_KEY`.
3. Keep the Gemini key on Supabase. Do not add it to browser files or commit it to GitHub.
4. Copy `supabase-config.example.js` to `supabase-config.js` and add the Supabase URL and publishable key.
5. Turn off **Confirm email** in Supabase Authentication so users can sign in right after signup.

## Run locally

Start a web server in this folder:

```sh
python -m http.server 8000
```

Open `http://localhost:8000/signup.html` to create an account or `http://localhost:8000/login.html` to sign in. After login, the app opens at `index.html`.

## Current limits

Text translation works. Document importing and image translation are not working in this version. They are planned for a future update.

The local files `config.js` and `supabase-config.js` are ignored by Git so private or local settings are not uploaded.
