# Level 8 — Product evolution

## Scope
This change extends the existing WorkFlow domains; it does not introduce a parallel project or duplicate request/auth logic.

## Business rules
- SLA policy is stored per priority (`sla_policies`): Critical 240m, High 480m, Normal 1440m, Low 4320m by default. Admin can change all four values. New requests receive a due date from the active policy; changing priority recalculates the due date. Updating a policy recalculates active, not-yet-overdue request deadlines.
- Escalation is a status transition with a required reason (10–1000 trimmed characters), validated on the server. Reason and timestamp are persisted and included in request detail/history.
- Attachments are private files, not public static assets. Only users allowed to read the parent request can list/download/upload. Limits: five per request, 10 MiB each, PDF/PNG/JPEG/TXT/DOCX only. Storage keys are random UUIDs; original names are sanitized.
- Assignment and escalation notifications are created transactionally with request changes. The admin SLA sweep endpoint creates one approaching-SLA notification per request using a unique dedupe key. Invoke `POST /api/admin/sla/check` from a scheduler (for example every 15 minutes).
- Admin analytics reports request counts by status, overdue/approaching SLA and active assignee workload.

## Database rollout
`npm run db:migrate` executes the idempotent `CREATE TABLE IF NOT EXISTS` and `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` schema. It works for a clean database and upgrades the previous Level 7 schema. `npm run db:seed` inserts missing default SLA policies with `ON CONFLICT DO NOTHING`; it does not overwrite admin changes.

## API/UI
New endpoints: `/api/admin/sla` GET/PATCH, `/api/admin/analytics` GET, `/api/admin/sla/check` POST, `/api/notifications` GET, `/api/notifications/:id` PATCH, `/api/requests/:id/attachments` GET/POST, `/api/attachments/:id` GET. Existing request APIs are extended in place. UI adds SLA, analytics and notification pages; request detail supports escalation and attachments.

## Tests
`tests/unit/operations.test.ts` covers SLA calculation, escalation reason, file type and size rules. `tests/integration/level8-contract.test.ts` checks migration and API security contracts. Existing Level 5–7 tests and E2E flow remain in the project.

## Trade-offs / operational notes
- Local private disk storage keeps this course project self-contained; production deployments with multiple app instances should replace it with private object storage.
- SLA reminders use an idempotent scheduled endpoint rather than an in-process timer, avoiding duplicate timers across Nitro workers. A deployment must configure a scheduler to call it.
- SLA policy changes recalculate active request deadlines; already overdue tickets are left unchanged to avoid silently extending breached commitments.
