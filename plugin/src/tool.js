import { PROVIDER_NAME, TOOL_NAME, splitModelRef } from './config.js'

const ALLOWED_KEYS = new Set(['prompt', 'description', 'name', 'cwd', 'model'])

function validateArgs(args, config) {
  if (args === null || typeof args !== 'object' || Array.isArray(args)) {
    throw new TypeError(`${TOOL_NAME}: arguments must be an object`)
  }
  for (const key of Object.keys(args)) {
    if (!ALLOWED_KEYS.has(key)) throw new Error(`${TOOL_NAME}: unknown argument ${JSON.stringify(key)}`)
  }
  if (typeof args.prompt !== 'string' || args.prompt.trim() === '') {
    throw new Error(`${TOOL_NAME}: prompt must be a non-empty string`)
  }
  if (typeof args.description !== 'string' || args.description.trim() === '') {
    throw new Error(`${TOOL_NAME}: description must be a non-empty string`)
  }
  for (const key of ['name', 'cwd', 'model']) {
    if (args[key] !== undefined && (typeof args[key] !== 'string' || args[key] === '')) {
      throw new Error(`${TOOL_NAME}: ${key} must be a non-empty string`)
    }
  }
  const model = args.model ?? config.defaultModel
  if (!config.allowedModels.includes(model)) {
    throw new Error(
      `${TOOL_NAME}: MODEL_NOT_ALLOWED ${JSON.stringify(model)}; allowed: ${config.allowedModels.join(', ')}`,
    )
  }
  return model
}

/**
 * Model-facing tool. The activation starts a managed DSH subagent and returns
 * immediately; the runtime owns the completion notice and child result.
 */
export function createTool({ ctx, config }) {
  return {
    name: TOOL_NAME,
    description:
      'Delegate a self-contained, token-heavy task to OpenCode through the embedded OpenCode SDK. '
      + 'The child starts fresh, does not see this conversation, accepts no follow-up messages, and '
      + 'returns only its final answer through the completion notice. Allowed free model ids are in '
      + 'the optional `model` enum; omit it to use the configured default. Give the child a complete '
      + 'prompt, including objective, working directory, files and constraints, acceptance criteria, '
      + 'and the concise result you need.',
    parameters: {
      type: 'object',
      properties: {
        prompt: {
          type: 'string',
          description:
            'Self-contained task for OpenCode. Include the objective, working directory, relevant '
            + 'files and constraints, acceptance criteria, and the result you need.',
        },
        description: {
          type: 'string',
          description: 'A short 3-5 word description of the delegated task, for display.',
        },
        name: {
          type: 'string',
          description:
            'Optional child name, unique among your children: lower-case letters, digits, and '
            + 'hyphens, starting with a letter, at most 32 characters; lead is reserved.',
        },
        cwd: {
          type: 'string',
          description:
            'Working directory for OpenCode. Relative paths use your current directory; omit to '
            + 'inherit the current session directory.',
        },
        model: {
          type: 'string',
          enum: [...config.allowedModels],
          description:
            `Optional OpenCode model reference from allowedModels. Omit to use ${config.defaultModel}.`,
        },
      },
      required: ['prompt', 'description'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          kind: { type: 'string', const: 'activation' },
          name: { type: 'string' },
        },
        required: ['kind', 'name'],
      },
      render: (_args, value) => [{ type: 'text', text: `started subagent ${value.name}` }],
      presentationMeta: (_args, value) => ({ kind: value.kind, name: value.name }),
    },
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      const model = validateArgs(args, config)
      const parent = exec.agent
      if (!parent) throw new Error(`${TOOL_NAME}: requires a calling agent`)
      const { providerID, id } = splitModelRef(model)
      const started = await ctx.subagents.startActivation({
        provider: PROVIDER_NAME,
        label: args.description.trim(),
        ...(args.name === undefined ? {} : { name: args.name }),
        ...(args.cwd === undefined ? {} : { cwd: args.cwd }),
        prompt: [{ type: 'text', text: args.prompt.trim() }],
        parent,
        agentOptions: { provider: providerID, model: id },
        signal: exec.signal,
        delivery: 'parent',
      })
      return { kind: 'activation', name: started.name }
    },
  }
}
