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

1. On a branch from `dev`, set the version to `X.Y.Z-rc.N` and complete `CHANGELOG.md`.
2. Read `npm pack --dry-run`, run `npm audit`, then upload with `npm stage publish --tag next`. The package is not public yet.
3. Get it with `npm stage download <id>`, read it and install it in another project. Reject it if something is wrong, and continue with the next `rc`.
4. Approve it with `npm stage approve <id>`.
5. When the release candidate works, set the final version, open a pull request from `dev` to `main`, and publish the same way without `--tag next`.
6. Tag `vX.Y.Z` and create a GitHub release.
