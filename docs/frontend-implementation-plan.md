# Implementation and review plan

## Phase 1 review

Documentation only. Four new planning documents accompany the existing API inventory, extended with failure guidance. Reviewed the five controller classes, security matchers, DTOs, services, persistence constraints, exception handling, configuration, test cases and integration references. Compared normalised method and path sets with README, target/openapi.json and the Postman collection. All four sources match the 65 inventory rows. This checks coverage only. Runtime payloads, CORS, database state and browser behaviour remain unverified. No components built, endpoints connected, test suites executed or backend files edited. Await approval before Phase 2.

## Proposed independent project structure

~~~text
D:/service-desk-frontend/
  docs/
  public/
  src/
    app/                  store.js, router.jsx, providers.jsx
    api/                  baseApi.js, baseQuery.js, errors.js
    assets/
    components/
      ui/
      common/
      forms/
      tables/
      feedback/
    layouts/              AuthLayout.jsx, DashboardLayout.jsx
    features/
      auth/
      dashboard/
      tickets/
      users/
      engineers/
      departments/
      catalogue/
      sla/
      assets/
      notifications/
      audit/
      analytics/
      reports/
    hooks/
    utils/
    styles/
    test/
    main.jsx
  components.json
  jsconfig.json
  vite.config.js
  .env.example
  README.md
~~~

Each feature owns its pages, API definitions, schemas, components and tests. Introduce folders as they acquire responsibilities. Keep pages focused on composition. Extract shared code when a second use demonstrates the same behaviour. Use named JavaScript functions, PascalCase components, camelCase hooks and concise comments for business constraints.

## Milestones and acceptance checks

2. Foundation. Initialise React and Vite for JSX, Tailwind for token-based styling, shadcn/ui for editable controls with tsx false, Lucide for icons and Sonner for feedback. Align @/ with src in Vite and jsconfig. Configure React Router DOM, Redux Toolkit store, RTK Query, ESLint, Prettier, Vitest and React Testing Library. Verify development, build, lint, format, test and preview scripts. Preserve docs during setup.
3. Identity. Add React Hook Form and Zod, registration, login, restoration, navigation, profile and session management. Test form errors, role changes, protected links, concurrent renewal, expiry and cache reset.
4. Ticket lifecycle. Implement scoped queues, form, detail, assignment, history and comments. Exercise creation through closure and reopening. Test invalid actions, unavailable engineers, internal notes, stale state and duplicate submits.
5. Operations. Complete people, engineer configuration, departments, catalogue, availability, SLA, escalations, assets, maintenance, inbox and audit. Verify ownership, capacity, membership, asset transitions, server pagination and read-all semantics.
6. Insights. Connect role summaries, Recharts visualisations and report centre. Check date boundaries, zero denominators, preview limits, MIME types, download filenames and failed downloads.
7. Verification. Use controlled mocks only in automated tests. Run unit and component tests, production build, lint and formatting. Exercise authorised test accounts against Spring with safe data. Inspect desktop, tablet and mobile layouts, keyboard flows, empty, loading, denied and failure states. Record defects and retest.
8. Handover. Complete README, dependency rationale, environment setup, architecture, Redux Toolkit, authentication, component design, API integration and interview guides. Reconcile page and endpoint inventories and report remaining limitations.

At every milestone review naming, responsibility, size, duplication, imports, accessibility, cache scope, validation, errors, security and dependencies. Report files created and changed, components, API coverage, checks run, decisions, limitations and next work. Keep Git independent. No automatic commit or push.

