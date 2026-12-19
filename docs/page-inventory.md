# 18 application pages

Each row is one route template. Roles A, E and P mean ADMIN, ENGINEER and EMPLOYEE. All means signed in. API paths omit /api. GET is implied unless a verb is shown. The shared shell loads auth/me and work/notifications/unread. Shared session calls appear in the permission matrix. Redirects and inline route errors add no pages.

|Page and route|Access|Reads and commands|Components, actions and overlays|
|---|---|---|---|
|1 Sign in /login|Public|POST auth/login, auth/me|LoginForm, password reveal, return to permitted route|
|2 Register /register|Public|POST auth/register|RegistrationForm, sign in after success|
|3 Dashboard /dashboard|All|work/summary, A dashboard/stats and analytics/overview, E PATCH work/availability|SummaryStrip, QueueLinks, A StatusChart, E SetAvailabilityDialog|
|4 Tickets /tickets|All|tickets/me, A tickets, E tickets/assigned|ScopeTabs, TicketTable, search, sort, status and priority filters, page, open|
|5 Raise ticket /tickets/new|All|work/catalogue, work/assets, POST tickets|TicketForm, CategorySelect, owned AssetPicker, submit|
|6 Ticket /tickets/:id|Participant|tickets/{id}, history, recommendations, PATCH base ticket and assign, reassign, start, resolve, action suffixes, POST comments|TicketHeader, DeadlinePanel, Timeline, CommentForm, EditTicketSheet, AssignmentSheet with ranked matches, Start confirmation, ResolveDialog, ActionDialog with reason when required|
|7 Users /users|A|users, admin/people, admin/departments, PATCH users/{id}/role and admin/people/{id}|AccountTable, MembershipTable, department filter, RoleDialog, AccountSheet, disable confirmation|
|8 Engineers /engineers|A|users/engineers, admin/people, work/catalogue, PUT admin/engineers/{id}|EngineerTable, PeopleTable, EngineerSheet for skills, specialty, capacity, availability and experience|
|9 Departments /departments|A|GET and POST admin/departments|DepartmentTable, DepartmentDialog, change active flag|
|10 Catalogue /catalogue|A|work/catalogue, PUT admin/catalogue|KindTabs, CodeTable, CodeDialog, toggle confirmation|
|11 Service levels /sla|A|admin/policies, admin/escalations, PUT admin/policies|PolicyTable, PolicyDialog, paged EscalationLog|
|12 Assets /assets|All|work/assets, A admin/departments, users, users/engineers, POST admin/assets, PATCH admin/assets/{id}, admin/assets/{id}/history and incidents|AssetTable, search, status filter, AssetSheet, A AssetForm, MovementDialog including maintenance and retirement confirmation, HistoryTabs|
|13 Analytics /analytics|A|analytics/overview and all 13 analytics series in the inventory, admin/departments, users/engineers, work/catalogue|AnalyticsFilters, ChartTabs, ChartPanel, accessible data table, drill into a series on demand|
|14 Reports /reports|A|reports/types and history, POST reports/preview and download, same filter lookups as analytics|ReportSheet, PreviewTable, DownloadButton, ReportHistory|
|15 Notifications /notifications|All|work/notifications and unread, PATCH work/notifications|InboxList, mark one read, confirm mark all|
|16 Audit log /audit|A|admin/audit|AuditTable, action prefix filter, AuditDetailSheet|
|17 My profile /profile|All|auth/me, POST auth/password|IdentityPanel, ChangePasswordDialog, link to sessions|
|18 Active sessions /sessions|All|auth/sessions, DELETE auth/sessions/{id}, POST auth/logout|SessionList, RevokeDialog, sign out everywhere confirmation|

## Routing decisions

One dashboard adapts to role. Engineer and asset details open from a selected row because neither resource has a standalone detail GET. Reopen the list on refresh. Keep directory and membership pagination independent. Never pair rows by position or assume an engineer appears on the same page in both APIs. Edit profiles only from matching people records with role ENGINEER.

Keep filter and page state in URL search parameters where safe. Reset page on scope or filter change. Never put credentials or private form values in URLs. Use nested detail breadcrumbs and return to the previous queue. Render forbidden and missing records within the route boundary.

