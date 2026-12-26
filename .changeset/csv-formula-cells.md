---
"@falihinlabs/ui": patch
---

DataTable CSV export writes text that starts with `=`, `+`, `-` or `@` as plain text, so spreadsheets no longer run it as a formula. Numbers are unchanged.
