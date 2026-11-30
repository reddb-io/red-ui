<script lang="ts">
  import { onMount } from 'svelte'
  import { useWorkspace } from './workspace-context'
  import { Button, Dialog, Icon, Kbd, Navbar } from '@reddb-io/design-system/base'
  import Appearance from './Appearance.svelte'
  import ConnectDropdown from './ConnectDropdown.svelte'
  import StatusBar from './StatusBar.svelte'
  import Search from '@lucide/svelte/icons/search'
  import Settings from '@lucide/svelte/icons/settings'

  import { useRouter } from './router.svelte'

  const workspace = useWorkspace()
  const { theme } = workspace
  let settingsOpen = $state(false)

  let { showConnect = true, showCommands = true, showStatus = false, showLogo = true }: {
    showConnect?: boolean
    showCommands?: boolean
    /** Show the connection's state inline; the entered workspace sets it. */
    showStatus?: boolean
    /** Show the standard RedDB Logo and home link. */
    showLogo?: boolean
  } = $props()

  const router = useRouter()
  onMount(() => workspace.on('red:open-application-settings', () => { settingsOpen = true }))

  function openPalette() {
    workspace.dispatch('red:open-palette')
  }

</script>

{#snippet connectionControls()}
  <div class="flex min-w-0 flex-wrap items-center gap-[var(--reddb-spatial-gap-sm)]">
    {#if showConnect}<ConnectDropdown />{/if}
    {#if showStatus}<StatusBar />{/if}
  </div>
{/snippet}

<header data-workspace-topbar class="relative z-10">
  <Navbar
    label="Workspace controls"
    collapse="expanded"
    logo={showLogo && {
      href: router.href({ view: 'collections' }),
      label: 'RedDB home',
      on: theme.current,
      onselect: (event) => router.go({ view: 'collections' }, event),
    }}
    leading={showConnect || showStatus ? connectionControls : undefined}
  >
    {#snippet actions()}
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
    {/snippet}
  </Navbar>
</header>

<Dialog bind:open={settingsOpen} title="Application settings" size="sm">
  <Appearance embedded />
</Dialog>
