# SpanUI

Copy editable components into React 19, Vue 3.5+ or plain HTML projects. Each file includes its own CSS. The CLI works offline after installation and includes a read-only MCP server.

[Browse components](https://spanui.com) · [Installation](https://spanui.com/docs/installation) · [GitHub](https://github.com/xvelopers/SpanUI)

## Quick start

Open a terminal in your project folder. Use Node.js 22.12 or later and npm.

```bash
npx spanui@latest init
npx spanui@latest add button
```

The first command saves your framework and destination folder in `spanui.json`. The second adds an editable button with its own CSS.

You can skip `init` and run `add` directly. SpanUI detects the framework from your project. To choose it explicitly, use `-f`.

| Project | Command | Default file |
| --- | --- | --- |
| React | `npx spanui@latest add button -f react` | `src/components/ui/button.tsx` |
| Vue | `npx spanui@latest add button -f vue` | `src/components/ui/button.vue` |
| HTML | `npx spanui@latest add button -f html` | `ui/button.html` |

For React and Vue, `spanui add split-layout` writes to the `layouts/` subfolder of your configured UI directory. For example, `spanui add button split-layout -f vue --dir ui` creates `ui/button.vue` and `ui/layouts/split-layout.vue`. Each CLI file is standalone.

The dashboard widgets `metric-card` and `chart-panel` install directly in the UI directory alongside `card`.

See the [installation guide](https://spanui.com/docs/installation) for the next step. Add `--dry-run` to preview files before writing.

Import `{ Button }` from `./components/ui/button` in `src/App.tsx` or import `Button` from `./components/ui/button.vue` in `src/App.vue`. For HTML, paste the generated snippet into the body and keep any script immediately after the markup.

## Inspect and customize

```bash
npx spanui@latest search "searchable dropdown"
npx spanui@latest view combobox
```

- `npx spanui@latest list` lists component and layout IDs for your framework.
- `npx spanui@latest view button --source -f react` prints the exact file.
- `npx spanui@latest add color-picker -f html --dir widgets` chooses a folder within this project.
- `npx spanui@latest diff button` compares the local file with this release using Git.

Use `--dry-run` with init or add to preview destinations. Identical files are skipped. A conflicting file stops the whole batch before writing. To merge changes, copy into another directory and compare the files. SpanUI never installs runtime dependencies or replaces existing files.

## Coding assistants

Start the read-only server with `npx spanui@latest mcp`. For a project-local installation you can set the command to `npx` with arguments `["--offline", "spanui", "mcp"]`. The server shares the packaged components, examples and guides. It does not write files.

See [MCP tools](https://spanui.com/docs/mcp) and [the library index](https://spanui.com/llms.txt).

## License

MIT. Includes work adapted from [shadcn/ui](https://github.com/shadcn-ui/ui) and icons from Lucide and Tabler. License notices ship in the package.
