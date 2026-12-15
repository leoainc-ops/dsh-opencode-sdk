import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DEFAULT_MODEL,
  FREE_CHAT_MODELS,
  normalizeConfig,
  splitModelRef,
} from '../src/config.js'

test('defaults to the free chat model allowlist', () => {
  const config = normalizeConfig({})
  assert.equal(config.defaultModel, DEFAULT_MODEL)
  assert.deepEqual(config.allowedModels, FREE_CHAT_MODELS)
  assert.equal(config.allowedModels.includes('opencode/jev-1.13-free'), false)
  assert.equal(config.opencodeDatabasePath.endsWith('opencode.db'), true)
})

test('accepts an explicit allowlist and default', () => {
  const config = normalizeConfig({
    allowedModels: ['opencode/big-pickle', 'opencode/flint-v1.1-free'],
    defaultModel: 'opencode/flint-v1.1-free',
  })
  assert.deepEqual(config.allowedModels, ['opencode/big-pickle', 'opencode/flint-v1.1-free'])
  assert.equal(config.defaultModel, 'opencode/flint-v1.1-free')
})

test('rejects an empty or invalid allowlist', () => {
  assert.throws(() => normalizeConfig({ allowedModels: [] }), /non-empty array/)
  assert.throws(() => normalizeConfig({ allowedModels: ['not-a-model'] }), /invalid model reference/)
})

test('rejects a default outside the allowlist', () => {
  assert.throws(
    () => normalizeConfig({
      allowedModels: ['opencode/big-pickle'],
      defaultModel: 'opencode/flint-v1.1-free',
    }),
    /must be one of allowedModels/,
  )
})

test('splits full model references', () => {
  assert.deepEqual(splitModelRef('opencode/big-pickle'), { providerID: 'opencode', id: 'big-pickle' })
  assert.throws(() => splitModelRef('opencode'), /invalid OpenCode model reference/)
  assert.throws(() => splitModelRef('a/b/c'), /invalid OpenCode model reference/)
})
