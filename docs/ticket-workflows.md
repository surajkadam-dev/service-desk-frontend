# Phase 4 ticket workflows

## Follow one request

1. Open /tickets. TicketsPage selects an authorised queue from workflow.js. Administrators default to all, engineers to assigned and employees to their own. Every role can see its own tickets. The browser query string stores the queue, filters, sort and page. Avoid entering confidential information in search.
2. QueueFilters submits q and sets status or priority. The server orders and filters the full result. TanStack Table builds the column and row model for the current response. The shadcn table renders it with keyboard-accessible headers. A page contains up to 20 tickets. The API uses zero-based pages.
3. Open /tickets/new. TicketForm validates the title, description, priority, category and optional asset through React Hook Form and Zod. Only active category codes appear. MEDIUM and OTHER are initial selections. AssetPicker restricts each server page to assigned assets owned by the signed-in user. Administrators may need to search by tag because the assets endpoint has no owner filter.
4. The server returns the incident number and state. Follow the returned ID to /tickets/:id. Assignment can already have happened when automatic dispatch is enabled. TicketForm also handles editing, retaining the original asset.
5. TicketActions consults ownership, assigned engineer and status. Assignment displays server-ranked candidates with capacity, score and explanation. The server rechecks eligibility. Use the [permission matrix](role-permission-matrix.md) for the complete transition table.
6. Timeline posts comments and internal notes. The API applies participant visibility. Only the administrator and assigned engineer can submit internal notes. History uses a separate cache key for internal visibility. It returns 50 rows at a time without a total. The next page may be empty.
7. RTK Query invalidates queue, detail, history, recommendations and affected summary tags after changes. A conflict refreshes the record. The service has no version field on writes. Never assume an action succeeded after a network failure.

## Tests

Run npm test for the local component and permissions suite. Run the live tests only on a fresh, dedicated, loopback Spring/H2 instance at port 18080, with DESK_ISOLATED_TEST set to true and VITE_API_BASE_URL set to http://127.0.0.1:18080. The ticket test additionally needs the disposable bootstrap account through ADMIN_EMAIL and ADMIN_PASSWORD in the test process. Never prefix these with VITE_ or use production accounts. The test creates three accounts, promotes two engineers, exercises all 14 ticket mappings and checks privacy and reassignment. Discard the database after each run.

## Phase boundaries

The server supplies numeric creator, engineer, department and asset IDs on tickets. Display these identifiers where names are unavailable. Activity uses action labels from the server. Only explicit timezone offsets are converted to IST. Directory management, SLA configuration, notification centre and chart modules remain in later phases.
