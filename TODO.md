# TODO

## 0.1.1-rc.3
- [x] Set the version to `0.1.1-rc.3`
- [x] Take new `components-light.png` and `components-dark.png`, the chevrons in them are at the old position
- [ ] Read the package contents, then `npm stage publish --tag next`
- [ ] Download the staged package and install it in another project
- [ ] The owner approves it on npm

## 0.1.1
- [ ] Use `0.1.1-rc.3` on falihinlabs.com: `Code`, `TableOfContents`, `PageLinks` and the fields
- [ ] Fix what that shows, in another rc if needed
- [ ] Release to `main` before the final publish, because the README on npm loads its pictures from `main`
- [ ] Publish `0.1.1` as `latest`, then add the tag and the GitHub release

## Documentation site, ui.falihinlabs.com
- [x] Replace the old `zfui` package with `@falihinlabs/ui`
- [x] New name, logo and red accent
- [x] Add the missing pages: MultiCombobox, PageLinks, Pagination, PasswordInput, SaveButton, ServerDataTable, TableOfContents, TrendChart
- [ ] Build it as static files and put it online
- [ ] Link to it from the README and from `homepage` in `package.json`

## Later
- [ ] Update the Radix UI packages, then check the menus, dialogs and fields with the keyboard
