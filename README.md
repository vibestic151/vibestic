# VIBESTIC

A React + TypeScript + Tailwind + Firebase catalog starter. The catalog intentionally starts empty; no demo products, sample images, prices, or reviews are seeded.

## Requirements
- Node.js 20+
- A Firebase project with Firestore and Google Authentication enabled
- Firebase Admin service account credentials for the Express upload API

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the Firebase web app configuration.
3. In Firebase Authentication, enable Google sign-in and add your deployed domains.
4. Create a Firestore database and publish `firestore.rules`.
5. Configure the server runtime with `GOOGLE_APPLICATION_CREDENTIALS=/secure/path/service-account.json`.
6. Start the Vite app with `npm run dev`. Start the API separately with `npm run server`.
7. Configure your reverse proxy so `/api` and `/uploads` reach the Express API. Keep the service-account file outside the project and never commit it.

## Security notes
- The owner email is checked in the client for UI visibility, in Firestore rules for data writes, and cryptographically in the upload API using a revoked-token-aware Firebase ID token verification.
- `/admins/{uid}` is denied completely.
- Firestore is the source of truth for catalog content. Product reads are live via snapshots.
- Image upload verifies both declared size limit and detected file magic bytes. The API returns a relative URL; configure same-origin proxying.
- Do not expose service account credentials in frontend variables.
- The client owner check is only a UX gate; Firestore rules and API verification are the actual security boundaries.

## Important implementation scope
This is a runnable foundation, not a finished production deployment. The public catalog, Google sign-in, product draft creation/publishing, reviews, contact form, and owner-only image upload path are wired. The following requested modules still need completion before launch: complete Collection 2 editing/reordering and move-between-collections workflows; wishlist add/remove persistence; full admin content/banner editor, messages/subscriber/customer tables and category chart; newsletter signup UI; complete FAQ/policies/shipping pages; server-side cleanup orchestration for deleting image files when products are removed; robust validation/rate limiting, automated tests, accessibility review, and deployment configuration. No checkout, cart, payment, UPI, card, COD, transaction or revenue feature is included.

## Firestore data model
`products`, nested `products/{id}/reviews`, `collection2Products`, `storeCollections`, `siteContent`, `users`, nested `users/{uid}/wishlist`, `contactMessages`, and `newsletter`.

## Build
`npm run build`

## Render API deployment
Create a Render Web Service from this repository. Build command: `npm install`. Start command: `npm run server`. Add a Secret File named `firebase-service-account.json` and set `GOOGLE_APPLICATION_CREDENTIALS` to `/etc/secrets/firebase-service-account.json`. The API listens on Render's `PORT` environment variable. For frontend hosting, create a separate Render Static Site with build command `npm install && npm run build` and publish directory `dist`.
