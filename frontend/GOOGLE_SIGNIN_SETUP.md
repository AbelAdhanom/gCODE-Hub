# Google Sign-In setup for gCODE-Hub

The project now uses **Google Identity Services** and Google's official rendered Sign in with Google button/logo. This means users can choose their normal Google account in Google's own account-selection popup.

## 1. Create the Google Web Client ID

In Google Cloud Console:

1. Create/select your Google Cloud project.
2. Configure the OAuth consent screen / Google Auth Platform if prompted.
3. Create an OAuth 2.0 Client ID with application type **Web application**.
4. Add this Authorized JavaScript origin for local development:

   `http://localhost:5173`

5. Copy the Web Client ID. It normally looks like:

   `123456789012-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.apps.googleusercontent.com`

## 2. Put it in `.env`

Open `frontend/.env` and replace:

`VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID`

with your real client ID:

`VITE_GOOGLE_CLIENT_ID=123456789012-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.apps.googleusercontent.com`

## 3. Restart Vite

Environment variables are read when Vite starts, so stop the server and run:

`npm run dev`

Then open:

`http://localhost:5173`

## Important security note

The Google **Client ID is public by design** and can be included in a frontend. Never put a Google OAuth client secret in `.env` or in React code.

For this frontend-only/mock project, the Google ID token is decoded in the browser to obtain the user's name/email. A production application should send the ID token to a backend and verify it server-side before creating a session.
