# Change Requests

> **Instructions for the LLM:** When processing this file, implement each outstanding change request in order. For each one:
> 1. Ask clarifying questions if anything is ambiguous — do not assume.
> 2. Check `design/references/` for any supporting context (images, logs, screenshots) mentioned in the request.
> 3. Check `design/assets/` for any app files (images, fonts, static files) that need to be integrated into the project. Always keep the originals in `design/assets/`.
> 4. Implement the code changes in `src/`.
> 5. Update `design/prd.md` to reflect the change.
> 6. Move the completed request from **Outstanding** to **Finalized** below, assigning it the next sequential `CR-NNN` number (based on the highest existing number in **Finalized**; start at `CR-001` if none exist).
> 7. Update `README.md` to reflect the current state of the project.
> 8. Append an entry to `design/changelog.md`.
>
> **Numbering:** Change requests in **Outstanding** are unnumbered. Numbers are assigned only when a request is moved to **Finalized**. This prevents misnumbering when multiple requests are added concurrently.

---

## Outstanding

<!-- Add change requests here using the format below (do NOT include a CR number):

### Short title
**Priority:** P0 / P1 / P2
**Description:** What needs to change and why.
**References:** (optional) List any files in design/references/ that provide context.
**Assets:** (optional) List any files in design/assets/ to integrate into the project.
**Acceptance criteria:**
- [ ] Criterion 1
- [ ] Criterion 2

-->

---

## Finalized

### CR-001: Implement PRD
**Priority:** P0
**Description:** Initial implementation of the full PRD — project scaffolding, worker code, configuration, and documentation.
**Completed:** 2026-03-24
**Files created:** `package.json`, `tsconfig.json`, `wrangler.toml`, `.env.deploy`, `.gitignore`, `LICENSE`, `src/index.ts`, `README.md`, `design/changelog.md`
**Acceptance criteria:**
- [x] Worker builds successfully (`wrangler deploy --dry-run`)
- [x] FR-001 through FR-007 implemented in `src/index.ts`
- [x] `wrangler.toml` has route, vars, and observability configured
- [x] `.env.deploy` has real-to-placeholder mappings for account ID, domain, zone
- [x] README documents setup, secrets, and development workflow
