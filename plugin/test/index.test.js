import assert from 'node:assert/strict'
import { test } from 'node:test'
import { apply, inject, name } from '../index.js'

function fakeCtx() {
  const state = { provider: undefined, tool: undefined, policy: undefined, disposed: [], effect: undefined }
  const ctx = {
    logger: { info() {}, warn() {} },
    effect(callback) {
      const cleanup = callback()
      state.effect = cleanup
      return cleanup
    },
    subagents: {
      registerProvider(provider) {
        state.provider = provider
        return () => state.disposed.push('provider')
      },
    },
    tools: {
      register(tool) {
        state.tool = tool
        return () => state.disposed.push('tool')
      },
    },
    systemPrompt: {
      section(section) {
        state.policy = section
        return () => state.disposed.push('policy')
      },
    },
  }
  return { ctx, state }
}

test('plugin declares its DSH services and registers provider, tool, and policy', () => {
  assert.equal(name, 'opencode-sdk')
  assert.deepEqual(inject, ['tools', 'subagents', 'systemPrompt'])
  const { ctx, state } = fakeCtx()
  apply(ctx, {
    allowedModels: ['opencode/big-pickle'],
    defaultModel: 'opencode/big-pickle',
  })
  assert.equal(state.provider.name, 'opencode-sdk')
  assert.equal(state.tool.name, 'opencode_sdk')
  assert.equal(state.policy.name, 'delegation:opencode-sdk-policy')
  assert.equal(state.policy.order, 650)
  assert.match(state.policy.text, /opencode_sdk/)
  assert.match(state.policy.text, /opencode\/big-pickle/)

  state.effect()
  assert.deepEqual(new Set(state.disposed), new Set(['policy', 'tool', 'provider']))
})

test('plugin rejects an invalid configuration at activation', () => {
  const { ctx } = fakeCtx()
  assert.throws(
    () => apply(ctx, { allowedModels: [], }),
    /non-empty array/,
  )
})
