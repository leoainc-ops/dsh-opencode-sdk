import { randomUUID } from 'node:crypto'
import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { PROVIDER_NAME } from './config.js'
import { runOpenCodeTask } from './runner.js'

export function formatRunError(error) {
  if (error === undefined || error === null) return 'OpenCode task failed without an error'
  const type = error.type ?? error._tag ?? error.code ?? error.name ?? 'error'
  const status = typeof error.status === 'number' ? ` (HTTP ${error.status})` : ''
  const retry = Number.isFinite(error.retryAfterMs) ? `, retryAfterMs=${error.retryAfterMs}` : ''
  const message = typeof error.message === 'string' && error.message ? error.message : String(error)
  return `opencode_sdk: ${type}${status}${retry}: ${message}`
}

function promptText(prompt) {
  if (!Array.isArray(prompt)) throw new TypeError('opencode_sdk: prompt content must be an array')
  const parts = []
  for (const block of prompt) {
    if (block?.type !== 'text' || typeof block.text !== 'string') {
      throw new Error('opencode_sdk: only text prompt blocks are supported')
    }
    parts.push(block.text)
  }
  const text = parts.join('\n').trim()
  if (!text) throw new Error('opencode_sdk: prompt must contain non-empty text')
  return text
}

function resolveRequestModel(agentOptions, config) {
  const hasProvider = agentOptions?.provider !== undefined
  const hasModel = agentOptions?.model !== undefined
  if (hasProvider !== hasModel) {
    throw new Error('opencode_sdk: agentOptions.provider and agentOptions.model must be supplied together')
  }
  const ref = hasProvider ? `${agentOptions.provider}/${agentOptions.model}` : config.defaultModel
  if (typeof ref !== 'string' || !config.allowedModels.includes(ref)) {
    throw new Error(
      `opencode_sdk: MODEL_NOT_ALLOWED ${JSON.stringify(ref)}; allowed: ${config.allowedModels.join(', ')}`,
    )
  }
  return ref
}

function assertDirectory(cwd) {
  if (typeof cwd !== 'string' || !cwd) throw new Error('opencode_sdk: cwd is required')
  const absolute = resolve(cwd)
  let stat
  try {
    stat = statSync(absolute)
  } catch {
    throw new Error(`opencode_sdk: cwd does not exist: ${absolute}`)
  }
  if (!stat.isDirectory()) throw new Error(`opencode_sdk: cwd is not a directory: ${absolute}`)
  return absolute
}

function subagentResult(outcome) {
  if (outcome.success && outcome.text) {
    return {
      output: [{ type: 'text', text: outcome.text }],
      stopReason: 'completed',
    }
  }
  if (outcome.outcome === 'interrupted' || outcome.outcome === 'aborted') {
    return {
      output: [],
      stopReason: 'aborted',
      diagnostic: 'opencode_sdk: the OpenCode task was interrupted',
    }
  }
  const diagnostic = outcome.error
    ? formatRunError(outcome.error)
    : 'opencode_sdk: the OpenCode session ended without a final answer'
  return {
    output: [],
    stopReason: 'error',
    diagnostic,
  }
}

/**
 * A DSH SubagentProvider backed by an embedded OpenCode SDK host.
 * Each call owns a fresh host and one OpenCode session (F1).
 */
export function createOpenCodeProvider({ config, logger, runTask = runOpenCodeTask }) {
  const activeRuns = new Map()

  const start = (request) => {
    if (request.signal?.aborted) {
      throw new Error('opencode_sdk: the request was aborted before the run started')
    }
    const cwd = assertDirectory(request.cwd)
    const modelRef = resolveRequestModel(request.agentOptions, config)
    const prompt = promptText(request.prompt)

    const id = randomUUID()
    const controller = new AbortController()
    const abortFromParent = () => controller.abort()
    request.signal?.addEventListener('abort', abortFromParent, { once: true })

    const result = (async () => {
      try {
        const outcome = await runTask({
          prompt,
          cwd,
          modelRef,
          config,
          signal: controller.signal,
          logger,
        })
        if (outcome.success) {
          const effective = outcome.effectiveModel
          const effectiveRef = effective ? `${effective.providerID}/${effective.id}` : modelRef
          const tokens = outcome.tokens
            ? ` tokens=${outcome.tokens.input ?? 0}/${outcome.tokens.output ?? 0}`
            : ''
          logger?.info?.(`dsh-opencode-sdk: completed ${effectiveRef}${tokens}`)
        } else {
          logger?.warn?.(`dsh-opencode-sdk: ${modelRef} failed: ${formatRunError(outcome.error)}`)
        }
        return subagentResult(outcome)
      } catch (error) {
        if (controller.signal.aborted) {
          return subagentResult({ outcome: 'aborted', success: false })
        }
        logger?.warn?.(`dsh-opencode-sdk: ${modelRef} threw: ${formatRunError(error)}`)
        return {
          output: [],
          stopReason: 'error',
          diagnostic: formatRunError(error),
        }
      } finally {
        request.signal?.removeEventListener('abort', abortFromParent)
        activeRuns.delete(id)
      }
    })()

    const run = {
      id,
      result,
      dispose: async () => {
        controller.abort()
        try {
          await result
        } catch {
          // result is intentionally non-throwing; keep dispose safe if that changes.
        }
      },
    }
    activeRuns.set(id, run)
    return Promise.resolve(run)
  }

  return {
    name: PROVIDER_NAME,
    capabilities: {
      // F1 uses agentOptions only to carry the OpenCode model reference.
      agentOptions: true,
      agentPreset: false,
      outputSchema: false,
      depthLimit: false,
    },
    inheritsParentContext: false,
    start,
    async dispose() {
      await Promise.allSettled([...activeRuns.values()].map((run) => run.dispose()))
    },
  }
}
