<script lang="ts">
  import { onMount } from "svelte"
  import { studio } from "./widgets"
  const screens: Record<string, string> = {
    Dashboard: "dashboard",
    Projects: "projects",
    Teams: "teams",
    Search: "search",
    Calendar: "calendar",
    "Studio guide": "guide",
  }

  let root: HTMLDivElement
  let page = $state.raw(studio.snapshot())
  onMount(() => studio.connect(root, (next) => (page = next)))
  let screen = $derived(
    page.detail ? "detail" : (screens[page.title] ?? "records")
  )
</script>

<div bind:this={root} class="pl-shell pl-sidebar-provider">
  <span-widget name="sidebar"></span-widget>
  <section
    class="pl-dashboard-layout"
    data-shell-inset=""
    data-scroll="content"
  >
    <section class="pl-sidebar-inset">
      <header class="pl-page-header">
        <span-widget name="toggle"></span-widget>
        <div
          id="trail"
          class="row grow"
          data-page-title=""
          hidden={!page.detail}
        ></div>
        <h1 hidden={page.detail}>{page.title}</h1>
        {#if page.title === "Dashboard"}
          <button
            class="ui-button jump" data-search=""
            data-variant="outline"
            aria-label="Search or jump to"
            onclick={studio.search}
          >
            <span-widget name="searchIcon"></span-widget><span
              >Search or jump to...</span
            ><kbd class="ui-kbd">⌘ K</kbd>
          </button>
          <button
            class="ui-button inbox" data-notification=""
            data-variant="outline"
            data-size="icon"
            aria-label="Tasks"
            onclick={studio.tasks}
          >
            <span-widget name="tasksIcon"></span-widget><span
              class="ui-badge"
              data-variant="destructive">{page.tasks}</span
            >
          </button>
        {/if}
      </header>
      {#key page.route}<main
          class="pl-page-content workspace"
          class:project-view={page.detail}
          data-flush={page.split}
        >
          <span-widget name={screen}></span-widget>
        </main>{/key}
    </section>
  </section>
  <span-widget name="dialogs"></span-widget>
</div>
