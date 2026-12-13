# Independent PureUI project

PureUI uses one npm package for the TanStack Start site, export generator and tests. The React and Vue outputs have no site dependencies. The site uses local fonts, a theme provider, native buttons, the PureUI component catalog and a small set of documentation routes. The generator reads [the example catalog](examples/catalog.json) directly. Adding or removing an example requires updating its entry and template together.

## Migration checks on 13 December 2026

Before the framework migration, the original and independent builds had the same 312 sitemap URLs. All 198 component files, their modular versions and API descriptions matched byte for byte. The 1,618 ZIP archives contained the same 5,992 paths and files. Twelve entries changed only in embedded artwork. The six [illustrated avatars and gradient](assets/avatars/README.md) replace the older demo imagery. Original attribution is retained in the [project credits](../README.md#credits) and [license](../LICENSE.md).

The TanStack build retained all 312 sitemap paths. Comparing the generated files with the independent project before the framework change showed identical source downloads, API files and all 5,992 entries across the 1,618 ZIPs. The site now serves syntax highlighting as static JSON at `/highlight/{key}.json`.

The build uses no upstream checkout, registry generator, MDX content, hosted font service or workspace packages. Generated files are ignored. Use the [release checks](../README.md#build-and-verify) to recreate them and verify changes.

Public deployment, physical device checks and screen-reader testing are separate from the local migration. See [QA notes](QA.md).
