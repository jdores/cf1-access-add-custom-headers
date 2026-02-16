---
description: Push code to the remote repository
---

Before pushing, follow these steps in order:

1. **Configure remote:**
   - If a repository URL was provided as an argument (`$1`):
     - Check if a remote `origin` already exists.
     - If it does and it differs from the provided URL, show the current remote URL and the new URL, then **ask the user for confirmation** before overwriting it.
     - If no remote exists, set `origin` to the provided URL.
   - If no argument was provided:
     - If no remote has been configured yet, ask the user for the repository URL and set it up.
2. **Secrets audit:** Scan the entire project directory for passwords, secrets, API keys, tokens, and credentials. Report any findings and stop — do not push until the user confirms the issue is resolved.
3. **Push:** If the audit is clean, push the current branch to the remote.
