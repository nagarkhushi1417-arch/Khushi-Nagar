# Deploying LeadSparks on Hostinger

LeadSparks supports three Hostinger deployment options depending on your hosting plan.

---

## Option 1: Hostinger Node.js Web App (Recommended — Full Features)
Use this option on Hostinger Cloud, Business, or Node.js Web App plans so **Spark AI Chat (`/api/chat`)**, **Portfolio Image Upload (`/api/upload`)**, and **Server Spam Protection (`/api/spam-check`)** all work.

### 1. Upload Project Files (or Connect GitHub)
- Ensure `package.json`, `server.ts`, `firebase-applet-config.json`, `src/`, `public/`, and `index.html` are at the **root** of your uploaded project (do **not** upload `node_modules/`).

### 2. Configure Hostinger hPanel Build & Start Settings
- **Node.js Version:** Select **20.x** or **22.x** (22.x recommended)
- **Install Command:** `npm install`
- **Build Command:** `npm run build`
  *(Builds `dist/` for the frontend and bundles `server.ts` into `server.js` for Hostinger.)*
- **Entry File:** `server.js`
- **Start Command:** `npm run start:hostinger` *(or `npm start` if running Node.js 22.x+)*

### 3. Add Environment Variables in Hostinger hPanel
Add these variables under **Environment Variables** in your Node.js app settings:
- `NODE_ENV` = `production`
- `GEMINI_API_KEY` = *your Gemini API key* (required for `/api/chat`)
- `APP_URL` = `https://your-domain.com`

*(Hostinger automatically injects `PORT`; `server.ts` reads `process.env.PORT || 3000`.)*

---

## Option 2: Hostinger Shared Web Hosting (`public_html` Static Upload)
If your plan only supports static HTML/CSS/JS hosting without Node.js:
1. Run locally:
   ```bash
   npm install
   npm run build:static
   ```
2. Open the generated `dist/` folder and upload **everything inside `dist/`** (including the hidden `.htaccess` file) directly into Hostinger's `public_html/` folder.
3. All pages, Firebase Firestore enquiries, consultation bookings, SEO audits, newsletter subscriptions, and Admin Dashboard management continue to work via Firebase. *(Note: `/api/chat` AI responses and `/api/upload` local disk image uploads require a Node.js host; on static hosting, admins can still paste HTTPS image URLs into portfolio projects.)*

---

## Option 3: Hostinger VPS (Ubuntu + PM2 + Nginx)
1. Clone or upload the project to your VPS and create `.env` from `.env.example`.
2. Install, build, and start with PM2:
   ```bash
   npm install
   npm run build
   pm2 start ecosystem.config.cjs
   pm2 save
   ```
3. Point your Nginx reverse proxy to `http://127.0.0.1:3000`.

---

## Required Post-Deploy Step: Firebase Authorized Domains
After connecting your custom domain on Hostinger:
1. Open **Firebase Console** → **Authentication** → **Settings** → **Authorized domains**.
2. Click **Add domain** and add `your-domain.com` and `www.your-domain.com`.
3. This enables Google Sign-In for your Admin Dashboard on your live Hostinger domain.
