---
description: Implement outstanding change requests
---

Read the following files:
- @design/prd-creator.md — your instructions and behavioral rules
- @design/rules.md — repository rules you must follow
- @design/prd.md — the current PRD
- @design/change-request.md — outstanding change requests to implement

Check `design/references/` for any supporting context referenced in the change requests.
Check `design/assets/` for any app files that need to be integrated into the project (keep originals in place).

Implement the outstanding change requests. For each one:
1. Ask clarifying questions if anything is ambiguous
2. Integrate any files from `design/assets/` into the appropriate destination
3. Implement the code changes in `src/`
4. If you created or modified `wrangler.toml`, update `.env.deploy` with a `REAL_VALUE=PLACEHOLDER` entry for every deployment-specific value (account_id, custom domains, KV/R2/D1 namespace IDs, etc.). Follow the placeholder naming conventions in `design/rules.md`. Do this immediately — don't defer to push time.
5. Update `design/prd.md` to reflect the new state
6. Move the request from **Outstanding** to **Finalized** in `design/change-request.md`, assigning it the next sequential CR-NNN number (based on the highest existing number in Finalized; start at CR-001 if none exist)
7. Update `README.md` to reflect the current state of the project
8. Log what you did in `design/changelog.md`
