# Circle

Circle is a Next.js social-app project using Firebase. The blueprint in docs/blueprint.md describes a friends feed, revealable moments, profiles, and one-to-one chat. The blueprint describes the intended experience; implementation may differ.

## Local development

Install Node.js and npm. From the repository root, run npm ci, then npm run dev. Open localhost on port 9002.

Firebase-backed functionality requires a Firebase project. Review src/firebase/config.ts and the database, Firestore, and Storage rules before connecting your own services.

## Checks and build

Run npm run typecheck for TypeScript checks, npm test for Jest, and npm run build for a production build. See package.json for all scripts, including the Playwright end-to-end tests.
