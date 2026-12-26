# Contributing

## Setup

```bash
npm install
npm run typecheck
npm test
```

## Branches

- `main` holds released versions only.
- `dev` is the integration branch. Branch from it and choose `dev` as the base of your pull request; GitHub suggests `main` by default.
- Only `dev` and `hotfix/<topic>` branches are merged into `main`. CI rejects anything else.
- Name branches `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `refactor/<topic>` or `chore/<topic>`.

Do not push directly to `main` or `dev`, and never force-push them.

## Commits

Commits follow [Conventional Commits](https://www.conventionalcommits.org), and CI checks them.

```text
feat(select): add a loading state
fix(dialog): return focus to the trigger on close
```

Common types are `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci` and `chore`. Use the imperative mood, and keep each commit to one purpose. Mark a breaking change with `!`, as in `feat(table)!: rename the rows prop`.

## Pull requests

1. Open an issue first for anything larger than a small fix.
2. Keep each pull request to one purpose, and link the issue with `Closes #<number>`.
3. Run `npm run changeset` if the change affects users of the package. Choose `patch` for a fix, `minor` for a feature and `major` for a breaking change. Before 1.0.0, use `minor` for breaking changes.
4. Wait for CI to pass. Pull requests are merged with a merge commit, and the branch is then deleted.

## Releases

Maintainers only:

1. Run `npm run version` on a release branch. It updates the version and `CHANGELOG.md`.
2. Merge it into `dev`, then open a pull request from `dev` to `main`.
3. After the merge, publish to npm, tag `vX.Y.Z` and create a GitHub release.
