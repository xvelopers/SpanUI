<script lang="ts">
  import { onMount } from "svelte"
  import { workspace } from "./widgets"
  let root: HTMLDivElement
  let page = $state.raw(workspace.snapshot())
  onMount(() => workspace.connect(root, (next) => (page = next)))
  let screen = $derived(
    page.route === "settings"
      ? "settings"
      : page.route === "new"
        ? "new"
        : page.tool
          ? "tool"
          : page.document
            ? "document"
            : "welcome"
  )
</script>

<div
  bind:this={root}
  class="pl-shell workspace"
  data-theme={page.theme}
  style:--primary={page.colors["--primary"]}
  style:--primary-foreground={page.colors["--primary-foreground"]}
  style:--field={page.colors["--field"]}
  ondragover={(e) => e.preventDefault()}
  ondrop={workspace.drop}
>
  <span-widget name="rail"></span-widget>
  <span-widget name="titlebar"></span-widget>
  <div class="body">
    <section
      class="pl-dashboard-layout surface"
      data-shell-inset=""
      data-scroll="content"
      inert={page.overlay}
    >
      {#if !page.editing}<header class="row strip">
          {#if page.heading}
            <button
              class="ui-button"
              data-size="icon-sm"
              data-variant="ghost"
              aria-label={page.route === "settings"
                ? "Back from settings"
                : "Back to start"}
              onclick={workspace.back}
              ><span-widget name="back"></span-widget></button
            >
            <strong class="truncate">{page.heading}</strong>
          {:else}<button
              class="ui-button"
              data-size="icon-sm"
              data-variant="ghost"
              aria-label="Open a PDF"
              onclick={workspace.open}
              ><span-widget name="plus"></span-widget></button
            >{/if}
          {#if page.resume}<button
              class="ui-button resume"
              data-variant="outline"
              data-size="sm"
              onclick={workspace.resume}>Resume draft</button
            >{/if}
        </header>{/if}
      {#key page.route}<main class="pl-page-content" data-flush="true">
          <span-widget name={screen}></span-widget>
        </main>{/key}
    </section>
    {#if page.overlay}<button
        class="scrim"
        aria-label="Close panel"
        onclick={workspace.hide}
      ></button>{/if}
    {#if page.discover}<span-widget name="discover"></span-widget>{/if}
  </div>
  <input id="picker" hidden type="file" multiple onchange={workspace.picked} />
  <input id="folder" hidden type="file" multiple onchange={workspace.picked} />
  <span-widget name={page.dialog}></span-widget>
</div>
