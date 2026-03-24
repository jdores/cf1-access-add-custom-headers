# New Project Template

A reusable project template for building Cloudflare Developer Platform products using an AI-assisted workflow. The idea is to go from a raw product idea to a technical PRD to working code, with an LLM as your collaborator at every step.

## How it works

1. **Write your idea** in `design/initial-idea.md`
2. **Run `/kickoff`** — the LLM reads your idea and asks clarifying questions (Discovery phase)
3. **Say "generate PRD"** — the LLM writes a structured PRD to `design/prd.md`
4. **Write change requests** in `design/change-request.md` as you iterate
5. **Run `/change`** — the LLM implements the requests, updates the PRD, and logs everything
6. **Starting a new session?** Run `/resume` first to get the LLM up to speed, then `/change`

Every decision, change, and its rationale lives in files — not buried in chat history.

## Project structure

```
project-root/
├── .opencode/
│   └── commands/
│       ├── kickoff.md            /kickoff — start PRD discovery
│       ├── resume.md             /resume  — catch up a new LLM session
│       ├── change.md             /change  — implement change requests
│       └── push.md               /push    — push code to remote repository
├── design/
│   ├── rules.md                  repository rules for the LLM
│   ├── prd-creator.md            instructions and PRD format for the LLM
│   ├── initial-idea.md           your raw product idea (you create this)
│   ├── prd.md                    generated PRD (kept up to date)
│   ├── change-request.md         outstanding and finalized change requests
│   ├── changelog.md              log of all code changes
│   ├── references/               context for the LLM (screenshots, logs, mockups)
│   └── assets/                   app files for the LLM to integrate (originals stay here)
├── .env.deploy                    real-to-placeholder mappings for wrangler.toml (gitignored)
├── manual-prompts.md             copy-paste prompts for non-OpenCode tools
└── src/
    └── ...                       implemented code
```

## OpenCode commands

This template includes four custom [OpenCode](https://opencode.ai) commands in `.opencode/commands/`:

### `/kickoff`

Starts the PRD discovery phase. The LLM reads `design/prd-creator.md` and `design/initial-idea.md`, then asks you clarifying questions before proposing anything. When you're satisfied, say "generate PRD" and it writes the output to `design/prd.md`.

### `/resume`

Catches up a new LLM session on the current project state. The LLM reads the PRD, changelog, and change requests, then explores the existing code in `src/`. It gives you a summary of what's been built, what's outstanding, and any questions — without making changes until you say so. Run this at the start of every new session before `/change`.

### `/change`

Processes outstanding change requests. The LLM reads the current PRD and `design/change-request.md`, implements each request, updates the PRD and `README.md`, moves completed requests to the Finalized section, and logs everything to `design/changelog.md`.

### `/push`

Pushes code to the remote repository. The LLM will never push code unless you explicitly run this command.

- `/push` — on first push, asks for the repository URL interactively
- `/push <url>` — sets `origin` to the given URL (asks for confirmation if a different remote already exists)

Before every push, it:
1. **Sanitizes `wrangler.toml`** — reads `.env.deploy` and replaces real deployment values (account IDs, namespace IDs, custom domains) with generic placeholders so secrets never reach the remote repository. If `.env.deploy` is missing, the push stops.
2. **Verifies `README.md`** — checks that every placeholder in the sanitized `wrangler.toml` is documented in the README with setup instructions.
3. **Audits for secrets** — scans the project for passwords, API keys, tokens, and credentials — stops if anything is found.
4. **Restores `wrangler.toml`** — after pushing, reverses the placeholder replacements so the local copy stays deployable.

## Using without OpenCode

If you're using Cursor, Claude, ChatGPT, or any other tool, copy and paste the prompts from `manual-prompts.md` instead.

## Getting started

```bash
git clone https://github.com/jdores/new-project-template.git my-new-project
cd my-new-project
```

Then:
1. Edit `design/initial-idea.md` with your product idea
2. Open OpenCode and run `/kickoff`

## Key conventions

- **`design/references/`** is for context only (screenshots, logs, mockups) — these files are never deployed
- **`design/assets/`** is for app files the LLM should integrate into the project — originals always stay here
- **`design/prd.md`** is always kept up to date — it represents the current spec, not the original
- **`design/changelog.md`** tracks every code change with timestamps, files modified, and linked requirements
- **`design/change-request.md`** — change requests are added unnumbered; sequential CR-NNN IDs are assigned by the LLM only when a request is finalized
- **`design/rules.md`** defines repository rules the LLM must always follow (MIT license, secrets audit, push policy, Wrangler version policy, observability)
- **`.env.deploy`** maps real deployment values to placeholders (e.g., `abc123=<your-account-id>`) — gitignored, never committed
- Code is **never pushed** without an explicit `/push` command
- All projects use the **MIT License**
