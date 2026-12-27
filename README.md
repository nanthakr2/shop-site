# Vaagai Dry Fruits and Nuts Shop

Vaagai is a React/Vite dry-fruits storefront for Ariyalur, Tamil Nadu. Customers can browse products, add items to a cart, submit Cash on Delivery orders, and track order-confirmation instructions. Authorized owners sign in through Firebase Authentication and manage products and orders in an admin dashboard.

## Included

- Frontend: React 19, React Router, Vite, Tailwind CSS, Three.js/R3F, and Lucide
- Backend: Firebase Authentication and Firestore (serverless; no separate application server is required)
- Database: Firestore products and orders data model, security rules, and indexes
- Hosting: Firebase Hosting configuration
- Admin: Firebase owner authentication and dashboard
- Setup: Firebase environment template and deployment guide

The live Firebase project and its stored records are hosted externally; they are not copied into Git. The repository includes the code and configuration needed to connect to a Firebase project.

## Requirements

- Node.js and npm
- A Firebase project
- Firebase CLI for deployments
- Firebase Authentication Email/Password enabled
- A Firestore database

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

   On Windows Command Prompt, use `copy .env.example .env`.

3. In Firebase Console, open **Project settings > General > Your apps**, register or select a Web app, and copy its configuration values into `.env`.

4. Start the site:

   ```bash
   npm run dev
   ```

5. Open `http://127.0.0.1:5173/` by default.

Never commit `.env` or Firebase private keys. Firebase Web configuration is public client configuration, but use Firestore rules and owner allowlists to protect data.

## Firebase configuration

Create `.env` using `.env.example`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=...
```

The Vite Firebase initialization is in [src/lib/firebase.js](src/lib/firebase.js).

### Owner access

1. Enable Email/Password in Firebase Authentication.
2. Create the owner user.
3. Copy the owner's Firebase Authentication UID.
4. In Firestore, create collection `admin`, with a document whose ID is that UID.

The deployed Firestore rules recognize owner documents in `admin/{uid}`. Owner passwords are not stored in this repository.

## Firestore data

### `products`

Product records are publicly readable and owner-writable. The application includes product seeding/admin editing in [src/pages/admin/ProductsPanel.jsx](src/pages/admin/ProductsPanel.jsx).

### `orders`

Anonymous/unauthenticated customers may create valid new COD orders. Orders are owner-readable and owner-updateable; ownership is determined by the `admin` allowlist. Duplicate order IDs use the idempotency key in the order document.

### `admin`

The allowlist collection contains owner UID documents. Each document ID must equal the Firebase Authentication UID of an authorized owner.

The repository's database configuration is:

- [firestore.rules](firestore.rules): access-control rules
- [firestore.indexes.json](firestore.indexes.json): Firestore indexes
- [firebase.json](firebase.json): Hosting and Firestore CLI configuration

`.firebaserc` is intentionally not committed because it is project-specific. Create a local Firebase project alias with `npx firebase-tools use --add`.

See [FIREBASE_SETUP.md](FIREBASE_SETUP.md) for Firebase Console setup instructions.

## Commands

```bash
npm run dev          # start Vite development server
npm run build        # create production build in dist/
npm run preview      # preview production build
npm run deploy:rules # deploy Firestore rules and indexes
npm run deploy       # build and deploy the Firebase project
```

For a safe deployment:

```bash
npm install
npm run build
npx firebase-tools login
npx firebase-tools use --add
npx firebase-tools deploy --only firestore:rules,firestore:indexes,hosting
```

## Routes

- `/` storefront
- `/products` product catalog
- `/order` checkout/order form
- `/admin/login` owner login
- `/admin` protected owner dashboard

## Repository and deployment note

The GitHub repository contains frontend source, Firebase client configuration code, Firebase Hosting configuration, Firestore rules/indexes, setup documentation, and assets. It does not contain `.env`, `node_modules`, `dist`, or live Firestore records. Provisioning a Firebase project and deploying rules/database configuration are required before backend features will operate.
