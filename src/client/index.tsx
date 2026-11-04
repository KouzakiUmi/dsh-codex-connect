/** Browser half: Codex Connect's independent settings and conversation controls. */

import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings-models/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-tool/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-connection/client'
// Type-only: pulls the conversation input-region SlotMap declaration.
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
// Type-only: pulls the independent completed-Turn tail SlotMap declaration.
import type {} from '@deepseek-ai/dsh-client-ui-chat/client'
// Type-only: pulls ctx.modelDirectories and its session directory contract.
import type {} from '@deepseek-ai/dsh-client-ui-model-selection/client'
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import { OPENAI_CODEX_SETTINGS_NAMESPACE } from '../settings-contract.ts'
import type { OpenAICodexSettingsConfig } from '../settings-contract.ts'
import { OpenAICodexSettingsSection } from './OpenAICodexSettingsSection.tsx'
import type { OpenAICodexSettingsSectionInjected } from './OpenAICodexSettingsSection.tsx'
import { OpenAICodexQuotaIndicator } from './OpenAICodexQuotaIndicator.tsx'
import type { OpenAICodexQuotaIndicatorInjected } from './OpenAICodexQuotaIndicator.tsx'
import { OpenAICodexFastModeToggle } from './OpenAICodexFastModeToggle.tsx'
import { OpenAICodexContextIndicator } from './OpenAICodexContextIndicator.tsx'
import type { OpenAICodexContextIndicatorInjected } from './OpenAICodexContextIndicator.tsx'
import type { OpenAICodexFastModeToggleInjected } from './OpenAICodexFastModeToggle.tsx'
import { en, zh } from './locales.ts'
import type { OpenAICodexSettingsKey } from './locales.ts'
import { CodexImageToolView } from './CodexImageToolView.tsx'
import type { CodexImageToolViewInjected } from './CodexImageToolView.tsx'
import { CodexImageTurnTail } from './CodexImageTurnTail.tsx'
import type { CodexImageTurnTailProps } from './CodexImageTurnTail.tsx'
import { OpenAICodexUpdateOverlay } from './OpenAICodexUpdateNotice.tsx'
import { OpenAICodexUpdateStore } from './update-store.ts'
import { CODEX_CONNECT_VERSION } from '../version.ts'
import { OpenAICodexAccountStore } from './account-store.ts'
import { OpenAICodexModelsCard } from './OpenAICodexModelsCard.tsx'
import { PublishedAdaptiveTaskControl as AdaptiveTaskControl } from './PublishedAdaptiveTaskControl.tsx'
import { OpenAICodexConfigForm } from './config-form.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** OpenAI Codex account page copy. */
    'settings.openai-codex': OpenAICodexSettingsKey
  }
}

/** Stable browser-plugin name. */
export const name = 'dsh-codex-connect-client'
/** Client services required by the independent settings contribution. */
export const inject = ['slots', 'locale', 'configForms']

/** Register one Codex Connect settings section using the shared account owner. */
export function apply(ctx: ClientContext): void {
  const namespace = 'settings.openai-codex'
  const updater = new OpenAICodexUpdateStore(CODEX_CONNECT_VERSION)
  const account = new OpenAICodexAccountStore()
  ctx.effect(() => () => { account.dispose() }, 'dsh-codex-connect: account observation')
  ctx.effect(() => {
    void updater.refresh()
    return () => { updater.dispose() }
  }, 'dsh-codex-connect: update checker')
  ctx.effect(() => ctx.locale.register(namespace, { zh, en }), 'dsh-codex-connect: settings copy')
  const t = ctx.locale.bind(namespace) as OpenAICodexSettingsSectionInjected['t']
  const configScope = new OpenAICodexConfigForm(
    ctx.configForms.get<OpenAICodexSettingsConfig>(OPENAI_CODEX_SETTINGS_NAMESPACE),
    ctx.configForms.describe(),
  )
  ctx.slots.inject('settings.section', () => {
    return ctx.slots.register({
      name: 'settings.section',
      id: 'codex-connect',
      order: 23,
      locale: namespace,
      label: () => t('title'),
      inject: (): OpenAICodexSettingsSectionInjected => ({ t, configScope, updater, account }),
    }, OpenAICodexSettingsSection)
  })

  ctx.slots.inject('settings.models.footer', () => ctx.slots.register({
    name: 'settings.models.footer',
    id: 'dsh-codex-connect-account',
    order: 100,
    inject: () => ({ t, account, configScope }),
  }, OpenAICodexModelsCard))

  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'dsh-codex-connect-update',
    order: 40,
    locale: namespace,
    inject: (): { updater: OpenAICodexUpdateStore } => ({ updater }),
  }, OpenAICodexUpdateOverlay))

  ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
    name: 'conversation.input.right',
    id: 'codex-connect-task-models',
    order: 30,
    inject: () => ({ language: t('adaptiveTaskLanguage') }),
  }, AdaptiveTaskControl))

  ctx.inject(['slots', 'sessions'], (scope: ClientContext) => {
    scope.slots.inject('tool.call.toolview', () => scope.slots.register({
      name: 'tool.call.toolview',
      key: 'codex_connect_image_generate',
      locale: namespace,
      inject: (): CodexImageToolViewInjected => ({ sessions: scope.sessions, configScope }),
    }, CodexImageToolView))

    scope.slots.inject('conversation.chat.turnTail', () => scope.slots.register({
      name: 'conversation.chat.turnTail',
      id: 'codex-connect-generated-images',
      order: 20,
      locale: namespace,
      inject: (): Pick<CodexImageTurnTailProps, 'sessions' | 'configScope'> => ({ sessions: scope.sessions, configScope }),
    }, CodexImageTurnTail))
  })

  // Cordis resolves injected services per scope, so this scope must declare the
  // remote session it reads through modelDirectories; modelDirectories' own
  // inject does not cover its consumers.
  ctx.inject(['slots', 'modelDirectories', 'remote', 'remote.session'], (scope: ClientContext) => {
    scope.slots.inject('conversation.input.right', () => scope.slots.register({
      name: 'conversation.input.right',
      id: 'openai-codex-context-indicator',
      order: 9,
      locale: namespace,
      inject: (sessionId): OpenAICodexContextIndicatorInjected => ({
        directory: scope.modelDirectories.directoryFor(sessionId).store,
        configScope,
      }),
    }, OpenAICodexContextIndicator))
    scope.slots.inject('conversation.input.right', () => scope.slots.register({
      name: 'conversation.input.right',
      id: 'openai-codex-fast-mode',
      order: 10,
      locale: namespace,
      inject: (sessionId): OpenAICodexFastModeToggleInjected => ({
        directory: scope.modelDirectories.directoryFor(sessionId).store,
        account,
      }),
    }, OpenAICodexFastModeToggle))
    scope.slots.inject('conversation.input.right', () => scope.slots.register({
      name: 'conversation.input.right',
      id: 'openai-codex-quota',
      order: 20,
      locale: namespace,
      inject: (sessionId): OpenAICodexQuotaIndicatorInjected => ({
        directory: scope.modelDirectories.directoryFor(sessionId).store,
        configScope,
      }),
    }, OpenAICodexQuotaIndicator))
  })
}
