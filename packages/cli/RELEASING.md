# Releasing the SpanUI CLI

[SpanUI CLI release](https://github.com/xvelopers/SpanUI/actions/workflows/cli-release.yml) uses Node.js 24. Changes to the CLI and its inputs on main run the package checks automatically. The website package stays private.

## Test a release

1. Set the version in `packages/cli/package.json` and merge to main.
2. Open the workflow and check the package job. The job builds the exports, installs the tarball offline, tests the installed CLI and MCP server, and runs an npm publishing dry run. The artifact includes the tarball and SHA256SUMS.
3. For a local check run `npm ci`, `npm run generate`, `npm run build:cli` and `npm run test:cli` at the repository root.

## First release

1. Verify the npm account, enable two-factor authentication and check the package name. Run the workflow manually on main with mode `github` and the exact version. This creates a GitHub release tagged `cli-v<version>` with the tested tarball and checksum.
2. Download both files from that release to a clean directory. Check the SHA-256 digest against SHA256SUMS. Use `npm login` and verify the account with `npm whoami`. Publish the downloaded tarball interactively, for example `npm publish ./spanui-0.1.0.tgz --access public --ignore-scripts`. Verify with `npm view spanui@0.1.0 dist.integrity`.
3. Before the next npm release, configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) under the package settings. Choose GitHub Actions, owner `xvelopers`, repository `SpanUI`, workflow filename `cli-release.yml`, no environment, and allow `npm publish`. Configure this close to the next release because npm requires a successful first publish within two days. The workflow uses OIDC and needs no npm token.

## Subsequent releases

Choose **Run workflow** on main, enter the new version and select the mode.

- **check** builds and tests the package without publishing.
- **github** creates a GitHub release only. Use this for the first release or for recovery after a successful npm publish if the GitHub release step failed. Verify the checksum against the published package before recovery.
- **npm-and-github** publishes the tested package with provenance, then creates the GitHub release. Check both the registry and release assets after the run. Use a new version for each new npm release.
