# ServiceDesk frontend

Phase 6 adds [dashboards, analytics and reports](docs/analytics-and-reports.md). Administrators can open /analytics and /reports. Recharts renders the data visualisations, and react-is supplies its React compatibility checks. Phase 5 adds [organisation, assets, service levels, notifications and audit](docs/management-guide.md). See also [ticket workflows](docs/ticket-workflows.md) at /tickets, /tickets/new and /tickets/:id. Account routes include /login, /register, /dashboard, /profile and /sessions. See [authentication flow](docs/authentication-flow.md) for implementation and test guidance. The 18 planned pages are documented in [the page inventory](docs/page-inventory.md).

## Run locally

Use Node 24 and npm 11 (tested with 24.19.0 and 11.17.0). In this directory run `npm ci` for a fresh checkout and `npm run dev`. Open http://localhost:5173. Vite refuses to switch ports if 5173 is occupied.

The API defaults to http://localhost:8080. Copy .env.example to .env.local to override VITE_API_BASE_URL and restart Vite. Browser environment variables are public. Keep secrets out of these files. See [integration requirements](docs/frontend-requirements.md) for backend CORS and cookie settings.

## How the pieces fit

- Vite bundles React JSX. React Router DOM nests screens under shared layouts. DashboardLayout accepts authorised navigation, breadcrumbs and header actions from its caller.
- React Redux provides the Redux Toolkit store. RTK Query owns server data. Inject endpoints from each feature into src/api/baseApi.js and use relative paths without /api. The base query includes cookies. The session module coordinates bearer credentials and rotation.
- Tailwind CSS uses the Vite plugin and src/index.css theme. shadcn/ui supplies Button and Sheet. Radix UI handles focus and keyboard behaviour. Class Variance Authority defines variants. clsx and tailwind-merge compose classes. tw-animate-css supplies transitions. Lucide React supplies icons and Sonner displays transient messages.
- ESLint checks JavaScript, Hooks and Fast Refresh. Prettier formats source. Vitest runs React Testing Library in jsdom with jest-dom assertions.

## Checks

Run `npm run lint`, `npm run format:check`, `npm test` and `npm run build`. Use `npm run format` to apply formatting and `npm run preview` to serve dist locally. Production hosting needs an index.html fallback for browser routes.

The tests cover routing, sidebar collapse, mobile sheet dismissal, retry handling, API URL validation and initial cache state. The authentication suite includes an opt-in live Spring test.




