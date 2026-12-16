# Releasing the SpanUI CLI

[Prepare SpanUI release](https://github.com/xvelopers/SpanUI/actions/workflows/release-please.yml) runs on pushes to `main`. Release Please opens or updates a release PR for conventional commits. Use `fix:` for patches, `feat:` for minor releases and `feat!:` for breaking changes. Use `docs:` or `chore:` for changes that do not need a package release.

## Review and merge

1. Check the release PR's changelog, version and package changes. The root package, lockfile, CLI package and release manifest share one version. The root package stays private.
2. Merge the PR when you want to publish. Release Please creates the GitHub release and `cli-v<version>` tag. The workflow dispatches [SpanUI CLI release](https://github.com/xvelopers/SpanUI/actions/workflows/cli-release.yml) at that tag.
3. The CLI workflow builds the component exports, installs the tarball offline and tests the installed CLI and MCP server. It publishes the tested tarball to npm with provenance, compares its integrity against npm and attaches the tarball and `SHA256SUMS` to the release.

## Refresh the website after publication

The homepage reads the CLI package version at build time. After npm confirms the release, check out the merged release commit and run `npm run build` again. A build from before the release PR still links to the previous tag.

Before deploying the Worker, run `node tools/production-test.mjs` to check the static homepage against the CLI version and `node tools/mcp-test.mjs --http` to check the hosted MCP implementation. After deployment verify the public release badge and link on both domains and check the live MCP guides.

## Repository setup

- Enable **Allow GitHub Actions to create and approve pull requests** in the repository's Actions settings. The workflow creates the PR. A maintainer decides when to merge.
- Configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) for the `spanui` package with GitHub owner `xvelopers`, repository `SpanUI`, workflow `cli-release.yml`, no environment and permission to publish. Authentication uses OIDC.

## Checks and recovery

Ordinary pushes that change CLI inputs run package checks without publishing. For a local check, run `npm ci`, `npm run generate`, `npm run build:cli` and `npm run test:cli` from the repository root with Node.js 24.

Prefer rerunning failed jobs to reuse the original artifact. If dispatch failed, select the existing release tag in **SpanUI CLI release**, enter its exact numeric version and choose the matching mode.

- **check** builds and tests without publishing. This also works on main.
- **npm-and-github** publishes and uploads assets. Use only if this version is absent from npm.
- **github** restores assets after a successful npm publish. The tarball must match npm's integrity hash.
