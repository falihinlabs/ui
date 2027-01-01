# @falihinlabs/ui

## 0.2.0-rc.1

### Minor Changes

- New component Diagram: flowcharts, sequences and other diagrams from text in the colors of the theme. It is built on Mermaid, and boxes of a flowchart can be `accent`, `muted` or `code`.

## 0.1.1

### Patch Changes

- a95a488: DataTable CSV export writes text that starts with `=`, `+`, `-` or `@` as plain text, so spreadsheets no longer run it as a formula. Numbers are unchanged.
- 4f3408d: The eye button of PasswordInput has the same size and distance from the edge as the chevron of Select and Combobox.
- Marquee pauses under the mouse and the keyboard focus. Its styles moved into a CSS layer, so utilities can override them.
- Code colors 22 languages without another package, says when copying failed, and its texts follow `LocaleProvider`. `highlightCode` returns the colored parts.
- New components: TableOfContents and PageLinks.
- The chevrons of Select, Combobox and MultiCombobox and the eye of PasswordInput sit closer to the edge.
- The "Show more" row of Combobox follows `LocaleProvider`. It was always Indonesian.
- The tooltip of LineChart and BarChart sits above the point and glides to the next one. Sparkline has a tooltip too, with optional `labels`.
- New component ProgressCircle: a ring with a percentage, or a spinner without `value`. Progress has a `size`.
- New components: StatCard, FileUpload, Breadcrumb, DatePicker, DateRangePicker, NumberInput and Table.
- `url` of ServerDataTable can be a function that loads the rows. Input takes a `ref`.
