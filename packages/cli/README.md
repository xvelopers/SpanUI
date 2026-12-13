# SpanUI

Copy editable components into React 19, Vue 3.5+ or plain HTML projects. Each file includes its own CSS. The CLI works offline after installation and includes a read-only MCP server.

[Browse components](https://spanui.com) · [Installation](https://spanui.com/docs/installation) · [GitHub](https://github.com/xvelopers/SpanUI)

## Quick start

Use Node.js 22.12 or later. Run these commands from your application folder once the SpanUI CLI is installed.

```sh
npx spanui search "searchable dropdown"
npx spanui view combobox --framework vue
npx spanui add button combobox --framework vue --dry-run
npx spanui add button combobox --framework vue
```

SpanUI reads React or Vue from your local package.json. An index.html without either dependency selects HTML. For mixed projects or an empty directory, specify the framework explicitly. Run `npx spanui init --framework vue` to save defaults in `spanui.json`. Initialization is optional.

## Add a button

Choose one command for your app.

| Project | Command | Result |
| --- | --- | --- |
| React | `npx spanui add button -f react` | `src/components/ui/button.tsx` |
| Vue | `npx spanui add button -f vue` | `src/components/ui/button.vue` |
| HTML | `npx spanui add button -f html` | `ui/button.html` |

Import `{ Button }` from `./components/ui/button` in `src/App.tsx` or import `Button` from `./components/ui/button.vue` in `src/App.vue`. For HTML, paste the generated snippet into the body and keep any script immediately after the markup.

## Inspect and customize

- `spanui list` lists all component IDs.
- `spanui view button --source -f react` prints the exact file.
- `spanui add color-picker -f html --dir widgets` chooses a folder within this project.
- `spanui diff button` compares the local file with this release using Git.

Use `--dry-run` with init or add to preview destinations. Identical files are skipped. A conflicting file stops the whole batch before writing. To merge changes, copy into another directory and compare the files. SpanUI never installs runtime dependencies or replaces existing files.

## Coding assistants

Configure a local stdio client to launch the installed executable with `spanui mcp`. For a project-local installation you can set the command to `npx` with arguments `["--offline", "spanui", "mcp"]`. The server shares the packaged components, examples and guides. It does not write files.

See [MCP tools](https://spanui.com/docs/mcp) and [the library index](https://spanui.com/llms.txt).

## License

MIT. Includes work adapted from [shadcn/ui](https://github.com/shadcn-ui/ui) and icons from Lucide and Tabler. License notices ship in the package.
