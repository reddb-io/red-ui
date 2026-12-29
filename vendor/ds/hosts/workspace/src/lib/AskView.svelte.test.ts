import { afterEach, expect, test, vi } from 'vitest'
import { flushSync, mount, unmount } from 'svelte'
import AskView from './AskView.svelte'
import { useWorkspace } from './workspace-context'

const client = vi.hoisted(() => ({ ask: vi.fn(), supportsAskControls: true as boolean | undefined }))
const { ask } = client
vi.mock('./workspace-context', async () => {
  const { ActivityStore } = await import('./activity.svelte')
  const activity = new ActivityStore()
  return {
    useWorkspace: () => ({
      activity,
      connection: { client, connected: true },
      secureStore: { requiresUnlock: false },
    }),
  }
})

let component: ReturnType<typeof mount>
afterEach(async () => {
  client.supportsAskControls = true
  ask.mockReset()
  await unmount(component)
  document.body.innerHTML = ''
})

test('ASK validates the amount and can stop a turn while tools are running', async () => {
  component = mount(AskView, { target: document.body })
  flushSync()
  const budget = document.querySelector<HTMLInputElement>('input[aria-label="Budget in USD per turn"]')!
  const suggestion = [...document.querySelectorAll('button')].find(b => b.textContent?.includes('most rows'))!
  budget.value = '-1'
  budget.dispatchEvent(new Event('input', { bubbles: true }))
  flushSync()
  expect(suggestion.disabled).toBe(true)
  budget.value = '0.012345'
  budget.dispatchEvent(new Event('input', { bubbles: true }))
  const select = document.querySelector<HTMLSelectElement>('select[aria-label="Effort"]')!
  select.value = 'high'
  select.dispatchEvent(new Event('change', { bubbles: true }))
  flushSync()
  let finish!: (result: unknown) => void
  ask.mockImplementationOnce((_, options) => new Promise((resolve) => {
    finish = resolve
    options.onProgress({ event: 'tool', name: 'reddb_catalog' })
  }))
  suggestion.click()
  flushSync()
  expect(ask).toHaveBeenCalledWith('Which collections hold the most rows?', expect.objectContaining({
    thread: 'new', effort: 'high', budget_usd: '0.012345',
  }))
  expect(document.body.textContent).toContain('reddb_catalog')
  const stop = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Stop')!
  expect(useWorkspace().activity.inflight).toBe(1)
  stop.click()
  flushSync()
  expect(ask.mock.calls[0][1].signal.aborted).toBe(true)
  expect(document.body.textContent).toContain('Stopped waiting')
  expect(document.body.contains(stop)).toBe(false)
  await vi.waitFor(() => expect(useWorkspace().activity.inflight).toBe(0))
  finish({ answer: 'late reply', continuation: 'ignored' })
  await Promise.resolve()
  flushSync()
  expect(document.body.textContent).not.toContain('late reply')
  expect(ask).toHaveBeenCalledTimes(1)
})

test('a host client without controls cannot send even a zero budget turn', () => {
  client.supportsAskControls = undefined
  component = mount(AskView, { target: document.body })
  flushSync()
  const budget = document.querySelector<HTMLInputElement>('input[aria-label="Budget in USD per turn"]')!
  budget.value = '0'
  budget.dispatchEvent(new Event('input', { bubbles: true }))
  flushSync()
  const suggestion = [...document.querySelectorAll('button')].find(b => b.textContent?.includes('most rows'))!
  suggestion.click()
  flushSync()
  expect(ask).not.toHaveBeenCalled()
  expect(document.body.textContent).toContain('cannot enforce')
})

test('a decimal in the error is not an HTTP status', async () => {
  component = mount(AskView, { target: document.body })
  flushSync()
  ask.mockRejectedValueOnce(new Error('Budget needed $0.004040000'))
  const suggestion = [...document.querySelectorAll('button')].find(b => b.textContent?.includes('most rows'))!
  suggestion.click()
  await vi.waitFor(() => expect(document.body.textContent).toContain('$0.004040000'))
})
