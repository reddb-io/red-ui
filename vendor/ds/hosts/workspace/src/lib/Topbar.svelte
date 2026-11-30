<script lang="ts">
  import { onMount } from 'svelte'
  import { useWorkspace } from './workspace-context'
  import { Button, Dialog, Icon, Kbd, Logo } from '@reddb-io/design-system/base'
  import Appearance from './Appearance.svelte'
  import ConnectDropdown from './ConnectDropdown.svelte'
  import StatusBar from './StatusBar.svelte'
  import Search from '@lucide/svelte/icons/search'
  import Settings from '@lucide/svelte/icons/settings'

  import { useRouter } from './router.svelte'

  const workspace = useWorkspace()
  const { theme } = workspace
  let settingsOpen = $state(false)

  let { showConnect = true, showCommands = true, showStatus = false }: {
    showConnect?: boolean
    showCommands?: boolean
    /** Show the connection's state inline; the entered workspace sets it. */
    showStatus?: boolean
  } = $props()

  const router = useRouter()
  onMount(() => workspace.on('red:open-application-settings', () => { settingsOpen = true }))

  function openPalette() {
    workspace.dispatch('red:open-palette')
  }

</script>

<header data-workspace-topbar class="flex flex-wrap items-center justify-between gap-2 p-[var(--reddb-spatial-inset-sm)] bg-elevation-base-surface border-b border-elevation-base-border relative z-10">
  <!-- One row on a phone too: the connection menu takes the room that is left
       and truncates, and the state beside it wraps to a second row only when it
       has something to say that does not fit. -->
  <div class="flex min-w-0 flex-[1_1_12rem] items-center gap-[var(--reddb-spatial-gap-md)]">
    <Logo
      layout="horizontal"
      size={16}
      on={theme.current}
      href={router.href({ view: 'collections' })}
      label="RedDB home"
      onclick={(e) => router.go({ view: 'collections' }, e)}
    />
    {#if showConnect}
      <div class="w-px h-[18px] bg-control-edge"></div>
      <ConnectDropdown />
    {/if}
  </div>
  {#if showStatus}<StatusBar />{/if}

  <div class="ms-auto flex shrink-0 items-center gap-[var(--reddb-spatial-gap-sm)]">
    <Button
      size="sm"
      type="button"
      onclick={() => settingsOpen = true}
      aria-haspopup="dialog"
      aria-expanded={settingsOpen}
      aria-label="Application settings"
    >
      <Icon icon={Settings} size="sm" />
    </Button>
    {#if showCommands}
    <Button
      size="sm"
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+K Control+K"
      onclick={openPalette}
    >
      <Icon icon={Search} size="sm" />
      <!-- A phone has room for the glyph only, and no keyboard to hint at. The
           label stays in the DOM so the button's name is always its content. -->
      <span class="max-sm:sr-only">Search or run</span>
      <span class="ml-1 hidden gap-0.5 md:inline-flex"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
    </Button>
    {/if}
  </div>
</header>

<Dialog bind:open={settingsOpen} title="Application settings" size="sm">
  <Appearance embedded />
</Dialog>
