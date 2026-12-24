# Laal's Kitchen — private owner demo

This project now includes an Express server that protects the app HTML and static assets behind a password screen. The password is `FOOD` when you configure `DEMO_PASSWORD=FOOD` in the hosting provider's private environment variables. It is intentionally not hard-coded into the source bundle.

## Deploy on Render (render.yaml included)

1. Create a **private** GitHub repository and upload the contents of this folder, so that `package.json` and `render.yaml` are at the top level.
2. Sign in at https://render.com, choose New > Blueprint, and connect that repository.
3. When asked for `DEMO_PASSWORD`, enter `FOOD`. The session secret is generated for you.
4. Apply, wait for the build to finish, and open the `https://….onrender.com` address Render shows.
5. In Firebase Console > Authentication > Settings > Authorized domains, add that hostname (needed for admin Google sign-in).

Do not run `npm run clean`: it deletes `server.js`.

## Important limitations and safeguards

- The password is shared; anyone who receives it can enter during the demo period. Do not reuse it for any other account.
- Sessions are browser-cookie based and last 24 hours. Clearing cookies ends access sooner.
- The included login-attempt limiter is in-memory and per server process. For multi-instance/high-traffic production use a shared rate-limit store.
- This is a demo access gate, not a replacement for Firebase Authentication or Firestore Security Rules. Keep admin authentication and database rules secure.
- The demo gate does not make already-public Firebase data private, and it cannot prevent screenshots or recording after an authorized person views the site.
- Keep real payment processing, real customer notifications, and production data disconnected during testing unless explicitly configured for safe test use. Review the existing order flow before sharing.
- Do not commit `.env` files or share hosting secrets.

## Current status

Not yet deployed. The password gate was tested locally; the website itself has not been built or tested.
