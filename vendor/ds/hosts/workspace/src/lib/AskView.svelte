<script lang="ts">
  import { CodeBlock, codeGrammar } from "@reddb-io/design-system/base"
  import { Button as DSButton, Textarea as DSTextarea, Input, Select } from '@reddb-io/design-system/base'
  import { Icon as DSIcon } from '@reddb-io/design-system/base'
  import { useWorkspace } from './workspace-context'
  // Eixo 4 — the ASK chat. Starts as a centred full-screen conversation;
  // the moment an answer arrives grounded on sources, it splits into two
  // columns: the conversation (squeezed left) and the visualization of what
  // the answer was grounded on (right). Citation chips in the answer link a
  // claim to the exact source that supports it — "the logic it took".
  import { Badge, Disclosure } from '@reddb-io/design-system/base'
  import EmptyState from './EmptyState.svelte'
  import DisconnectedState from './DisconnectedState.svelte'
  import { accessLocked } from '@reddb-io/design-system/base/illustrations'

  import { parseAnswerSegments, parseUrn, validAskBudget, type AskEffort, type AskResponse } from './reddb/index'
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
  let running = $state<AbortController | undefined>()
  const sending = $derived(!!running)
  let effort = $state<AskEffort | ''>('')
  let budget = $state('')
  const budgetValid = $derived(!budget.trim() || validAskBudget(budget.trim()))
  let progress = $state('')
  let tools = $state<string[]>([])
  const stages: Record<string, string> = {
    preparing: 'Preparing the question',
    planning: 'Planning the next step',
    retrieving: 'Finding sources',
    synthesizing: 'Writing the answer',
  }
  $effect(() => {
    const client = connection.client
    const locked = secureStore.requiresUnlock
    if (!client || locked) return
    return () => {
      running?.abort()
      running = undefined
      newConversation()
    }
  })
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
  const canSend = $derived(connected && !locked && !sending && budgetValid && input.trim().length > 0)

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

  async function waitForTurn(signal: AbortSignal, result: Promise<AskResponse>) {
    signal.throwIfAborted()
    let cancel!: () => void
    const stopped = new Promise<never>((_, reject) => {
      cancel = () => reject(signal.reason)
      signal.addEventListener('abort', cancel, { once: true })
    })
    try {
      return await Promise.race([result, stopped])
    } finally {
      signal.removeEventListener('abort', cancel)
    }
  }

  function stop() {
    const controller = running
    if (!controller) return
    running = undefined
    const index = messages.findIndex((m) => m.pending)
    if (index !== -1) {
      messages[index] = { ...messages[index], pending: false, error: 'Stopped waiting for this answer.' }
    }
    controller.abort()
  }

  async function send() {
    const question = input.trim()
    const client = connection.client
    if (!question || !client || !canSend) return
    input = ''
    const userMsg: ChatMessage = { id: nextId++, role: 'user', text: question }
    const assistantMsg: ChatMessage = { id: nextId++, role: 'assistant', text: '', pending: true }
    messages = [...messages, userMsg, assistantMsg]
    const controller = new AbortController()
    running = controller
    progress = 'Waiting for the server'
    tools = []
    try {
      if (!continuation) throw new Error('This server cannot continue the conversation. Start a new conversation.')
      if ((effort || budget.trim()) && client.supportsAskControls !== true) {
        throw new Error('This client cannot enforce ASK effort or budget. Update the client to use these controls.')
      }
      const thread = continuation
      const response = await activity.track('ask', () => waitForTurn(controller.signal, client.ask(question, {
        thread,
        ...(effort ? { effort } : {}),
        ...(budget.trim() ? { budget_usd: budget.trim() } : {}),
        signal: controller.signal,
        onProgress: ({ event, name }) => {
          if (running !== controller || controller.signal.aborted) return
          if (event === 'tool') {
            tools = [...tools, name]
            progress = 'Using ' + name
          } else {
            progress = stages[name] ?? 'Working'
          }
        },
      })))
      if (running !== controller || client !== connection.client || secureStore.requiresUnlock) return
      continuation = response.continuation
      const idx = messages.findIndex((m) => m.id === assistantMsg.id)
      if (idx !== -1) {
        messages[idx] = { ...assistantMsg, pending: false, text: response.answer, response }
        if ((response.sources_flat?.length ?? 0) > 0) activeArtifact = idx
      }
    } catch (e) {
      if (running !== controller) return
      const idx = messages.findIndex((m) => m.id === assistantMsg.id)
      if (idx !== -1) {
        const error = e instanceof Error && 'status' in e && e.status === 404
          ? 'This server does not provide the ASK endpoint. Check the RedDB version.'
          : e instanceof Error ? e.message : String(e)
        messages[idx] = { ...assistantMsg, pending: false, error }
      }
    } finally {
      if (running === controller) running = undefined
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
                  disabled={!connected || locked || !budgetValid || sending}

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
                <div role="status" class="flex flex-wrap items-center gap-2 text-caption text-ink-muted">
                  <DSIcon icon={Sparkles} color="current" class="text-primary-text" />
                  {progress}
                </div>
                {#if tools.length}
                  <div class="flex flex-wrap gap-1">
                    {#each tools as tool, step (step)}
                      <Badge tone="neutral">{step + 1}. {tool}</Badge>
                    {/each}
                  </div>
                {/if}
              {:else if m.error}
                <div class="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-caption text-foreground">
                  <DSIcon icon={AlertTriangle} color="current" class="mt-0.5  shrink-0 text-primary-text" />
                  <span>{m.error}</span>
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
                  <Disclosure open={i === messages.length - 1} label={`Executed steps (${m.response.reasoning.steps.length})`}>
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
                            <CodeBlock code={JSON.stringify(args, null, 2)} language="Arguments" grammar={codeGrammar("json")} />
                          {/if}
                          {#if params.length}<CodeBlock code={JSON.stringify(params)} language="Parameters" grammar={codeGrammar("json")} />{/if}
                          {#if step.observation}<div>{step.observation.rows} rows{step.observation.truncated ? ' (truncated)' : ''}</div>{/if}
                        </li>
                      {/each}
                    </ol>
                  </Disclosure>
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
                  {#if m.response.budget_used_usd !== undefined && m.response.budget_usd !== undefined}
                    <span class="font-mono">Estimated USD {m.response.budget_used_usd.toFixed(6)} of {m.response.budget_usd.toFixed(6)}</span>
                  {:else if m.response.cost_usd !== undefined}<span class="font-mono">{fmtCost(m.response.cost_usd)}</span>{/if}
                </div>
              {/if}
            </div>
          {/if}
        {/each}
      </div>
    </div>

    <!-- Composer -->
    <div class="border-t border-muted bg-background/80 p-3 backdrop-blur">
      <div class={['mx-auto mb-2 flex flex-wrap items-center gap-2 text-caption text-ink-muted', squeezed ? 'max-w-none' : 'max-w-2xl'].join(' ')}>
        <label class="flex items-center gap-1">
          Effort
          <Select size="sm" aria-label="Effort" bind:value={effort} disabled={sending}>
            <option value="">Server default</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="xhigh">Extra high</option>
            <option value="xxhigh">Maximum</option>
          </Select>
        </label>
        <label class="flex items-center gap-1">
          Budget (USD/turn)
          <Input size="sm" inputmode="decimal" aria-label="Budget in USD per turn"
            class="w-[12ch]" placeholder="Default" disabled={sending} aria-invalid={!budgetValid} bind:value={budget} />
        </label>
        {#if messages.length}
          <DSButton class="ml-auto" variant="ghost" size="sm" type="button" disabled={sending} onclick={newConversation}>New conversation</DSButton>
        {/if}
        {#if !budgetValid}
          <span role="alert" class="basis-full text-foreground">Enter a non-negative USD amount with up to six decimals, for example 0.05.</span>
        {/if}
      </div>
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
        {#if sending}
          <DSButton variant="secondary" size="sm" type="button" onclick={stop}>Stop</DSButton>
        {:else}
        <DSButton variant="primary" size="sm"
          type="button"
          onclick={send}
          disabled={!canSend}

        >
          <DSIcon icon={CornerDownLeft} color="current" class="" />
          Ask
        </DSButton>
        {/if}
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
