# PureUI

Read [README.md](README.md) before changing tooling. Run `npm run generate` after editing manual sources. Add regression tests for component fixes in React and Vue and verify both copy formats.

The site uses TanStack Start and Vite. Prerender every route in src/lib/paths.ts and keep dist/client deployable on its own. Run npm run test:production against the static output.
