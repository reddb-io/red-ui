<script lang="ts">
  import { CodeBlock } from "@reddb-io/design-system/base"
  import { Button as DSButton, Textarea as DSTextarea } from '@reddb-io/design-system/base'
  import { Icon as DSIcon } from '@reddb-io/design-system/base'
  import { useWorkspace } from './workspace-context'
  // Eixo 4 — the ASK chat. Starts as a centred full-screen conversation;
  // the moment an answer arrives grounded on sources, it splits into two
  // columns: the conversation (squeezed left) and the visualization of what
  // the answer was grounded on (right). Citation chips in the answer link a
  // claim to the exact source that supports it — "the logic it took".
  import { Badge } from '@reddb-io/design-system/base'
  import EmptyState from './EmptyState.svelte'
  import DisconnectedState from './DisconnectedState.svelte'
  import { accessLocked } from '@reddb-io/design-system/base/illustrations'

  import { parseAnswerSegments, parseUrn, type AskResponse } from './reddb/index'
  import Sparkles from '@lucide/svelte/icons/sparkles'
  import CornerDownLeft from '@lucide/svelte/icons/corner-down-left'
  import AlertTriangle from '@lucide/svelte/icons/alert-triangle'

  const workspace = useWorkspace()
  const { activity, connection, secureStore } = workspace

  interface ChatMessage {
    id: number
    role: 'user' | 'assistant'
    text: string
    response?: AskResponse
    error?: string
    pending?: boolean
  }

  let messages = $state<ChatMessage[]>([])
  let input = $state('')
  let sending = $state(false)
  let activeArtifact = $state<number | null>(null)
  let highlightMarker = $state<number | null>(null)
  let nextId = 0
  let continuation = $state<string | undefined>('new')

  function newConversation() {
    messages = []
    continuation = 'new'
    activeArtifact = null
    highlightMarker = null
    input = ''
  }

  const connected = $derived(connection.connected)
  const locked = $derived(secureStore.requiresUnlock)
  const canSend = $derived(connected && !locked && !sending && input.trim().length > 0)

  // Split as soon as any answer carries grounding sources.
  const splitOpen = $derived(
    messages.some((m) => m.role === 'assistant' && (m.response?.sources_flat?.length ?? 0) > 0),
  )
  const artifactMessage = $derived(
    activeArtifact !== null
      ? messages[activeArtifact]
      : [...messages].reverse().find((m) => (m.response?.sources_flat?.length ?? 0) > 0),
  )

  const SUGGESTIONS = [
    'What changed in the last hour?',
    'Which collections hold the most rows?',
    'Summarize the most recent errors.',
  ]

  async function send() {
    const question = input.trim()
    const client = connection.client
    if (!question || !client || sending) return
    input = ''
    const userMsg: ChatMessage = { id: nextId++, role: 'user', text: question }
    const assistantMsg: ChatMessage = { id: nextId++, role: 'assistant', text: '', pending: true }
    messages = [...messages, userMsg, assistantMsg]
    sending = true
    try {
      if (!continuation) throw new Error('This server cannot continue the conversation. Start a new conversation.')
      const thread = continuation
      const response = await activity.track('ask', () => client.ask(question, { thread }))
      if (client !== connection.client || secureStore.requiresUnlock) return
      continuation = response.continuation
      const idx = messages.findIndex((m) => m.id === assistantMsg.id)
      if (idx !== -1) {
        messages[idx] = { ...assistantMsg, pending: false, text: response.answer, response }
        if ((response.sources_flat?.length ?? 0) > 0) activeArtifact = idx
      }
    } catch (e) {
      const idx = messages.findIndex((m) => m.id === assistantMsg.id)
      if (idx !== -1) {
        messages[idx] = { ...assistantMsg, pending: false, error: (e as Error).message }
      }
    } finally {
      sending = false
    }
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (canSend) void send()
    }
  }

  function focusSource(messageIndex: number, marker: number) {
    activeArtifact = messageIndex
    highlightMarker = marker
  }

  /** Pretty-print JSON content, else return the raw string. */
  function formatContent(content: string): string {
    try {
      return JSON.stringify(JSON.parse(content), null, 2)
    } catch {
      return content
    }
  }

  function fmtCost(usd: number | undefined): string {
    if (usd === undefined) return ''
    return usd < 0.01 ? `$${usd.toFixed(4)}` : `$${usd.toFixed(2)}`
  }

  const SOURCE_TONE: Record<string, 'info' | 'success' | 'neutral' | 'warning'> = {
    table: 'info',
    document: 'success',
    vector: 'neutral',
    graph_node: 'warning',
    graph_edge: 'warning',
    kv: 'neutral',
  }
</script>

{#snippet conversation(squeezed: boolean)}
  <div class="flex h-full flex-col">
    <div class="flex-1 overflow-auto">
      <div class={['mx-auto flex flex-col gap-4 p-4', squeezed ? 'max-w-none' : 'max-w-2xl'].join(' ')}>
        {#if messages.length === 0}
          <div class="flex flex-col items-center gap-4 py-16 text-center">
            <div class="flex size-12 items-center justify-center rounded-full border border-control-edge bg-elevation-base-surface">
              <DSIcon icon={Sparkles} color="current" class=" text-primary-text" />
            </div>
            <div>
              <div class="text-heading text-foreground">Ask your database</div>
              <div class="mt-1 text-caption text-ink-muted">Grounded answers with citations to the rows, docs, and vectors behind them.</div>
            </div>
            <div class="flex flex-wrap justify-center gap-1.5">
              {#each SUGGESTIONS as s}
                <DSButton variant="secondary" size="sm"
                  type="button"
                  onclick={() => { input = s; if (canSend) void send() }}
                  disabled={!connected || locked}

                >{s}</DSButton>
              {/each}
            </div>
          </div>
        {/if}

        {#each messages as m, i (m.id)}
          {#if m.role === 'user'}
            <div class="flex justify-end">
              <div class="max-w-[85%] rounded-lg rounded-br-sm border border-control-edge bg-muted px-3 py-2 text-body text-foreground">{m.text}</div>
            </div>
          {:else}
            <div class="flex flex-col gap-1.5">
              {#if m.pending}
                <div class="flex items-center gap-2 text-caption text-ink-muted"><DSIcon icon={Sparkles} color="current" class=" animate-pulse text-primary-text" /> thinking…</div>
              {:else if m.error}
                <div class="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-caption text-foreground">
                  <DSIcon icon={AlertTriangle} color="current" class="mt-0.5  shrink-0 text-primary-text" />
                  <span>{m.error.includes('404') || m.error.includes('route not found') ? 'This reddb has no AI endpoint (/ai/ask). Configure a provider to enable Ask.' : m.error}</span>
                </div>
              {:else if m.response}
                <div class="text-body text-foreground">
                  {#each parseAnswerSegments(m.response.answer) as seg}
                    {#if seg.type === 'text'}{seg.value}{:else}<DSButton variant="ghost" size="sm"
                      type="button"
                      onclick={() => focusSource(i, seg.marker)}
                      title="Jump to source {seg.marker}"
                      class="mx-0.5 min-w-4 align-super"
                    >{seg.marker}</DSButton>{/if}
                  {/each}
                </div>
                {#if m.response.reasoning?.steps?.length}
                  <details open={i === messages.length - 1}>
                    <summary class="cursor-pointer text-caption">Executed steps ({m.response.reasoning.steps.length})</summary>
                    <ol class="list-decimal space-y-2 pl-5">
                      {#each m.response.reasoning.steps as step (step.sequence)}
                        {@const args = step.arguments}
                        {@const sql = step.sql ?? (typeof args?.sql === 'string' ? args.sql : undefined)}
                        {@const params = step.params ?? (Array.isArray(args?.params) ? args.params : [])}
                        <li>
                          <code>{step.tool}</code>
                          {#if step.purpose}<div>{step.purpose}</div>{/if}
                          {#if sql}
                            <CodeBlock code={sql} language="SQL" />
                          {:else if args && Object.keys(args).length}
                            <CodeBlock code={JSON.stringify(args, null, 2)} language="Arguments" />
                          {/if}
                          {#if params.length}<CodeBlock code={JSON.stringify(params)} language="Parameters" />{/if}
                          {#if step.observation}<div>{step.observation.rows} rows{step.observation.truncated ? ' (truncated)' : ''}</div>{/if}
                        </li>
                      {/each}
                    </ol>
                  </details>
                {/if}
                <div class="flex flex-wrap items-center gap-1.5 text-caption text-ink-muted">
                  {#if m.response.validation && !m.response.validation.ok}
                    <Badge tone="warning">unverified citations</Badge>
                  {/if}
                  {#if m.response.sources_flat?.length}
                    <DSButton variant="ghost" size="sm" type="button"  onclick={() => { activeArtifact = i; highlightMarker = null }}>
                      {m.response.sources_flat.length} source{m.response.sources_flat.length === 1 ? '' : 's'}
                    </DSButton>
                  {/if}
                  {#if m.response.provider}<span class="font-mono">{m.response.provider}{m.response.model ? `·${m.response.model}` : ''}</span>{/if}
                  {#if m.response.cache_hit}<span>cached</span>{/if}
                  {#if m.response.cost_usd !== undefined}<span class="font-mono">{fmtCost(m.response.cost_usd)}</span>{/if}
                </div>
              {/if}
            </div>
          {/if}
        {/each}
      </div>
    </div>

    <!-- Composer -->
    <div class="border-t border-muted bg-background/80 p-3 backdrop-blur">
      {#if messages.length}
        <DSButton variant="ghost" size="sm" type="button" disabled={sending} onclick={newConversation}>New conversation</DSButton>
      {/if}
      <div class={['mx-auto flex items-end gap-2', squeezed ? 'max-w-none' : 'max-w-2xl'].join(' ')}>
        <DSTextarea
          bind:value={input}
          aria-label="Ask about this database"
          onkeydown={onKeydown}
          rows={1}
          placeholder={connected ? 'Ask anything about this database…' : 'Connect to ask'}
          disabled={!connected || locked}
          class="max-h-32 min-h-9 flex-1 resize-none"
        ></DSTextarea>
        <DSButton variant="primary" size="sm"
          type="button"
          onclick={send}
          disabled={!canSend}

        >
          <DSIcon icon={CornerDownLeft} color="current" class="" />
          Ask
        </DSButton>
      </div>
    </div>
  </div>
{/snippet}

{#snippet visualization()}
  <div class="flex h-full flex-col overflow-hidden bg-elevation-base-surface">
    {#if artifactMessage?.response}
      {@const r = artifactMessage.response}
      <div class="flex items-center justify-between border-b border-muted px-4 py-2.5">
        <span class="text-eyebrow text-ink-muted">grounding · {r.sources_flat.length} source{r.sources_flat.length === 1 ? '' : 's'}</span>
        <span class="text-caption text-ink-muted">{r.provider ?? ''}{r.model ? ` · ${r.model}` : ''}</span>
      </div>
      <div class="flex-1 overflow-auto p-3">
        <div class="grid gap-2">
          {#each r.sources_flat as src, si (src.urn + si)}
            {@const ref = parseUrn(src.urn)}
            <div class={[
              'rounded border bg-background p-2.5 transition-colors',
              highlightMarker === si + 1 ? 'border-primary' : 'border-muted',
            ].join(' ')}>
              <div class="mb-1.5 flex items-center gap-2">
                <span class="inline-flex px-[var(--reddb-spatial-inset-xs)] items-center justify-center rounded bg-primary/15 text-caption text-primary-text">{si + 1}</span>
                <Badge tone={SOURCE_TONE[src.kind] ?? 'neutral'}>{src.kind}</Badge>
                {#if ref}<span class="text-code text-ink-muted">{ref.collection}<span class="text-ink-muted">/{ref.id}</span></span>{/if}
                {#if src.score !== undefined}<span class="ml-auto text-caption text-ink-muted">score {src.score.toFixed(2)}</span>{/if}
              </div>
              <CodeBlock code={formatContent(src.content)} />
            </div>
          {/each}
        </div>
      </div>
    {:else}
      <div class="flex h-full items-center justify-center text-caption text-ink-muted">no grounding to show</div>
    {/if}
  </div>
{/snippet}

<div class="h-full overflow-hidden bg-background text-foreground">
  {#if locked}
    <div class="p-6"><EmptyState illustration={accessLocked} title="Locked" message="Unlock the secure store to ask." /></div>
  {:else if !connected}
    <div class="grid h-full place-items-center overflow-auto p-6"><DisconnectedState message="Connect to a reddb instance to ask grounded questions with citations to your data." /></div>
  {:else if splitOpen}
    <div class="grid h-full grid-cols-[minmax(340px,42%)_1fr] overflow-hidden">
      <div class="min-h-0 border-r border-muted">{@render conversation(true)}</div>
      <div class="min-h-0">{@render visualization()}</div>
    </div>
  {:else}
    {@render conversation(false)}
  {/if}
</div>
