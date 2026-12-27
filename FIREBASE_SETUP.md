# Firebase Setup Guide — Vaagai Dry Fruits and Nuts

Follow these steps to connect your live database, owner login, security rules, and hosting. **Never paste your password into code.**

## 1. Create a Firebase Project
1. Open [Firebase Console](https://console.firebase.google.com/) and sign in with your Google account.
2. Click **Add project** (e.g., `vaagai-dry-fruits-ariyalur`).
3. Google Analytics is optional — click **Create project**.

## 2. Register a Web App & Fill `.env`
1. On the project home screen, click the **Web (`</>`)** icon.
2. Enter app nickname: `Vaagai Storefront` and click **Register app**.
3. Copy the config values into a new file named `.env` in this project folder (use `.env.example` as template):
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
   *(Note: `.env` is listed in `.gitignore`, so it is never committed to Git.)*

## 3. Enable Firebase Authentication (Owner Login)
1. In Firebase Console, go to **Build → Authentication → Get started**.
2. Open **Sign-in method → Email/Password** and click **Enable → Save**.
3. Go to the **Users** tab → **Add user**.
4. Enter **your owner email** and choose a strong password.
5. Copy the generated **User UID** (you will need it in Step 4).

## 4. Enable Firestore Database & Add Owner UID
1. Go to **Build → Firestore Database → Create database**.
2. Choose region closest to Tamil Nadu (e.g., `asia-south1 (Mumbai)`).
3. Start in **production mode**.
4. Once created, click **Start collection**:
   - Collection ID: `admin`
   - Document ID: **paste your exact Owner User UID** from Step 3
   - Field: `role` (string) = `owner`
   - Click **Save**.

## 5. Deploy Security Rules & Indexes
In this project folder, run:
```bash
npm install -g firebase-tools
firebase login
firebase use --add   # select your Firebase project
firebase deploy --only firestore:rules,firestore:indexes
```

## 6. Seed Your 12 Sample Products (4 Nuts × 3 Qualities)
1. Open your site → `/admin` and sign in with your owner email & password.
2. Switch to **Products & Stock**.
3. Click **Seed 12 Sample Products** — this adds *Badam, Pista, Cashew, and Walnut* × *Standard, Premium, Royal* (all flagged **Sample**).
4. Edit real names, prices, and uncheck **Mark as "Sample"** whenever you are ready.

## 7. Build & Deploy to Firebase Hosting
```bash
npm run build
firebase deploy --only hosting
```
Firebase will print your live HTTPS URL (e.g. `https://vaagai-dry-fruits-ariyalur.web.app`).
