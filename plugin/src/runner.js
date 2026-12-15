import { existsSync } from 'node:fs'
import { splitModelRef } from './config.js'

let sdkPromise

/**
 * Load @opencode/sdk lazily so activating the DSH plugin does not pay the
 * ~10s cold import cost before the first delegation.
 */
export function loadSdk() {
  if (sdkPromise === undefined) {
    sdkPromise = import('@opencode/sdk').catch((error) => {
      // Do not permanently cache a failed import (for example a missing peer
      // dependency); allow a retry after the environment is repaired.
      sdkPromise = undefined
      throw error
    })
  }
  return sdkPromise
}

const textOf = (content) => {
  if (!Array.isArray(content)) return ''
  return content
    .filter((block) => block && typeof block === 'object' && block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
    .join('')
}

const lastOfType = (messages, type) => {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index]?.type === type) return messages[index]
  }
  return undefined
}

export function finalAssistantText(messages) {
  const assistants = messages.filter((message) => message?.type === 'assistant')
  const last = assistants.at(-1)
  const lastText = textOf(last?.content)
  if (lastText) return lastText
  for (let index = assistants.length - 2; index >= 0; index -= 1) {
    const text = textOf(assistants[index]?.content)
    if (text) return text
  }
  return ''
}

export function extractRunError(messages) {
  const idle = lastOfType(messages, 'idle')
  if (idle?.error) return idle.error
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index]?.error) return messages[index].error
  }
  return undefined
}

function hostOptions(config) {
  const options = {}
  if (config.opencodeConfigDir && existsSync(config.opencodeConfigDir)) {
    options.config = { directory: config.opencodeConfigDir }
  }
  if (config.opencodeDatabasePath && existsSync(config.opencodeDatabasePath)) {
    options.database = { path: config.opencodeDatabasePath }
  } else if (config.opencodeDatabaseExplicit) {
    options.database = { path: config.opencodeDatabasePath }
  }
  return options
}

/**
 * Run one task against an embedded OpenCode SDK host. This function never
 * emits the child's intermediate tool traffic; it returns the final assistant
 * text and a small execution summary.
 */
export async function runOpenCodeTask({
  prompt,
  cwd,
  modelRef,
  config,
  signal,
  sdk,
  logger,
}) {
  const sdkModule = sdk ?? await loadSdk()
  const { providerID, id } = splitModelRef(modelRef)
  const abortError = () => Object.assign(new Error('OpenCode task was aborted'), { name: 'AbortError' })
  if (signal?.aborted) throw abortError()

  let host
  let sessionID
  const onAbort = () => {
    if (sessionID !== undefined) {
      void host?.sessions?.interrupt({ sessionID }).catch(() => {})
    }
  }
  signal?.addEventListener('abort', onAbort, { once: true })

  try {
    host = await sdkModule.OpenCode.create(hostOptions(config))
    signal?.throwIfAborted?.()
    const session = await host.sessions.create({
      location: { directory: cwd },
      model: { providerID, id },
    })
    sessionID = session.id
    signal?.throwIfAborted?.()
    await host.sessions.prompt({ sessionID, text: prompt })
    await host.sessions.wait({ sessionID })
    if (signal?.aborted) throw abortError()

    const messages = await host.sessions.context({ sessionID })
    const info = await host.sessions.get({ sessionID })
    const error = extractRunError(messages)
    const lastAssistant = [...messages].reverse().find((message) => message?.type === 'assistant')
    const effectiveModel = lastAssistant?.model ?? info?.model
    const outcome = info?.outcome ?? lastOfType(messages, 'idle')?.outcome
    const finalText = outcome === 'failed' ? '' : finalAssistantText(messages)

    return {
      success: outcome !== 'failed' && outcome !== 'interrupted' && error === undefined,
      outcome,
      text: finalText,
      effectiveModel,
      requestedModel: modelRef,
      sessionID,
      tokens: info?.tokens,
      cost: info?.cost,
      error,
    }
  } catch (error) {
    if (signal?.aborted) throw abortError()
    logger?.warn?.(`dsh-opencode-sdk: task failed before completion: ${error?.message ?? error}`)
    throw error
  } finally {
    signal?.removeEventListener('abort', onAbort)
    if (host) {
      try {
        await host.close()
      } catch (error) {
        logger?.warn?.(`dsh-opencode-sdk: host close failed: ${error?.message ?? error}`)
      }
    }
  }
}
