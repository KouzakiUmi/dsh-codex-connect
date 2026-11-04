// @vitest-environment jsdom
import { Context, Service } from '@deepseek-ai/cordis'
import { afterEach, expect, it, vi } from 'vitest'
import { apply, inject } from '../src/client/index.tsx'
import { OPENAI_CODEX_SETTINGS_NAMESPACE } from '../src/settings-contract.ts'

// Image rendering belongs to browser tests; this fixture exercises registration lifetimes.
vi.mock('../src/client/CodexImageToolView.tsx', () => ({ CodexImageToolView: () => null }))
vi.mock('../src/client/CodexImageTurnTail.tsx', () => ({ CodexImageTurnTail: () => null }))

type Entry = { name: string; id?: string; key?: string; label?: () => string; inject?: (sessionId?: string) => Record<string, unknown> }
class SlotsFixture extends Service {
  readonly entries = new Map<string, Entry>()
  readonly declarations = new Set<string>(['settings.models.footer'])
  private readonly pending = new Set<{ name: string; callback: () => (() => void); off: (() => void) | undefined }>()
  constructor(ctx: Context) { super(ctx, 'slots') }
  inject(name: string, callback: () => (() => void)): void {
    this.ctx.effect(() => {
      const watch = { name, callback, off: undefined as (() => void) | undefined }
      this.pending.add(watch)
      if (this.declarations.has(name)) watch.off = callback()
      return () => { watch.off?.(); this.pending.delete(watch) }
    }, 'fixture: slot availability')
  }
  declare(name: string): void {
    this.declarations.add(name)
    for (const watch of this.pending) if (watch.name === name && !watch.off) watch.off = watch.callback()
  }
  withdraw(name: string): void {
    this.declarations.delete(name)
    for (const watch of this.pending) if (watch.name === name) { watch.off?.(); watch.off = undefined }
  }
  register(entry: Entry): () => void {
    const key = `${entry.name}:${entry.id ?? entry.key}`
    this.entries.set(key, entry)
    return () => { this.entries.delete(key) }
  }
}
class RemoteFixture extends Service {
  constructor(ctx: Context) { super(ctx, 'remote') }
  $on(): () => void { return () => undefined }
}
class RemoteSessionFixture extends Service {
  readonly store = { model: 'gpt-5.6-sol' }
  constructor(ctx: Context) { super(ctx, 'remote.session') }
}
class ModelDirectoriesFixture extends Service {
  static inject = ['remote', 'remote.session']
  constructor(ctx: Context) { super(ctx, 'modelDirectories') }
  directoryFor(): { store: unknown } {
    return { store: (this.ctx.remote.session as unknown as { store: unknown }).store }
  }
}
let ctx: Context | undefined

afterEach(async () => {
  await ctx?.fiber.dispose()
  ctx = undefined
  vi.unstubAllGlobals()
})

async function fixture() {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ status: 'signed-out', accounts: [] })))
  ctx = new Context()
  const root = ctx
  await root.plugin(SlotsFixture)
  const slots = root.get('slots') as unknown as SlotsFixture
  root.provide('locale', { register: () => () => undefined, bind: () => (key: string) => key === 'title' ? 'Codex Connect' : key })
  const get = vi.fn(() => ({ getSnapshot: () => ({ status: 'loading' }), subscribe: () => () => undefined }))
  const whileServed = vi.fn(() => { throw new Error('discovery must not wait for settings.describe') })
  root.provide('configForms', {
    get,
    describe: () => ({ getSnapshot: () => ({ status: 'idle', view: undefined, error: null }), subscribe: () => () => undefined }),
    whileServed,
  })
  const plugin = await root.plugin({ name: 'codex-section-fixture', inject, apply })
  return { root, slots, get, whileServed, plugin }
}

it('reports its settings entry without session services or a completed namespace read', async () => {
  const { slots, get, whileServed, plugin } = await fixture()
  const key = 'settings.section:codex-connect'
  expect(slots.entries.has(key)).toBe(false)
  slots.declare('settings.section')
  const section = slots.entries.get(key)
  // A driven-out assertion: the entry must exist, not merely resolve to undefined.
  expect(section).toBeDefined()
  expect(section!.label?.()).toBe('Codex Connect')
  expect(get).toHaveBeenCalledWith(OPENAI_CODEX_SETTINGS_NAMESPACE)
  expect(whileServed).not.toHaveBeenCalled()
  expect([...slots.entries.keys()].some(key => key.startsWith('settings.plugins.tab:'))).toBe(false)
  const shared = slots.entries.get('settings.models.footer:dsh-codex-connect-account')!.inject?.()
  expect(section!.inject?.().account).toBe(shared?.account)
  expect(section!.inject?.().configScope).toBe(shared?.configScope)
  slots.withdraw('settings.section')
  expect(slots.entries.has(key)).toBe(false)
  slots.declare('settings.section')
  expect(slots.entries.has(key)).toBe(true)
  await plugin.dispose()
  expect(slots.entries.has(key)).toBe(false)
})

it('keeps the settings entry while session-dependent slots stay absent', async () => {
  // The DSH Go probe can close before any session service exists; the section is the only thing
  // that must survive, so assert absence of the image slots rather than trusting the stub.
  const { slots } = await fixture()
  slots.declare('settings.section')
  slots.declare('tool.call.toolview')
  slots.declare('conversation.chat.turnTail')
  slots.declare('conversation.input.right')
  expect(slots.entries.has('settings.section:codex-connect')).toBe(true)
  expect(slots.entries.has('tool.call.toolview:codex_connect_image_generate')).toBe(false)
  expect(slots.entries.has('conversation.chat.turnTail:codex-connect-generated-images')).toBe(false)
  expect(slots.entries.has('conversation.input.right:openai-codex-quota')).toBe(false)
  expect(slots.entries.has('conversation.input.right:openai-codex-fast-mode')).toBe(false)
  expect(slots.entries.has('conversation.input.right:openai-codex-context-indicator')).toBe(false)
})

it('activates session features later without replacing the settings owner', async () => {
  const { root, slots } = await fixture()
  slots.declare('settings.section')
  slots.declare('tool.call.toolview')
  slots.declare('conversation.chat.turnTail')
  slots.declare('conversation.input.right')
  const section = slots.entries.get('settings.section:codex-connect')!
  const initial = section.inject?.()
  expect(slots.entries.has('tool.call.toolview:codex_connect_image_generate')).toBe(false)
  expect(slots.entries.has('conversation.input.right:openai-codex-quota')).toBe(false)
  await root.plugin(RemoteFixture)
  const remoteSession = await root.plugin(RemoteSessionFixture)
  await root.plugin(ModelDirectoriesFixture)
  const sessions = {}
  root.provide('sessions', sessions)
  await vi.waitFor(() => expect(slots.entries.has('conversation.input.right:openai-codex-quota')).toBe(true))
  const quota = slots.entries.get('conversation.input.right:openai-codex-quota')!.inject?.('session-1')
  expect(quota?.directory).toEqual({ model: 'gpt-5.6-sol' })
  const image = slots.entries.get('tool.call.toolview:codex_connect_image_generate')!.inject?.()
  // The image view receives the very service object the host provided, not a copy or undefined.
  expect(image?.sessions).toBe(sessions)
  expect(image?.configScope).toBe(initial?.configScope)
  expect(section.inject?.().account).toBe(initial?.account)
  await remoteSession.dispose()
  await vi.waitFor(() => expect(slots.entries.has('conversation.input.right:openai-codex-quota')).toBe(false))
  expect(slots.entries.get('settings.section:codex-connect')).toBe(section)
})
