# Navigation and authorisation

|Area|EMPLOYEE|ENGINEER|ADMIN|
|---|---|---|---|
|Work sidebar|Dashboard, My tickets, Raise ticket, My assets|Dashboard, Assigned and My tickets, Raise ticket, Assets|Dashboard, All and My tickets, Raise ticket, Assets|
|Organisation sidebar|—|—|Users, Engineers, Departments, Catalogue|
|Service and insight sidebar|—|—|Service levels, Analytics, Reports, Audit log|
|Header and account menu|Notifications, My profile, Active sessions, Sign out|Same|Same|
|Personal summary|Created|Assigned|Created, plus separate global view|
|Asset visibility|Owned|Owned or linked to a ticket assigned to self|All, including movement and incident histories|
|Personnel|Own identity and password|Also set own availability|Manage roles, membership, active flags and engineer profiles|
|Catalogue|Read for ticket form|Read for ticket form|Read and maintain|
|Ticket access|Creator|Creator or assignee|Every ticket|
|Comments and history|Public on accessible tickets|Internal only when assigned|Public and internal|
|Inbox and sessions|Own only|Own only|Own only|

Public POST registration creates EMPLOYEE. Login and cookie refresh are public mappings with credential checks. All roles use GET auth/me, GET auth/sessions, DELETE auth/sessions/{id}, POST auth/password and POST auth/logout with optional all=true. Never infer permission from a sidebar or persisted role. Recheck identity on role changes and access denial, and discard data from the previous scope.

## Ticket command rules

|Actor|From|Command and result|
|---|---|---|
|Any signed-in user|New|Create OPEN, potentially ASSIGNED if server auto-dispatch is enabled|
|Creator|OPEN|Edit without changing linked asset|
|Creator|OPEN or ASSIGNED|CANCEL with reason → CANCELLED|
|Admin|OPEN|Assign eligible engineer → ASSIGNED|
|Admin|ASSIGNED, IN_PROGRESS, ON_HOLD or REOPENED|Reassign to another eligible engineer → ASSIGNED|
|Assigned engineer|ASSIGNED or REOPENED|Start → IN_PROGRESS|
|Assigned engineer|IN_PROGRESS|HOLD with reason → ON_HOLD or resolve with resolution → RESOLVED|
|Assigned engineer|ON_HOLD|RESUME → IN_PROGRESS|
|Creator|RESOLVED|CLOSE → CLOSED or REOPEN with reason → REOPENED if prior engineer still eligible|

Creator rights apply independently of role. Recommendations require admin. Active, available engineers below capacity qualify. Ranking is advisory and capacity can change before submission. Reload after a conflict. CLOSED and CANCELLED have no outgoing transitions.

Protect the last active administrator. Active assignments prevent engineer demotion or deactivation. Capacity cannot fall below active workload. Department assignment requires an active department. The server rechecks authorisation and ownership on each protected request.

