/**
 * Official Codex model metadata mirrored from openai/codex `codex-rs/models-manager/models.json`
 * at commit d63a9b8344cfe58bc78bbe319b560378fc8756ef. Values here decide wire defaults that the
 * official client derives from the catalog: `default_reasoning_level`, `default_verbosity`,
 * and the reasoning-summary default. `ultra` is a client multi-agent mode, not a request effort,
 * so it is intentionally absent from the effort lists.
 *
 * One deliberate local deviation: `gpt-6.1-terra` starts at `max` effort instead of the catalog's
 * `low`. Its effort list, verbosity and summary default still mirror the catalog.
 */

export const OFFICIAL_CODEX_CATALOG_SOURCE = 'https://github.com/openai/codex/blob/d63a9b8344cfe58bc78bbe319b560378fc8756ef/codex-rs/models-manager/models.json'

/** Request effort levels accepted on the Codex Responses wire (no `ultra`). */
export type OfficialCodexEffort = 'low' | 'medium' | 'high' | 'xhigh' | 'max'

/** One model whose official default effort and verbosity drive the request body. */
export interface OfficialCodexModel {
  readonly id: string
  readonly defaultReasoningLevel: OfficialCodexEffort
  readonly efforts: readonly OfficialCodexEffort[]
  readonly defaultVerbosity: 'low' | 'medium' | 'high'
  /** Official `default_reasoning_summary`; every listed model defaults to `none`. */
  readonly defaultReasoningSummary: 'none'
}

const FULL: readonly OfficialCodexEffort[] = ['low', 'medium', 'high', 'xhigh', 'max']
const TO_XHIGH: readonly OfficialCodexEffort[] = ['low', 'medium', 'high', 'xhigh']

/** Visible official models plus the hidden Reserve route served as `gpt-reserve`. */
export const OFFICIAL_CODEX_MODELS: readonly OfficialCodexModel[] = Object.freeze([
  { id: 'gpt-6.1-sol', defaultReasoningLevel: 'low', efforts: FULL, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
  { id: 'gpt-6.1-terra', defaultReasoningLevel: 'max', efforts: FULL, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
  { id: 'gpt-6-astra', defaultReasoningLevel: 'low', efforts: FULL, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
  { id: 'gpt-6-sol', defaultReasoningLevel: 'medium', efforts: FULL, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
  { id: 'gpt-6-luna', defaultReasoningLevel: 'medium', efforts: FULL, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
  { id: 'gpt-5.6-sol', defaultReasoningLevel: 'low', efforts: FULL, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
  { id: 'gpt-5.6-terra', defaultReasoningLevel: 'medium', efforts: FULL, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
  { id: 'gpt-5.6-luna', defaultReasoningLevel: 'medium', efforts: FULL, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
  { id: 'gpt-5.5', defaultReasoningLevel: 'medium', efforts: TO_XHIGH, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
  { id: 'gpt-reserve', defaultReasoningLevel: 'medium', efforts: FULL, defaultVerbosity: 'low', defaultReasoningSummary: 'none' },
])

/** Models that earlier releases exposed but the official catalog no longer lists. */
export const OFFICIAL_CODEX_REMOVED_MODEL_IDS: readonly string[] = Object.freeze([
  'gpt-5.4',
  'gpt-5.4-mini',
  'gpt-5.3-codex-spark',
])

/**
 * True for a saved `null` cleanup entry naming an id the official catalog retired. It was valid
 * when it was written, it now restores a catalog default for a model that no longer exists, and it
 * carries no budget — so dropping it must not reject the whole configuration. An unknown id with
 * an actual budget, or one the catalog never listed, stays a configuration error.
 */
export function isRetiredOpenAICodexOverride(id: string, budget: number | null): boolean {
  return budget === null && OFFICIAL_CODEX_REMOVED_MODEL_IDS.includes(id)
}

/** Official metadata for one model id, or undefined when the catalog does not list it. */
export function officialCodexModel(id: string): OfficialCodexModel | undefined {
  return OFFICIAL_CODEX_MODELS.find(model => model.id === id)
}
