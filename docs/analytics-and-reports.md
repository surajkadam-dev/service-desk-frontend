# Phase 6 · Dashboards, analytics and reports

## Follow the data

DashboardPage reads the verified role. RecentTickets requests five records ordered by updatedAt from the authorised queue. It never calculates totals from this page. The employee summary covers tickets raised by that account. The engineer summary covers assigned tickets and links to the assigned queue. Both use GET /api/work/summary.

AdminOverview reads GET /api/dashboard/stats for four all-date counts and GET /api/analytics/overview for the last 30 UTC days. These counts can differ because their time windows differ. The current status RESOLVED is also distinct from having a resolution timestamp on a subsequently closed ticket.

## Analytics

Open /analytics as an administrator. Apply a date range and optional filters. Date boundaries are inclusive, span at most 366 days and must be within 1970–2100. The interface defaults to today and the previous 29 UTC dates. Monday starts a weekly group. Monthly groups start on day one. Calendar labels retain the server date.

- filters.js uses Zod to validate and normalise the form. FilterFields.jsx shares lookups with reports. AnalyticsPage separates draft form values from applied query arguments.
- analyticsApi.js injects the overview and series queries into the existing RTK Query cache. The chart selector requests one of the 13 supported series. charts.js maps endpoint suffixes to the actual response fields.
- ChartPanel.jsx provides a table alongside the lazily loaded Recharts graph. Time series use lines and categories use bars. No percentage appears when its denominator is zero. For resolution trends, the overview supplies the resolved count per period so an empty period can be distinguished from a same-minute resolution.
- Ticket metrics use the selected creation period. Inventory reflects current status and only uses department and asset type. Active engineer count is global. Avoid adding these quantities together.

## Report centre

Open /reports and choose Configure report. The server lists supported types through GET /api/reports/types. Both POST /api/reports/preview and POST /api/reports/download receive the same validated arguments. The server generates each result separately, so concurrent updates can change the exported rows. The preview contains at most 25 rows. Both operations reject reports above 1,000 rows. Narrow the filters in that case.

|Report family|Filters|
|---|---|
|Ticket summary, detailed incident, engineer performance, engineer workload, SLA compliance, SLA escalation, department performance, executive summary|Dates and optional department, engineer, status, priority, category and asset type|
|Asset inventory and maintenance|Dates, department and asset type. Inventory is current. Maintenance uses service dates.|
|Audit security|Dates only|

Report history reads GET /api/reports/history in pages of up to 50 audit entries. Entries describe previews and downloads. They do not store files.

## Download handling

reportApi.js uses the shared authenticated base query. download.js reads JSON errors separately, checks the response media type, sanitises the server filename, enforces the requested extension and converts the body to a Blob. A temporary anchor starts the download. The object URL is revoked after use. Only filename and size are returned as mutation data. The browser decides where to save the file.

## Verification and limits

Run npm test for local tests. The opt-in liveAnalytics.test.js uses the same disposable Spring/H2 setup as the management and ticket tests. It creates a test employee and ticket, checks role denial, exercises all analytics series, previews every report and checks all 33 report and format combinations. Tests inspect server responses in memory and simulate the browser download click. The full suite passed with 55 tests including the four live integration suites. Browser layout, actual file saving and the normal MySQL deployment remain separate verification tasks.

The Phase 6 work adds 20 operations and brings the planned frontend to 18 routes and 65 API operations. See the page and API inventories for the full mapping.
