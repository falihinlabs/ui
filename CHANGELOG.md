# @falihinlabs/ui

## 0.1.1

### Patch Changes

- a95a488: DataTable CSV export writes text that starts with `=`, `+`, `-` or `@` as plain text, so spreadsheets no longer run it as a formula. Numbers are unchanged.
- 4f3408d: The eye button of PasswordInput has the same size and distance from the edge as the chevron of Select and Combobox.
- Marquee pauses under the mouse and the keyboard focus. Its styles moved into a CSS layer, so utilities can override them.
