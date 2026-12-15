# Google Authentication Credentials Setup Guide (`AUTH.md`)

This guide provides step-by-step instructions for setting up **Google Login** credentials in Google Cloud Console and configuring environment variables for **Shubh's Botanical Store**.

> **Current Project Status Note:**  
> The active backend in this repository is **Node.js + Express + MySQL** (`routes/authRoutes.js`, `middleware/auth.js`), which currently implements email/password registration and login with `scrypt` hashing and JWT (`JWT_SECRET`) on `http://localhost:5000` (and `https://shubhs-botanical-store.vercel.app`). Google OAuth (`GOOGLE_CLIENT_ID`) is not yet wired into `routes/authRoutes.js` or `login.html`, and no Django backend has been built yet (only planned in `API_ENDPOINTS.md`). Follow this guide to prepare your Google Cloud credentials for local testing first, before deploying to GitHub and Vercel.

---

## A. Google Cloud Console Setup

Official Google documentation: [Google Identity — Setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)

1. Open [https://console.cloud.google.com/](https://console.cloud.google.com/).
2. Sign in using your Google account.
3. Click the project selector dropdown at the top left and click **New Project** (or select an existing project). Give it a clear name such as `Shubhs Botanical Store` and click **Create**.
4. In the left navigation menu, go to **Google Auth Platform** (or **APIs & Services → OAuth consent screen**).
5. Configure the **OAuth consent screen** and application branding:
   - Choose **External** as the User Type (unless you have a Google Workspace organization).
   - Enter **App name**: `Shubh's Botanical Atelier`.
   - Select your **User support email** and enter your **Developer contact email**.
   - Click **Save and Continue**.
6. Configure **Audience / Test Users**:
   - While your app is in **Testing** mode, add your own Gmail address(es) under **Test users** so you can sign in during localhost testing.
7. In the Google Auth Platform menu, navigate to **Clients** (or **APIs & Services → Credentials**).
8. Click **+ Create Client** (or **+ Create Credentials → OAuth client ID**).
9. Select **Web application** as the **Application type** and give it a name (e.g., `Shubh's Botanical Store Web`).
10. Under **Authorized JavaScript origins**, add your local and production frontend URLs (see Section C).
11. Under **Authorized redirect URIs**, leave empty if using Google Identity Services ID-token popup/One-Tap flow, or add your backend callback URL only if you later implement a server-side OAuth code flow.
12. Click **Create** / **Save** and copy your **Client ID** (and **Client Secret** if needed).

---

## B. Credentials Required

| Credential | Purpose | Where to Obtain | Mandatory? |
|---|---|---|---|
| `GOOGLE_CLIENT_ID` | Identifies your web application to Google | Google Cloud Console → Clients → OAuth 2.0 Client ID | **Mandatory** for Google Login |
| `GOOGLE_CLIENT_SECRET` | Server-side OAuth secret (only needed if using Authorization Code flow) | Google Cloud Console → Clients → OAuth 2.0 Client ID | **Optional** (not needed for client-side ID Token verification) |
| `JWT_SECRET` | Signs and verifies JWT session tokens in Express (`middleware/auth.js`) | Generate securely (32+ random characters) | **Mandatory** |
| `DJANGO_SECRET_KEY` | Django application cryptographic signing key (if migrating to Django later) | Generate securely (50+ random characters) | **Optional** (only for Django) |
| `DB_NAME` | MySQL database name (`online_shopping` locally, `railway` on Railway) | Local MySQL / Railway | **Mandatory** |
| `DB_USER` | MySQL username | Local MySQL / Railway | **Mandatory** |
| `DB_PASSWORD` | MySQL password | Local MySQL / Railway | **Mandatory** |
| `DB_HOST` | MySQL hostname (`127.0.0.1` locally) | Local MySQL / Railway | **Mandatory** |
| `DB_PORT` | MySQL port (`3306` locally) | Local MySQL / Railway | **Mandatory** |

---

## C. Google OAuth Configuration

### What These Fields Mean
- **Authorized JavaScript origins:** The exact protocol + domain + port where your frontend HTML/JS runs and loads the Google Sign-In button (no trailing slash, no path).
- **Authorized redirect URIs:** The exact URL Google redirects back to after login when using a server-side Authorization Code OAuth flow (not used by Google's JavaScript ID-token popup flow).

### Localhost vs. Production Examples
*Note: These are examples—your entries must match the exact URLs your app runs on.*

- **Current Project Localhost (Express serving frontend + API on port 5000):**
  - Authorized JavaScript origin: `http://localhost:5000`
- **If using a separate Vite/React dev server + Django backend:**
  - Development frontend origin: `http://localhost:5173`
  - Development backend: `http://localhost:8000`
- **Production Examples:**
  - Current Vercel deployment: `https://shubhs-botanical-store.vercel.app`
  - Custom domain frontend example: `https://your-domain.com`
  - Custom domain backend example: `https://api.your-domain.com`

### Resolving Origin & Redirect Mismatches
- **`origin_mismatch`:** The URL in your browser's address bar (e.g. `http://127.0.0.1:5000` vs `http://localhost:5000`) does not exactly match **Authorized JavaScript origins**. Always use `http://localhost:5000` if that is what you registered, and omit any trailing `/`.
- **`redirect_uri_mismatch`:** Only occurs in server-side redirect flows when the `redirect_uri` sent by the app does not character-for-character match **Authorized redirect URIs** in Google Cloud Console.

---

## D. Configure the `.env` File

1. Locate `.env` in the project root: `OnlineShoppingSystem/.env` (use [`.env.example`](.env.example) as your template).
2. Replace placeholder values with your own credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=online_shopping
DB_SSL=false

JWT_SECRET=replace_with_a_long_random_secret_at_least_32_chars
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=
```

3. **Formatting rules:**
   - Do **not** add spaces around `=` (`KEY=value`).
   - Avoid unnecessary quotes around values unless a password contains spaces.
4. **Keep `.env` out of GitHub:**
   - `.env` is already listed in `.gitignore`. Never commit `.env` or paste real secrets into `AUTH.md` or `.env.example`.
5. **Separate environments:**
   - Use local values in `OnlineShoppingSystem/.env` for `http://localhost:5000`.
   - Set production values in **Vercel → Project Settings → Environment Variables**.
6. **Restart after changes:**
   - Environment variables are loaded at startup. Stop (`Ctrl + C`) and restart your Node.js server (or Django server, if using Django later) whenever you edit `.env`.

---

## E. Google Login Activation Checklist

- [ ] Google Cloud project created.
- [ ] Google Auth Platform configured.
- [ ] OAuth consent screen configured.
- [ ] Test users added if required.
- [ ] OAuth Client ID generated.
- [ ] Authorized JavaScript origins configured (`http://localhost:5000` and production URL).
- [ ] Redirect URIs configured if required.
- [ ] `GOOGLE_CLIENT_ID` added to `.env`.
- [ ] `GOOGLE_CLIENT_SECRET` added if required.
- [ ] MySQL credentials configured.
- [ ] Database connectivity verified.
- [ ] Google Login tested on localhost (`http://localhost:5000`).
- [ ] Google Login tested on production domain.
- [ ] Application JWT authentication verified.

---

## F. Troubleshooting

| Error / Issue | Cause & Solution |
|---|---|
| **Error 400: `redirect_uri_mismatch`** | The `redirect_uri` in your request does not match **Authorized redirect URIs** in Google Cloud Console. Check `http` vs `https`, port numbers, and trailing slashes. |
| **Error 403: `access_denied`** | User cancelled consent, or the app is in **Testing** mode and the user's Google account is not in **Test users**. |
| **Invalid Google Client ID** | `GOOGLE_CLIENT_ID` in `.env` has a typo, extra quotes, or belongs to a different Google Cloud project. |
| **OAuth consent screen not configured** | Complete the **OAuth consent screen** branding and support email before creating or using OAuth clients. |
| **App in testing mode / User not added as test user** | Add the Google email you are testing with under **Google Auth Platform → Audience → Test users** (or publish the app). |
| **Invalid or expired Google ID token** | Google ID tokens expire after ~1 hour, or the server clock is skewed. Request a fresh sign-in token from the frontend. |
| **CORS errors** | Ensure your frontend origin is allowed by the backend CORS policy and listed in **Authorized JavaScript origins**. |
| **Database connection errors** | Verify `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `DB_SSL` in `.env`, and ensure MySQL is running. |
| **JWT authentication failures** | Ensure `JWT_SECRET` is set and consistent, and clear old tokens from `localStorage` (`Sign out` and sign back in). |

---

## G. Credentials I Need to Configure Manually

| Credential | `.env` Variable Name | Where to Obtain | Mandatory |
|---|---|---|---|
| Google OAuth Client ID | `GOOGLE_CLIENT_ID` | [Google Cloud Console](https://console.cloud.google.com/) → Google Auth Platform → Clients | **Yes** (for Google Login) |
| Google OAuth Client Secret | `GOOGLE_CLIENT_SECRET` | [Google Cloud Console](https://console.cloud.google.com/) → Google Auth Platform → Clients | **No** (only for server-side code flow) |
| Express JWT Signing Secret | `JWT_SECRET` | Generate a random 32+ character string | **Yes** |
| Django Secret Key | `DJANGO_SECRET_KEY` | Generate a random 50+ character string | **No** (only if building Django later) |
| MySQL Database Name | `DB_NAME` | Local MySQL (`online_shopping`) / Railway (`railway`) | **Yes** |
| MySQL Username | `DB_USER` | Local MySQL / Railway Variables | **Yes** |
| MySQL Password | `DB_PASSWORD` | Local MySQL / Railway Variables | **Yes** |
| MySQL Host | `DB_HOST` | `127.0.0.1` (local) / Railway TCP Proxy | **Yes** |
| MySQL Port | `DB_PORT` | `3306` (local) / Railway TCP Proxy port | **Yes** |
