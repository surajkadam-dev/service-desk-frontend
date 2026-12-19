# ServiceDesk frontend requirements

## Supported modules

The [API inventory](backend-api-inventory.md) covers 8 authentication and session operations, 14 ticket operations, 11 people and organisation operations, 8 SLA and asset operations, 4 inbox and audit operations, 16 dashboard and analytics operations and 4 report operations. Use the [page inventory](page-inventory.md) for routes and the [permission matrix](role-permission-matrix.md) for business rules.

The core journey starts when a creator submits an issue with an optional owned asset. Show the returned incident number and actual state. Administrators review recommendations and allocate work. Engineers start, pause, resume and resolve work. Creators review the resolution. Keep SLA deadlines, conversation and activity together. Preserve public and internal visibility boundaries. Use explicit wording for internal posts because the history projection omits the internal flag.

## Visual system

Design for 1366 and 1440 px desktops. Use a 232 px collapsible navigation rail, 60 px header, 24 px content gutters and 8 px spacing increments. At tablet widths collapse navigation into a sheet. At narrow widths stack forms and keep horizontal scrolling local to tables. Prioritise incident number, subject, state and next permitted action. Use a compact summary row above queues and labelled charts only for measured trends.

|CSS variable|Colour|Purpose|
|---|---|---|
|--rail|#182D35|Navigation with white text|
|--background|#F4F6F5|Workspace|
|--card|#FFFFFF|Forms and tables|
|--foreground|#162A32|Body text|
|--muted-foreground|#50636B|Metadata|
|--border|#D5DFDE|Dividers|
|--primary|#00695C|Primary action with white text|
|--ring|#155EAB|Keyboard focus on light surfaces|
|--warning|#874600|Waiting and at-risk text on white|
|--destructive|#AB2736|Breaches and destructive actions|
|--success|#17633D|Resolved and completed text|

Map variables to Tailwind tokens and customise shadcn/ui. Use Segoe UI with system fallbacks, 16 px form controls, 14 px table text, 24 px headings, tabular numbers, 44 px rows and 6 px corners. Pair colour with labels and Lucide icons. Verify keyboard order, focus return, contrast, zoom, reduced motion and screen-reader names.

Use Indian English, en-IN numbers and DD/MM/YYYY. Convert offset-bearing timestamps to Asia/Kolkata and label IST. Keep calendar dates and UTC chart buckets intact. Preserve zone-less values without assuming a timezone. Do not infer a currency from asset cost.

## Shared components and feedback

- AuthLayout and DashboardLayout own Sidebar, Header, Breadcrumbs, PageHeader, NotificationButton and AccountMenu. ProtectedRoute, RoleGate and ticket permission helpers centralise repeated decisions.
- Customise Button, Input, Textarea, Select, Checkbox, Tabs, DropdownMenu, Dialog, AlertDialog, Sheet, Table and Skeleton. Wrap repeated patterns in FormField, PasswordField, DateRangeFields, LookupSelect and SubmitButton.
- Use DataTable, SortHeader, FilterBar, Pagination, StatusBadge, PriorityLabel, DateTimeText and ChartPanel. TanStack Table is justified for controlled sorting and server pagination. Use simple tables for short lists.
- Provide LoadingRows, EmptyState, NoResults, ApiError, RouteError, ConfirmDialog and SessionExpiredDialog. Reserve Sonner for transient confirmations. Keep actionable failures inline, preserve drafts on validation errors, prevent duplicate submissions and show correlation IDs when available. Confirm logout, expiry acknowledgement and destructive actions. See each route for feature overlays.

## Integration

Set VITE_API_BASE_URL=http://localhost:8080 and add /api once. For direct browser calls set the backend environment FRONTEND_ORIGIN=http://localhost:5173 and restart. It defaults empty. SecurityConfig already supports credentials, required methods, Authorization, Content-Type and X-Desk and exposes Content-Disposition and X-Correlation-ID. Use COOKIE_SECURE=false only for trusted local HTTP development if needed. Keep production HTTPS secure. No Java change proposed.

Keep bearer credentials in memory outside persisted state and logs. Send credentials on login, refresh and logout. Restore via refresh then me. Never attach stale bearer credentials to public calls. Coordinate refresh across tabs and share one pending request per tab. Retry eligible rejected requests once. Exclude login, refresh and wrong-password responses. Clear identity and reset API state on logout or failed renewal. Do not treat a network failure as confirmed session revocation.

Use React Hook Form and Zod for matching constraints, including UTF-8 byte checks. Reject unknown request keys. Keep server records in one RTK Query API with injected feature endpoints. Scope keys by filters and page. Invalidate affected detail, queue, history and summary tags on transitions, and inbox counts on read. Reset on identity changes. Lazy-load administration, charts and reports.

## Backend limitations and exclusions

No password recovery, social login, registration role selector, profile name or email editing, session device labels, universal user lookup by ID, ticket deletion, attachments, live chat, manual SLA escalation, policy deletion, custom report builder, scheduled reports or report file archive. No automatic repair. Do not offer unrestricted status selection or an automatic dispatch switch. SLA monitoring is server-driven.

Availability has a write endpoint but no personal read field. Offer explicit Set available and Set unavailable actions without assuming current state. Directory records and person profiles have separate fields and pagination. Asset visibility can exceed what may be linked. Raw array lists cannot supply exact totals. Use next and previous controls. Do not calculate global metrics from a loaded page. Use authenticated revalidation for notifications, without promising push delivery.

