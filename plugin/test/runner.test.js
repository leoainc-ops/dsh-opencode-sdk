import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { normalizeConfig } from '../src/config.js'
import { finalAssistantText, runOpenCodeTask } from '../src/runner.js'

function testConfig() {
  return normalizeConfig({ opencodeDataDir: mkdtempSync(join(tmpdir(), 'oc-sdk-')) })
}

function fakeSdk({ messages, info, failPrompt = false }) {
  const state = { closed: false, options: undefined, sessionInput: undefined, prompt: undefined }
  return {
    state,
    OpenCode: {
      async create(options) {
        state.options = options
        return {
          sessions: {
            async create(input) {
              state.sessionInput = input
              return { id: 'ses_test', model: input.model }
            },
            async prompt(input) {
              state.prompt = input
              if (failPrompt) throw new Error('transport failed')
            },
            async wait() {},
            async context() {
              return messages
            },
            async get() {
              return info
            },
            async interrupt() {},
          },
          async close() {
            state.closed = true
          },
        }
      },
    },
  }
}

const successMessages = [
  { type: 'user', text: 'Responde OK' },
  {
    type: 'assistant',
    model: { providerID: 'opencode', id: 'big-pickle', variant: 'default' },
    content: [{ type: 'text', text: 'OK' }],
  },
  { type: 'idle', outcome: 'succeeded' },
]

const successInfo = {
  id: 'ses_test',
  outcome: 'succeeded',
  model: { providerID: 'opencode', id: 'big-pickle' },
  tokens: { input: 10, output: 1, reasoning: 0, cache: { read: 0, write: 0 } },
  cost: 0,
}

test('runs a task and returns final text, effective model, tokens, and closes the host', async () => {
  const sdk = fakeSdk({ messages: successMessages, info: successInfo })
  const config = testConfig()
  const result = await runOpenCodeTask({
    prompt: 'Responde OK',
    cwd: process.cwd(),
    modelRef: 'opencode/big-pickle',
    config,
    sdk,
  })
  assert.equal(result.success, true)
  assert.equal(result.text, 'OK')
  assert.equal(result.outcome, 'succeeded')
  assert.deepEqual(result.effectiveModel, { providerID: 'opencode', id: 'big-pickle', variant: 'default' })
  assert.equal(result.tokens.input, 10)
  assert.deepEqual(sdk.state.sessionInput.model, { providerID: 'opencode', id: 'big-pickle' })
  assert.equal(sdk.state.prompt.text, 'Responde OK')
  assert.equal(sdk.state.closed, true)
})

test('returns a structured provider.free-limit failure', async () => {
  const error = {
    type: 'provider.free-limit',
    message: 'Free usage limit reached',
    status: 429,
    retryAfterMs: 1234,
  }
  const messages = [
    { type: 'user', text: 'Responde OK' },
    {
      type: 'assistant',
      model: { providerID: 'opencode', id: 'big-pickle' },
      content: [],
      finish: 'error',
      error,
    },
    { type: 'idle', outcome: 'failed', error },
  ]
  const sdk = fakeSdk({
    messages,
    info: { id: 'ses_test', outcome: 'failed', tokens: { input: 0, output: 0 }, cost: 0 },
  })
  const result = await runOpenCodeTask({
    prompt: 'Responde OK',
    cwd: process.cwd(),
    modelRef: 'opencode/big-pickle',
    config: testConfig(),
    sdk,
  })
  assert.equal(result.success, false)
  assert.equal(result.error.type, 'provider.free-limit')
  assert.equal(result.error.status, 429)
  assert.equal(result.text, '')
  assert.equal(sdk.state.closed, true)
})

test('surfaces transport errors and still closes the host', async () => {
  const sdk = fakeSdk({ messages: [], info: {}, failPrompt: true })
  await assert.rejects(
    () => runOpenCodeTask({
      prompt: 'Responde OK',
      cwd: process.cwd(),
      modelRef: 'opencode/big-pickle',
      config: testConfig(),
      sdk,
    }),
    /transport failed/,
  )
  assert.equal(sdk.state.closed, true)
})

test('extracts text only from assistant messages', () => {
  assert.equal(
    finalAssistantText([
      { type: 'user', content: [{ type: 'text', text: 'ignore' }] },
      { type: 'assistant', content: [{ type: 'text', text: 'first' }, { type: 'reasoning', text: 'no' }] },
      { type: 'assistant', content: [{ type: 'text', text: 'final' }] },
    ]),
    'final',
  )
})
