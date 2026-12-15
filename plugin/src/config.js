import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

export const PROVIDER_NAME = 'opencode-sdk'
export const TOOL_NAME = 'opencode_sdk'
export const POLICY_SECTION = 'delegation:opencode-sdk-policy'

/**
 * Free OpenCode chat models confirmed from the user's OpenCode console.
 * Jev 1.13 Free is a decision model and is intentionally not in this chat list.
 */
export const FREE_CHAT_MODELS = Object.freeze([
  'opencode/big-pickle',
  'opencode/deepseek-v4.1-flash-free',
  'opencode/flint-v1.1-free',
  'opencode/hy4-flash-free',
  'opencode/iceman-free',
  'opencode/mimo-v2.6-flash-free',
  'opencode/muse-ember-1.1-free',
  'opencode/nemotron-3.5-lightning-free',
  'opencode/nemotron-3.5-super-vl-free',
  'opencode/subq-savant-1.4-free',
  'opencode/tidepool-alpha-free',
])

export const DEFAULT_MODEL = 'opencode/big-pickle'

const MODEL_REF = /^[A-Za-z0-9][A-Za-z0-9._-]*\/[A-Za-z0-9][A-Za-z0-9._-]*$/

/** Default XDG-style OpenCode data directory, matching the observed v2.5 layout. */
export function defaultOpenCodeDataDir(env = process.env) {
  const base = env.XDG_DATA_HOME || join(homedir(), '.local', 'share')
  return join(base, 'opencode')
}

/** Default XDG-style OpenCode config directory, matching the observed v2.5 layout. */
export function defaultOpenCodeConfigDir(env = process.env) {
  const base = env.XDG_CONFIG_HOME || join(homedir(), '.config')
  return join(base, 'opencode')
}

function stringArray(value, label) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new TypeError(`dsh-opencode-sdk: ${label} must be a non-empty array of provider/model strings`)
  }
  const result = []
  for (const entry of value) {
    if (typeof entry !== 'string' || !MODEL_REF.test(entry)) {
      throw new TypeError(`dsh-opencode-sdk: ${label} contains an invalid model reference: ${JSON.stringify(entry)}`)
    }
    if (!result.includes(entry)) result.push(entry)
  }
  return result
}

/**
 * Validate the Cordis row config and apply the F1 defaults.
 * F1 is deliberately limited to free chat models; users can still override the
 * allowlist explicitly in their profile patch.
 */
export function normalizeConfig(raw = {}) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new TypeError('dsh-opencode-sdk: config must be an object')
  }

  const allowedModels = raw.allowedModels === undefined
    ? [...FREE_CHAT_MODELS]
    : stringArray(raw.allowedModels, 'allowedModels')
  const defaultModel = raw.defaultModel === undefined
    ? (allowedModels.includes(DEFAULT_MODEL) ? DEFAULT_MODEL : allowedModels[0])
    : raw.defaultModel
  if (typeof defaultModel !== 'string' || !allowedModels.includes(defaultModel)) {
    throw new Error(
      `dsh-opencode-sdk: defaultModel ${JSON.stringify(defaultModel)} must be one of allowedModels`,
    )
  }

  const dataDir = raw.opencodeDataDir === undefined
    ? defaultOpenCodeDataDir()
    : raw.opencodeDataDir
  const configDir = raw.opencodeConfigDir === undefined
    ? defaultOpenCodeConfigDir()
    : raw.opencodeConfigDir
  if (typeof dataDir !== 'string' || !dataDir) {
    throw new TypeError('dsh-opencode-sdk: opencodeDataDir must be a non-empty string')
  }
  if (configDir !== undefined && (typeof configDir !== 'string' || !configDir)) {
    throw new TypeError('dsh-opencode-sdk: opencodeConfigDir must be a non-empty string')
  }

  const explicitDatabase = raw.opencodeDatabasePath
  if (explicitDatabase !== undefined && (typeof explicitDatabase !== 'string' || !explicitDatabase)) {
    throw new TypeError('dsh-opencode-sdk: opencodeDatabasePath must be a non-empty string')
  }

  return Object.freeze({
    allowedModels: Object.freeze(allowedModels),
    defaultModel,
    opencodeDataDir: resolve(dataDir),
    opencodeConfigDir: configDir === undefined ? undefined : resolve(configDir),
    opencodeDatabasePath: explicitDatabase === undefined
      ? join(resolve(dataDir), 'opencode.db')
      : resolve(explicitDatabase),
    opencodeDatabaseExplicit: explicitDatabase !== undefined,
  })
}

/** Parse a full model reference into the OpenCode provider and model ids. */
export function splitModelRef(ref) {
  if (typeof ref !== 'string') throw new TypeError('model reference must be a string')
  const slash = ref.indexOf('/')
  if (slash <= 0 || slash === ref.length - 1 || ref.indexOf('/', slash + 1) !== -1) {
    throw new TypeError(`invalid OpenCode model reference: ${JSON.stringify(ref)}`)
  }
  return { providerID: ref.slice(0, slash), id: ref.slice(slash + 1) }
}
