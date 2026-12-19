# Phase 3 authentication flow

## Read the code in this order

1. main.jsx starts restoration once, outside React Strict Mode. The application waits for the HttpOnly cookie exchange before choosing a route. A failed startup exchange opens sign-in.
2. features/auth/CredentialsForm.jsx uses React Hook Form to manage input and submission. The Zod resolver validates email, nonblank values and UTF-8 byte limits. Registration sends only name, email and password. Changing form mode remounts the form to discard sensitive drafts.
3. features/auth/authApi.js injects the eight authentication operations into the shared RTK Query cache. Login keeps the grant in memory and returns no token to the mutation cache. The session slice contains only the lifecycle state. The profile comes from GET /api/auth/me.
4. ProtectedRoute checks that profile, then RoleRoute enforces its allow-list. navigation.js maps the verified role to a shared dashboard. All three roles currently have the same account actions. More links belong with their business modules. Role changes are checked on focus, reconnect and access denial.
5. api/baseQuery.js sends credentials on API calls. Only protected requests carry a bearer token. One pending renewal handles concurrent 401 responses. Web Locks serialise cookie rotation across supported tabs. BroadcastChannel signals sign-in and sign-out without transferring secrets. A session identifier from the access token helps identify the current session and prevents retrying across different sessions. It never grants permission.
6. After a successful change of password or sign-out, the listener in app/store.js clears credentials and RTK Query data. Wait for queryFulfilled before clearing the cache, otherwise RTK Query can abort the mutation itself. Wrong-password responses trigger a profile check without resending the password. Failed sign-out remains visible for retry.

## Browser limits

Use HTTPS in production and the exact allowed frontend origin. The refresh cookie is HttpOnly, SameSite Strict and scoped to /api/auth/refresh. The server expects X-Desk with value refresh. Never copy a refresh token into JavaScript. Access tokens in memory still require protection from injected scripts. Do not log Redux actions because mutation arguments may contain credentials. Redux DevTools are disabled. Browsers without Web Locks have only per-tab refresh coordination. A lost refresh response can require signing in again. The server enforces ownership and roles.

## Verification

Run npm test for the local suite. The live test creates disposable accounts, rotates the cookie, changes passwords and revokes sessions. It requires a dedicated Spring test instance on 127.0.0.1 port 18080 with an empty in-memory database. In a temporary PowerShell session set VITE_API_BASE_URL to http://127.0.0.1:18080 and DESK_ISOLATED_TEST to true, then run npm test. Never point this test at a shared database. Node fetch uses an in-memory cookie adapter in this test. Browser cookie policy and production CORS still need separate verification.
