---
name: pureui
description: Use when adding, composing, or customizing PureUI components, forms, and blocks in a React or Vue project. Applies to the native browser PureUI library and its local MCP server.
---

# PureUI

Match the existing project framework and import conventions. Components target React 19 or Vue 3.5+ with embedded CSS. They use browser APIs and need no extra UI packages.

## Find the right source

- With the PureUI MCP server, call `search_components` with a name or intent. Read `describe_component` for the actual props, events, family, and related examples. Use `list_examples` to select a variant.
- For shared files request `get_component` with `format: "manifest"` first, then `format: "files"`. Set `example: true` to include a working example. For a block or page use `get_page` with `mode: "manifest"` then `mode: "full"`. Request original assets with `includeAssets` where supported.
- Without MCP, read `/llms.txt` and `/llms-full.txt` from the project's PureUI site. Use `/standalone/{framework}-{id}-api.json` for the current interface. The demo ZIP at `/standalone/{framework}-{id}-demo.zip` contains all local imports. In this repository, generated files are under `public/standalone` after the standalone build.

## Compose and verify

- Reuse existing local modules. Compare contents before replacing customized components. Keep one copy of each dependency and helper, including `form-validation.ts`. If a single file is requested use the standalone export. For grouped imports follow the family archive's directory layout.
- Use the framework-specific useForm in use-form.ts with the shared createForm in form-validation.ts. Attach form.ref once and give each control a name. Request get_page in full mode for modular forms, including the listed helpers. For a single helper with its dependencies inlined pass `format: "standalone"`. Request individual modules with `get_form_module` for React, Vue or browser JavaScript. Use optional validators, field arrays, schema adapters and draft persistence only when needed. Validate submitted data on the server.
- For layouts request get_layout. Compose stack, inline, grid, container, page-header and page-content with app-shell, dashboard-layout, sidebar-layout, auth-layout, side-panel-layout, block-page or block. Use format files for modular dependencies. Use get_page for layout-01 (shell), layout-02 (record panels) or layout-03 (movable workspace). Keep the form around the entire BlockPage, use stable section IDs and scope storage keys to the user and page.
- Keep CardHeader, CardContent and CardFooter as direct children of Card. Place DropdownMenuTrigger first, then DropdownMenuContent with its items. Use FieldLegend first in a FieldSet. Connect FieldLabel and FieldError to their control using unique IDs and aria-describedby.
- Match the actual event contract for each framework. Apply shared theme variables on a common ancestor. Preserve native keyboard operation, focus return and reduced motion.
- Check type safety, keyboard interaction, validation and narrow layouts in the host app. When editing the PureUI repository, change canonical sources under `components` or generators under `tools`, rebuild, and verify both copy formats.
