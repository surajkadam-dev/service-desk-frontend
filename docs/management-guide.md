# Phase 5 · Managing the service desk

## Where to start

The eight routes below add 23 API operations. src/routes/navigation.js controls visible links. AppRoutes.jsx checks administrator access through RoleRoute. Spring remains responsible for authorisation. The store discards cached records when a refreshed profile reveals a change of role or identity.

|Route|Who|How to use it|
|---|---|---|
|/users|ADMIN|Sort the directory by ID, name or registration time. Change a role from the directory. Open Membership and access to filter by department, update membership or disable access.|
|/engineers|ADMIN|Review the engineer directory. Open Staff and engineer settings to configure the skills, specialty, capacity, years of experience and availability of an engineer.|
|/departments|ADMIN|Create or edit a department, including its active status.|
|/catalogue|ADMIN|Choose categories or skills. Add a code, deactivate it or reactivate it. OTHER must remain available as a category.|
|/sla|ADMIN|Change response and resolution targets in minutes. Review escalations and follow ticket links.|
|/assets|All|Search by tag or name, filter by status and open Details. Administrators can register, edit and move assets and inspect movement and incident history.|
|/notifications|All|Read personal updates. Mark one as read or confirm marking every page as read. The header checks the unread count when focused and every minute while active.|
|/audit|ADMIN|Filter by an action prefix and inspect the actor, outcome, resource, detail and correlation ID.|

Engineers can also use Set availability on the dashboard. The personal profile endpoint does not return current availability. The control asks for a fresh choice each time.

## How the pieces fit

- organisationApi.js serves the directory, membership, profiles, availability, catalogue and departments. The directory returns a page with a total. Membership returns up to 50 rows with no total and contains all roles. Combining the two by row position would risk updating the wrong employee. The profile table keeps all staff visible and offers Configure only on engineers.
- Records.jsx handles query feedback and pagination. Array endpoints can produce an empty final page when the previous page had exactly 50 rows. Use Previous to return. The directory supports server sorting. The fixed-order arrays retain server order.
- Panel.jsx wraps the shadcn Sheet. Editor.jsx connects React Hook Form, Zod and RTK Query. Individual forms whitelist fields and convert SQL-style response names to the camelCase write contract. A successful mutation invalidates affected cache tags. Failed attempts preserve input for correction.
- The engineer form uses active skill codes. Spring checks each comma-separated entry, so choose at least one skill. The form suggests capacity 5 and zero years when no profile exists. Capacity cannot drop below current active workload. Disabling an account revokes its sessions. An omitted department clears membership, so the form preserves the existing selection.
- assetApi.js uses the scoped asset list. Only an administrator can request the last 100 history rows and 100 related incidents. Movement.jsx resets the form on action changes. Maintenance requires an engineer and a note, clears ownership and accepts a non-future date and optional cost. Return makes the asset available. Retirement is permanent. A related ticket must belong to this asset. The server supplies no currency.
- operationsApi.js covers SLA, audit and notification operations. Resolution cannot precede the response target. Existing deadlines remain as recorded. Escalation is automatic. Omitting notificationId marks every notification read, so that request has its own confirmation.

## Checks

Run npm test for local form, route, permissions and cache tests. The optional liveManagement.test.js uses the same fresh isolated H2 setup described in ticket-workflows.md. It changes roles, policy targets, department membership and assets. Run only against a disposable database. The integration suite uses Spring on loopback port 18080. Normal development uses the configured API origin, defaulting to localhost port 8080.

Phase 5 verification included the full 41-test run, with the authentication, ticket and management integration suites enabled. Rendered controls were tested in jsdom. Check actual browser layouts and deployment-specific cookie and CORS behaviour separately. Analytics and report downloads are scheduled for Phase 6.
