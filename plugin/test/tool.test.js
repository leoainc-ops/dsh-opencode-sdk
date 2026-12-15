import assert from 'node:assert/strict'
import { test } from 'node:test'
import { normalizeConfig } from '../src/config.js'
import { createTool } from '../src/tool.js'

const config = normalizeConfig({
  allowedModels: ['opencode/big-pickle', 'opencode/flint-v1.1-free'],
  defaultModel: 'opencode/big-pickle',
})

function fakeCtx() {
  const activations = []
  return {
    activations,
    ctx: {
      subagents: {
        async startActivation(spec) {
          activations.push(spec)
          return { name: 'agent-1' }
        },
      },
    },
  }
}

const exec = () => ({
  agent: { id: 'lead' },
  signal: new AbortController().signal,
})

test('exposes the allowed model enum and required fields', () => {
  const { ctx } = fakeCtx()
  const tool = createTool({ ctx, config })
  assert.equal(tool.name, 'opencode_sdk')
  assert.deepEqual(tool.parameters.required, ['prompt', 'description'])
  assert.deepEqual(tool.parameters.properties.model.enum, config.allowedModels)
  assert.equal(tool.parameters.properties.prompt.required, undefined)
})

test('starts an activation with the resolved OpenCode model', async () => {
  const { ctx, activations } = fakeCtx()
  const tool = createTool({ ctx, config })
  const value = await tool.execute({
    prompt: '  Responde OK  ',
    description: 'Prueba',
    cwd: process.cwd(),
    model: 'opencode/flint-v1.1-free',
  }, exec())
  assert.deepEqual(value, { kind: 'activation', name: 'agent-1' })
  assert.equal(activations.length, 1)
  assert.equal(activations[0].provider, 'opencode-sdk')
  assert.equal(activations[0].label, 'Prueba')
  assert.equal(activations[0].cwd, process.cwd())
  assert.deepEqual(activations[0].prompt, [{ type: 'text', text: 'Responde OK' }])
  assert.deepEqual(activations[0].agentOptions, { provider: 'opencode', model: 'flint-v1.1-free' })
  assert.equal(activations[0].delivery, 'parent')
})

test('uses the configured default model when model is omitted', async () => {
  const { ctx, activations } = fakeCtx()
  const tool = createTool({ ctx, config })
  await tool.execute({ prompt: 'Responde OK', description: 'Prueba' }, exec())
  assert.deepEqual(activations[0].agentOptions, { provider: 'opencode', model: 'big-pickle' })
})

test('rejects an unlisted model and missing description without starting an activation', async () => {
  const { ctx, activations } = fakeCtx()
  const tool = createTool({ ctx, config })
  await assert.rejects(
    () => tool.execute({ prompt: 'x', description: 'y', model: 'opencode/not-allowed' }, exec()),
    /MODEL_NOT_ALLOWED/,
  )
  await assert.rejects(
    () => tool.execute({ prompt: 'x' }, exec()),
    /description must be a non-empty string/,
  )
  assert.equal(activations.length, 0)
})
