# Branch protection — required setup

PRs go to `dev`, the default branch, and so does the changesets version PR. Once that merges, a maintainer
fast-forwards `master` to `dev`, which publishes to npm and deploys gentleduck.org. A fast-forward keeps both
branches on the same commits, so a release leaves nothing on `master` for `dev` to catch up on, and the
changesets a release consumed never come back.

Configure on GitHub: **Settings → Branches → Add rule** for `dev` and for `master`.

## Required for `master`

GitHub has no fast-forward merge button, and its squash and rebase merges write new commits, so `master` takes
no PRs. It takes only a maintainer's fast-forward to `dev`.

- **Restrict who can push**: maintainers only
- **Require linear history**: on
- **Allow force pushes**: off
- **Allow deletions**: off

## Required for `dev`

- **Require a pull request before merging**
  - Require approvals: **1**
  - Dismiss stale pull request approvals when new commits are pushed: **on**
  - Require review from Code Owners: **on** (if `.github/CODEOWNERS` present)
- **Require status checks to pass before merging**
  - Require branches to be up to date: **on**
  - Required checks:
    - `lint` (from `CI`)
    - `build` (from `CI`)
    - `test` (from `CI`)
    - `analyze` (from `CodeQL`)
    - `dependency-review` (from `Dependency Review`)
    - `lint` (from `Lint PR title`)
- **Require conversation resolution before merging**: on
- **Require signed commits**: on
- **Require linear history**: on (squash + rebase merges only)
- **Lock branch**: off
- **Do not allow bypassing the above settings**: on
- **Restrict who can push**: maintainers only
- **Allow force pushes**: off
- **Allow deletions**: off

## Repository settings

- **General → Pull Requests**
  - Allow squash merging: **on** (default)
  - Allow rebase merging: **on**
  - Allow merge commits: **off**
  - Always suggest updating pull request branches: **on**
  - Automatically delete head branches: **on**
- **Code security and analysis**
  - Dependency graph: **on**
  - Dependabot alerts: **on**
  - Dependabot security updates: **on**
  - Dependabot version updates: **on** (managed by `.github/dependabot.yml`)
  - Code scanning (CodeQL): **on** (managed by `.github/workflows/codeql.yml`)
  - Secret scanning: **on**
  - Secret scanning push protection: **on**
  - Private vulnerability reporting: **on**

## Tags

Protect tags matching `v*` and `@gentleduck/*`:

- **Settings → Tags → New rule** → pattern `v*` and `@gentleduck/*`
  - Only repository admins and the release workflow can create matching tags.

## CodeRabbit (free for public OSS repos)

CodeRabbit reviews PRs automatically. Configured via `.coderabbit.yaml`.
Install the GitHub App once per org: https://github.com/marketplace/coderabbit

## OSSF Scorecard

Public, scheduled supply-chain security analysis. Configured via `.github/workflows/scorecard.yml`.
Results published to the OpenSSF Scorecard API.

## Required repo secrets

| Secret | Purpose |
|---|---|
| `TURBO_TOKEN` | Remote cache (optional) |
| `TURBO_TEAM` | Remote cache team (optional) |

Publishing needs no secret. The publish job of `.github/workflows/publish.yml` signs in to npm through trusted
publishing: each package on npmjs.com names `gentleeduck/duck-ui`, `publish.yml` and the `npm` environment as its
trusted publisher. A new package needs that once, as its owner, with npm 11.15 or later:

```sh
npm trust github @gentleduck/<name> --repo gentleeduck/duck-ui --file publish.yml --env npm --allow-publish
```

npm drops a new link that no publish uses within 2 days, so make it just before the package's next release.

A package's `repository.url` has to name `gentleeduck/duck-ui`, or npm refuses the publish.
