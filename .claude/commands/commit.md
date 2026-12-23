Create a git commit. Use the provided message as the commit message, or derive a conventional commit message from the staged diff if no message is given.

If no $ARGUMENTS provided, run `git diff --staged` to understand the changes, then write a concise conventional commit message (type: description) and commit.
If $ARGUMENTS provided, use it directly as the commit message.

Commit with:
```bash
git commit -m "$ARGUMENTS"
```
