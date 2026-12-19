# ServiceDesk backend to frontend inventory

Phase 1 · 16 December 2026 · Source audit only

The five Spring MVC controllers expose 65 business operations. Their method and path pairs agree with target/openapi.json, the backend README and the Postman collection after normalising variables. Reviewed DTOs, domain methods, Hibernate mappings, repositories, JDBC queries, security filters, exception advice, configuration and test sources. The existing build log is historical evidence. No live API, browser or new test run was needed for this inventory. Health, Swagger and OpenAPI are operational tooling outside the product navigation.

Base URL is http://localhost:8080. Every path below includes /api exactly once. Use JSON for bodies. A leading ? marks query parameters. Within body shapes, a trailing ? means optional. A dash means no body or query. IDs are numeric unless marked UUID. Success defaults to 200. A 204 response has no body. Read the role matrix before rendering commands. A participant is an admin, creator or assigned engineer. Resource rules narrow access further. All non-public calls except refresh require Authorization: Bearer followed by the access token.

## Access and sessions

|Method and path|Access|Input|Success|UI use|
|---|---|---|---|---|
| `POST /api/auth/register` | public | name, email, password | 201 Profile | Register employee |
| `POST /api/auth/login` | public | email, password | Grant | Sign in |
| `GET /api/auth/me` | any | – | Profile | Identity and role |
| `POST /api/auth/refresh` | cookie | Cookie + X-Desk | Grant | Rotate grant |
| `POST /api/auth/logout` | any | ?all=false | 204 | Sign out here or everywhere |
| `GET /api/auth/sessions` | any | – | Session[] | Active sessions |
| `DELETE /api/auth/sessions/{id}` | any | UUID path | 204 | Revoke owned session |
| `POST /api/auth/password` | any | current, next | 204 | Change password |

## Tickets and conversation

|Method and path|Access|Input|Success|UI use|
|---|---|---|---|---|
| `POST /api/tickets` | any | Ticket input | 201 Ticket | Raise issue |
| `GET /api/tickets` | admin | Ticket list | Page of Ticket | All tickets |
| `GET /api/tickets/me` | any | Ticket list | Page of Ticket | Created by me |
| `GET /api/tickets/assigned` | engineer | Ticket list | Page of Ticket | Assigned to me |
| `GET /api/tickets/{id}` | participant | – | Ticket | Open case |
| `PATCH /api/tickets/{id}` | creator | Ticket input | Ticket | Edit open issue |
| `GET /api/tickets/{id}/recommendations` | admin | – | Match[] | Rank eligible engineers |
| `PATCH /api/tickets/{id}/assign` | admin | engineerId | Ticket | Initial assignment |
| `PATCH /api/tickets/{id}/reassign` | admin | engineerId | Ticket | Replace assignee |
| `PATCH /api/tickets/{id}/start` | engineer | – | Ticket | Start work |
| `PATCH /api/tickets/{id}/resolve` | engineer | resolution | Ticket | Resolve |
| `PATCH /api/tickets/{id}/action` | participant | action, reason? | Ticket | Workflow action |
| `GET /api/tickets/{id}/history` | participant | ?page | Activity[] | Combined timeline |
| `POST /api/tickets/{id}/comments` | participant | text, internal? | 204 | Add comment or internal note |

## People and organisation

|Method and path|Access|Input|Success|UI use|
|---|---|---|---|---|
| `GET /api/users` | admin | User list | Page of Profile | Accounts and emails |
| `GET /api/users/engineers` | admin | User list | Page of Profile | Engineer directory |
| `PATCH /api/users/{id}/role` | admin | role | Profile | Change role |
| `GET /api/admin/people` | admin | ?departmentId, page | Person[] | Directory and profiles |
| `PATCH /api/admin/people/{id}` | admin | active, departmentId? | 204 | Membership and access |
| `PUT /api/admin/engineers/{id}` | admin | skills, specialty, capacity, available, experience | 204 | Engineer settings |
| `PATCH /api/work/availability` | engineer | ?available (required) | 204 | Set own availability |
| `GET /api/admin/departments` | admin | – | Department[] | List departments |
| `POST /api/admin/departments` | admin | id?, name, code, description?, active | 204 | Create or update |
| `GET /api/work/catalogue` | any | ?kind (required) | {code, active}[] | List codes |
| `PUT /api/admin/catalogue` | admin | kind, code, active | 204 | Add or toggle code |

## Service levels and assets

|Method and path|Access|Input|Success|UI use|
|---|---|---|---|---|
| `GET /api/admin/policies` | admin | – | Policy[] | Current targets |
| `PUT /api/admin/policies` | admin | priority, responseMinutes, resolutionMinutes | 204 | Set target |
| `GET /api/admin/escalations` | admin | ?page | Escalation[] | Escalation log |
| `POST /api/admin/assets` | admin | Asset input | 204 | Register or update |
| `GET /api/work/assets` | any | ?q, status, page | Asset[] | Scoped inventory |
| `PATCH /api/admin/assets/{id}` | admin | Movement | 204 | Record movement |
| `GET /api/admin/assets/{id}/history` | admin | – | Movement history[] | Maintenance and movements |
| `GET /api/admin/assets/{id}/incidents` | admin | – | {id,title,status,created_at}[] | Incident history |

## Inbox and audit

|Method and path|Access|Input|Success|UI use|
|---|---|---|---|---|
| `GET /api/work/notifications` | any | ?page | Notification[] | My inbox |
| `GET /api/work/notifications/unread` | any | – | Integer | Unread count |
| `PATCH /api/work/notifications` | any | ?notificationId | 204 | Mark one or all read |
| `GET /api/admin/audit` | admin | ?action, page | Audit[] | Security and admin log |

## Overview and analytics

|Method and path|Access|Input|Success|UI use|
|---|---|---|---|---|
| `GET /api/dashboard/stats` | admin | – | open, assigned, inProgress, resolved | Four legacy counts |
| `GET /api/work/summary` | any | – | total, resolved, responded | Personal totals |
| `GET /api/analytics/overview` | admin | Analytics filters | Overview | Admin dashboard and charts |
| `GET /api/analytics/ticket-trends` | admin | Analytics filters | {label,created,resolved}[] | Volume by period |
| `GET /api/analytics/status-distribution` | admin | Analytics filters | {label,amount}[] | Current state counts |
| `GET /api/analytics/priority-distribution` | admin | Analytics filters | {label,amount}[] | Priority counts |
| `GET /api/analytics/category-distribution` | admin | Analytics filters | {label,amount}[] | Category counts |
| `GET /api/analytics/engineer-performance` | admin | Analytics filters | Performance[] | Engineer output |
| `GET /api/analytics/engineer-workload` | admin | Analytics filters | Performance[] | Engineer load |
| `GET /api/analytics/sla-compliance` | admin | Analytics filters | {label,amount}[] | Met and missed |
| `GET /api/analytics/sla-trends` | admin | Analytics filters | {label,breaches}[] | Breach events |
| `GET /api/analytics/departments` | admin | Analytics filters | {label,amount}[] | Department incidents |
| `GET /api/analytics/asset-incidents` | admin | Analytics filters | {label,amount}[] | Incidents per tag |
| `GET /api/analytics/asset-status` | admin | Analytics filters | {label,amount}[] | Inventory by state |
| `GET /api/analytics/resolution-trends` | admin | Analytics filters | {label,minutes}[] | Mean minutes |
| `GET /api/analytics/reopening-trends` | admin | Analytics filters | {label,reopened}[] | Reopen events |

## Report centre

|Method and path|Access|Input|Success|UI use|
|---|---|---|---|---|
| `GET /api/reports/types` | admin | – | String[] | Report choices |
| `POST /api/reports/preview` | admin | Report input | Report row[] | Preview |
| `POST /api/reports/download` | admin | Report input | File | Download |
| `GET /api/reports/history` | admin | ?page | Audit[] | Generation history |

## Transport and field dictionary

* Profile = id, name, email, role, createdAt. No department, availability or active flag. Registration name 1–100 nonblank, valid email up to 255, password 8–72 characters and at most 72 UTF-8 bytes. Login requires email and a nonblank password up to 72 bytes. Change uses current and next. Registration rejects role. Never trim passwords.
* Grant = accessToken and expiresIn in seconds. JWT lifetime defaults to 900 seconds. Login and refresh set desk_refresh, an HttpOnly, SameSite Strict cookie scoped to /api/auth/refresh. Secure defaults true. Family expiry is seven days after login. POST refresh requires X-Desk: refresh and credentials. Replaying a consumed secret revokes the family. Session = id, created_at, expires_at. No device metadata or explicit current-session marker. Logout defaults to the current session. Password change and account deactivation revoke all. Roles are reloaded on each protected request.
* Page = items, total, page, size. User and ticket lists accept page 0–100000, size 1–100 (default 20), sort id or createdAt, direction asc or desc (default id desc). Users add name sorting. Tickets add title and updatedAt sorting, status, priority and q up to 150 characters. q searches titles or an exact INC-number. Other page-based operations return plain arrays of up to 50. No invented total or last page. Both asset history lists stop at 100. Administrator audit action is a prefix. Asset q matches tag or name.
* Ticket input = title (nonblank, max 150), description (nonblank, max 4000), priority LOW/MEDIUM/HIGH/CRITICAL, optional active category code and optional positive assetId. Default category OTHER. Only an ASSIGNED asset owned by the caller may be linked. Edit resubmits the full input including the original asset ID. Ticket response = id, number, title, description, priority, status, createdBy, assignedTo, resolution, createdAt, updatedAt, resolvedAt, version, category, departmentId, assetId, reason, assignedAt, firstResponse, responseDue, resolutionDue, closedAt, holdReason, cancellationReason, reopenReason. Nullable IDs and times must remain distinguishable from zero. Version is returned but is not a write parameter.
* Assignment requires a positive engineerId. Match = id, name, matchingSkills (string), workload, remaining, score, explanation. No confidence estimates. Resolution and comment text must be nonblank up to 4000 and 2000 respectively. Action reason max 1000. Activity = id, actor, action, note, created_at. Internal notes are filtered by the service. Escalation also includes ticket_id, internal and event_key. No separate comment feed.
* Department = id, name, code, description, active, created_at, updated_at. Unique name and code, maximum 100 and 32 respectively. Description up to 500. Person = id, name, role, active, department_id, skills, specialty, capacity, experience, available. Catalogue kind CATEGORY or SKILL. Code begins with A–Z, followed by up to 49 uppercase letters, digits or underscores. OTHER category must remain active. Profile writes use active comma-separated skills up to 500 characters, specialty up to 60, capacity 1–100, availability boolean and experience 0–80 years. Account writes must preserve the existing department explicitly when toggling active. Omission clears membership.
* Policy = priority, response_minutes, resolution_minutes. Send camelCase fields on writes. Both targets are integers from 1 to 525600 minutes and resolution must be at least response. The interval runs continuously during hold. Reassigning keeps deadlines. Editing priority recalculates from creation. Reopening starts a new cycle.
* Asset input = id? for update, tag (unique, max 64), name (max 120), type, manufacturer? and model? (max 100), serialNumber? (unique, max 120), purchased?, cost?, warranty?, location? (max 150), departmentId?. Types LAPTOP, DESKTOP, ROUTER, SWITCH, PRINTER, SERVER, MONITOR, FIREWALL, OTHER. Dates use YYYY-MM-DD. Warranty cannot precede purchase. Nonnegative decimal costs allow 12 integer and two fractional digits. No currency code is supplied. Asset rows use asset_type, serial_number, department_id, owner_id, created_at and updated_at plus id, tag, name, manufacturer, model, purchased, cost, warranty, location, status and coverage (UNKNOWN, EXPIRED, COVERED).
* Movement = action, ownerId?, note? (max 1000), cost?, ticketId?, engineerId?, maintenanceDate?. ASSIGN from AVAILABLE and TRANSFER from ASSIGNED need an active owner. RETURN from ASSIGNED or UNDER_MAINTENANCE clears owner. MAINTENANCE requires nonblank note and an engineer, clears owner and supports optional cost and non-future date. A supplied ticket must concern that asset. RETIRE requires an unassigned asset. RETIRED is terminal. History returns id, asset_id, actor, owner_id, action, note, cost, ticket_id, created_at, engineer_id and maintenance_date.
* Notification = id, recipient, action, resource_id, message, created_at, read_at. Missing notificationId on PATCH marks all read. Audit = id, actor, action, resource_id, detail, outcome, correlation, created_at, resource_type. Report history filters REPORT_ events, including previews. Details are text, not a reusable report request object.

## Analytics contract

Filters are optional fromDate, toDate, departmentId, engineerId, status, priority, category, assetType and grouping DAY/WEEK/MONTH. Default last 30 days ending today. Up to 366 inclusive UTC dates, years 1970–2100, positive IDs. The server groups by UTC date, Monday or month start and fills gaps. Present groups as dates without timezone shifts. Ticket calculations use a creation cohort. Asset counts are a current snapshot by department and type. Active engineer count is global.

Overview contains metrics, status, priority, category, departments, assetStatus, trends, engineers, incidents and sla. Metrics include total, completed, response_minutes, resolution_minutes, at_risk, backlog, measured, compliant, breached, assets, maintenance, expiring, engineers, resolutionRate, slaCompliance and all eight uppercase states. Trends contain label, created, resolved, breaches, reopened and minutes. Performance contains id, label, assigned, completed and workload. The two engineer endpoints share the same projection. Status distributions and time series can omit groups or be empty. Show missing measurements as unavailable when the denominator is zero. Never infer noncompliance by subtracting breached from completed.

## Report contract

Report input = reportType, format (PDF, XLSX or CSV), required fromDate and toDate, plus applicable optional filters from analytics excluding grouping. Asset reports reject engineer, ticket state, category and priority. Inventory is a snapshot. Maintenance uses maintenance dates. Audit accepts dates only. Preview returns up to 25 rows after enforcing the same 1000-row limit as download. Choose types from the API. Current projections are:

|Type|Returned columns|
|---|---|
|TICKET_SUMMARY|label, amount|
|DETAILED_INCIDENT|id, title, status, category, priority, created_at, resolved_at|
|ENGINEER_PERFORMANCE and ENGINEER_WORKLOAD|Performance fields|
|SLA_COMPLIANCE|id, response_due, first_response, resolution_due, resolved_at, breached|
|SLA_ESCALATION|id, action, note, created_at|
|ASSET_INVENTORY|tag, name, asset_type, status, cost, warranty|
|ASSET_MAINTENANCE|tag, maintenance_date, engineer_id, cost, ticket_id|
|DEPARTMENT_PERFORMANCE|name, total, completed|
|AUDIT_SECURITY|actor, action, outcome, created_at|
|EXECUTIVE_SUMMARY|total, completed, breached|

Respect Content-Type and attachment Content-Disposition. Expect application/pdf, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet or text/csv with UTF-8. Handle JSON failures before reading a Blob. Sanitise filenames, enforce the expected extension, use a temporary object URL and revoke it. Do not retain binaries in Redux.

## Errors

The failure envelope includes timestamp, status, error, message, path, code, correlationId and fieldErrors. The response also exposes X-Correlation-ID. Map 400 to form feedback, 401 to sign-in or a single eligible refresh, 403 to denied access, 404 to unavailable records, 409 to conflict and refetch, 413 to request size, 415 to content type, 429 to throttling and 5xx or transport failures to safe retry guidance. The server rejects chunked requests and declared bodies above 64 KiB. Authentication POSTs share 30 requests per remote address per fixed minute per instance. Do not automatically replay ambiguous failed writes.

## Failure lookup by operation

Apply the shared errors above to every row. Protected calls may return 401, restricted scopes 403, malformed paths, queries or JSON 400, and conflicting database writes 409. The following groups identify additional handling by inventory section.

|Operations|Specific handling|
|---|---|
|All auth POSTs|429 throttled. Registration 409 duplicate email. Login and refresh 401 invalid credentials or session. Refresh 403 missing proof. Password 401 wrong current value, 400 invalid length.|
|Me, sessions, revoke, logout|Expired or revoked access requires sign-in if renewal fails. Invalid revoke UUID gives 400. Reload the owned list after 204.|
|Ticket lists, users and engineers|400 invalid page, sort, filter or search length where applicable.|
|Create and edit ticket|400 invalid fields. Handle invalid category, ownership and asset conflicts. Edit 403 wrong creator, 404 missing ticket, 409 changed state or asset.|
|Detail, history, comments, recommendations|404 missing ticket, 403 access or internal visibility denied, 400 invalid page or comment. Empty ranking is valid.|
|Assign, reassign, start, resolve, action|404 missing record, 403 actor mismatch, 400 invalid command or missing reason, 409 invalid transition, capacity or eligibility.|
|Role, membership and profile writes|404 missing user, 409 last admin, active workload or incompatible profile. Check department and skills before submission.|
|Department, catalogue, policy writes|400 malformed input or reversed targets, 409 uniqueness or protected OTHER conflict. Check for missing department on update.|
|Availability, catalogue and administration reads|403 outside role, 400 missing required query, invalid kind or pagination where applicable.|
|Asset registration and movement|400 invalid dates, fields or unrelated ticket, 404 missing movement target, 409 duplicate identifiers or illegal state.|
|Assets, history, incidents, inbox, unread and mark read|400 invalid parameters. Empty scoped lists are valid. A successful read command does not prove a matching row existed.|
|Stats, personal summary, analytics and reports|403 admin-only data requested by other roles. Analytics and report filters can yield 400. Preview and download also reject unsupported combinations and over 1000 rows with 400. History rejects invalid pages. Types, stats and summary need no input.|

Password change requires a nonblank current value, a nonblank next value of 8–72 characters and at most 72 UTF-8 bytes for each. Login email must be valid and at most 255 characters. Use action values from the permission matrix. Send X-Desk with the exact value refresh on renewal.
