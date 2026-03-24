---
description: Start PRD discovery from initial idea
---

Read the following two files:
- @design/prd-creator.md — your instructions, PRD format, and behavioral rules
- @design/initial-idea.md — my product idea

Follow the process and rules defined in `design/prd-creator.md`.

Before starting discovery, create a `.env.deploy` file in the project root with this content:

```
# Deployment-specific values for wrangler.toml
#
# This file maps real deployment values to the placeholder strings used in git.
# The /push command reads this file to sanitize wrangler.toml before pushing
# and restore real values afterward.
#
# Format: REAL_VALUE=PLACEHOLDER
# Lines starting with # are comments. Blank lines are ignored.
#
# Entries are added automatically as wrangler.toml is created and updated.
# See design/rules.md for placeholder naming conventions.

# Account

# Routes

# KV Namespaces

# D1 Databases

# R2 Buckets

# Queues

# Other Bindings
```

Start with the Discovery phase — ask me clarifying questions before proposing anything. When I'm satisfied with the direction, I'll say "generate PRD" and you should write the output to `design/prd.md`.
