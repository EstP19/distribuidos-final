# On-Device Storage Change Authoring Template

Use [`task.md`](task.md) with `work_unit_type: local-storage-change` and `database_change: true` when a local schema changes. Add:

- exact storage technology and Expo 57-compatible version;
- key/database namespace and guardian, care-space, child, conversation, or plan partitioning;
- schema version, migration direction, transaction boundary, idempotency, and interrupted-migration recovery;
- data classification, encryption at rest, retention, expiry, quota, backup behavior, and exclusion from cloud backup where required;
- logout, revocation, child deletion, account change, and uninstall behavior;
- conflict and reconciliation rules for queued writes;
- proof that cached or queued data is never clinical calculation authority;
- migration fixtures from every supported prior version plus corrupt/partial/low-storage cases;
- exact reset and inspection commands that do not print sensitive values;
- explicit statement that the leaf does not modify Supabase schema.

A local migration is forward-safe and recoverable; destructive reset is allowed only when the product contract explicitly permits losing that local class of data.
