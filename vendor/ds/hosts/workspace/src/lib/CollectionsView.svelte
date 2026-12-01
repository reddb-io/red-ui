<script lang="ts">
  import ApplicationWorkspace from '@reddb-io/design-system/app/ApplicationWorkspace'
  import { SplitView } from '@reddb-io/design-system/app'
  import { Popover } from '@reddb-io/design-system/base'
  import SchemaTree from './SchemaTree.svelte'
  import ResultsPane from './ResultsPane.svelte'

  let { fraction = $bindable() }: { fraction: number } = $props()
</script>

<ApplicationWorkspace landmarks={false} label="Collections workspace"
  class="h-full bg-background text-foreground"
  contentClass="h-full overflow-hidden">
  {#snippet toolbar()}
    <div class="p-[var(--reddb-spatial-inset-sm)] @3xl/application-workspace:hidden">
      <Popover triggerLabel="Browse collections" contentLabel="Collections" align="start" class="max-h-[60vh] overflow-auto">
        <SchemaTree />
      </Popover>
    </div>
  {/snippet}
  {#snippet content()}
    <SplitView label="Resize collections panel" bind:fraction min={0.18} max={0.55}
      class="min-h-0 flex-1 @max-3xl/application-workspace:[&>div:has(>[data-collections-panel])]:hidden @max-3xl/application-workspace:[&>[data-split-view-divider]]:hidden @max-3xl/application-workspace:[&>div:has(>[data-collections-results])]:grow">
      {#snippet start()}
        <div role="group" aria-label="Collections" data-collections-panel class="min-h-full bg-elevation-sunken-surface">
          <SchemaTree />
        </div>
      {/snippet}
      {#snippet end()}
        <div data-collections-results class="h-full min-h-0"><ResultsPane /></div>
      {/snippet}
    </SplitView>
  {/snippet}
</ApplicationWorkspace>
