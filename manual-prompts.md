# Manual Prompts

> **Note:** This file is kept as a reference. If you're using OpenCode, use the `/kickoff`, `/resume`, `/change`, and `/push` commands instead — they do the same thing automatically.

## Starting the PRD discovery

In OpenCode, type:

```
/kickoff
```

Or copy and paste this as your first message to any LLM:

---

Read the following two files:
- `design/prd-creator.md` — your instructions, PRD format, and behavioral rules
- `design/initial-idea.md` — my product idea

Follow the process and rules defined in `design/prd-creator.md`.

Start with the Discovery phase — ask me clarifying questions before proposing anything. When I'm satisfied with the direction, I'll say "generate PRD" and you should write the output to `design/prd.md`.

---

## Resuming in a new session

In OpenCode, type:

```
/resume
```

Or copy and paste this:

---

Read the following files to understand the current state of this project:
- `design/prd-creator.md` — your instructions and behavioral rules
- `design/rules.md` — repository rules you must follow
- `design/prd.md` — the current PRD
- `design/changelog.md` — log of all changes made so far
- `design/change-request.md` — outstanding and finalized change requests

Then explore the `src/` directory to understand the current codebase — read the key files and familiarize yourself with the project structure, architecture, and implementation patterns already in place.

Once you've reviewed everything, give me a brief summary of:
1. What has been built so far
2. What outstanding change requests remain
3. Any questions you have before continuing

Do not make any changes yet — wait for my instructions.

---

## Processing change requests

In OpenCode, type:

```
/change
```

Or copy and paste this:

---

Read the following files:
- `design/prd-creator.md` — your instructions and behavioral rules
- `design/rules.md` — repository rules you must follow
- `design/prd.md` — the current PRD
- `design/change-request.md` — outstanding change requests to implement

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

---

## Pushing code to remote

In OpenCode, type:

```
/push
```

Or with a target repository:

```
/push https://github.com/user/repo
```

Or copy and paste this:

---

Before pushing, follow these steps in order:

1. **Configure remote:**
   - If I provide a repository URL below, use it. Check if a remote `origin` already exists — if it does and it differs from the URL I provided, show me the current and new URLs and ask for confirmation before overwriting.
   - If I don't provide a URL and no remote has been configured yet, ask me for the repository URL and set it up.
2. **Sanitize `wrangler.toml` using `.env.deploy`:**
   - Read `.env.deploy` from the project root. This file contains `REAL_VALUE=PLACEHOLDER` mappings (one per line, comments start with `#`).
   - For each mapping, replace every occurrence of the real value with its placeholder in `wrangler.toml`.
   - If `.env.deploy` does not exist, warn me and stop — do not push without sanitizing.
3. **Verify README.md documents all placeholders:**
   - Read the sanitized `wrangler.toml` and collect every placeholder value (strings matching `<your-...>` or generic stand-ins like `maps.example.com`).
   - Read `README.md` and check that it includes instructions for the user to configure each placeholder (e.g., how to obtain their account ID, how to create KV/R2/D1 namespaces and update the IDs, how to set their custom domain).
   - If any placeholder is missing from the README instructions, add or update the relevant section in `README.md` before proceeding.
4. **Secrets audit:** Scan the entire project directory for passwords, secrets, API keys, tokens, and credentials. Report any findings and stop — do not push until I confirm the issue is resolved.
5. **Commit and push:** Stage all changes (including the sanitized `wrangler.toml` and any README updates), commit, and push the current branch to the remote.
6. **Restore `wrangler.toml` from `.env.deploy`:**
   - After the push completes, reverse the mappings: replace each placeholder with its real value in `wrangler.toml`.
   - Do **not** commit or push this restore — it is only for local use.

**Target repository URL (optional):** *(paste URL here or leave blank)*
