Stage files for commit. If arguments are provided, stage those specific files; otherwise stage all changes.

```bash
git add ${args:-"."}
git status
```
