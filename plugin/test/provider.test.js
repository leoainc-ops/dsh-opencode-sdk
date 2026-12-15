import assert from 'node:assert/strict'
import { test } from 'node:test'
import { normalizeConfig } from '../src/config.js'
import { createOpenCodeProvider, formatRunError } from '../src/provider.js'

const config = normalizeConfig({
  allowedModels: ['opencode/big-pickle', 'opencode/flint-v1.1-free'],
  defaultModel: 'opencode/big-pickle',
})

const request = (overrides = {}) => ({
  prompt: [{ type: 'text', text: 'Responde OK' }],
  cwd: process.cwd(),
  signal: new AbortController().signal,
  ...overrides,
})

test('advertises the OpenCode SDK provider contract', () => {
  const provider = createOpenCodeProvider({ config, runTask: async () => ({}) })
  assert.equal(provider.name, 'opencode-sdk')
  assert.equal(provider.inheritsParentContext, false)
  assert.equal(provider.capabilities.agentOptions, true)
  assert.equal(provider.capabilities.outputSchema, false)
})

test('maps a completed run to a subagent result and passes the model', async () => {
  const calls = []
  const provider = createOpenCodeProvider({
    config,
    runTask: async (input) => {
      calls.push(input)
      return {
        success: true,
        text: 'OK',
        effectiveModel: { providerID: 'opencode', id: 'big-pickle' },
        tokens: { input: 1, output: 1 },
        outcome: 'succeeded',
      }
    },
  })
  const run = await provider.start(request({
    agentOptions: { provider: 'opencode', model: 'flint-v1.1-free' },
  }))
  const result = await run.result
  assert.equal(calls[0].modelRef, 'opencode/flint-v1.1-free')
  assert.equal(calls[0].prompt, 'Responde OK')
  assert.equal(result.stopReason, 'completed')
  assert.deepEqual(result.output, [{ type: 'text', text: 'OK' }])
})

test('uses the configured default when no agent options are present', async () => {
  let modelRef
  const provider = createOpenCodeProvider({
    config,
    runTask: async (input) => {
      modelRef = input.modelRef
      return { success: true, text: 'OK', outcome: 'succeeded' }
    },
  })
  const run = await provider.start(request())
  await run.result
  assert.equal(modelRef, 'opencode/big-pickle')
})

test('rejects a model outside the allowlist before creating a run', () => {
  const provider = createOpenCodeProvider({ config, runTask: async () => ({}) })
  assert.throws(
    () => provider.start(request({ agentOptions: { provider: 'opencode', model: 'not-allowed' } })),
    /MODEL_NOT_ALLOWED/,
  )
})

test('maps provider failures to an error result and diagnostic', async () => {
  const provider = createOpenCodeProvider({
    config,
    runTask: async () => ({
      success: false,
      outcome: 'failed',
      error: { type: 'provider.free-limit', message: 'Free usage limit reached', status: 429 },
    }),
  })
  const run = await provider.start(request())
  const result = await run.result
  assert.equal(result.stopReason, 'error')
  assert.match(result.diagnostic, /provider\.free-limit/)
  assert.match(result.diagnostic, /HTTP 429/)
})

test('formats thrown errors without hiding their code', () => {
  assert.match(formatRunError(Object.assign(new Error('boom'), { code: 'ERR_TEST' })), /ERR_TEST.*boom/)
})
