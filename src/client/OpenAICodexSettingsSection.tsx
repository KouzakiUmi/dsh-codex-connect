/** Codex Connect's independent page in the Harness settings sidebar. */

import type { PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import { OpenAICodexSettings } from './OpenAICodexSettings.tsx'
import type { OpenAICodexSettingsInjected } from './OpenAICodexSettings.tsx'

/** Dependencies shared with the Models account entry. */
export type OpenAICodexSettingsSectionInjected = OpenAICodexSettingsInjected

/** The settings shell owns navigation and close; data stays plugin-owned. */
export type OpenAICodexSettingsSectionProps =
  PropsRuntime<'settings.section'> & OpenAICodexSettingsSectionInjected

/** Match the single-column section spacing used by subusage. */
export function OpenAICodexSettingsSection({ t, configScope, updater, account }: OpenAICodexSettingsSectionProps) {
  return <div style={{ boxSizing: 'border-box', padding: 16, maxWidth: 752, width: '100%', minWidth: 0 }}>
    <OpenAICodexSettings
      t={t}
      configScope={configScope}
      {...updater === undefined ? {} : { updater }}
      {...account === undefined ? {} : { account }}
    />
  </div>
}
