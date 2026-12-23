Create a GitHub pull request using the `gh` CLI targeting the main branch.

1. Run `git log main..HEAD --oneline` and `git diff main...HEAD` to understand all changes on this branch.
2. Draft a clear PR title (under 70 chars) and a body with a short summary and test plan.
3. Create the PR:

```bash
gh pr create --base main --title "<title>" --body "<body>"
```

Return the PR URL when done.
