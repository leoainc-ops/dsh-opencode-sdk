import { POLICY_SECTION, normalizeConfig } from './src/config.js'
import { createOpenCodeProvider } from './src/provider.js'
import { createTool } from './src/tool.js'
import { delegationPolicy } from './src/policy.js'

export const name = 'opencode-sdk'
export const inject = ['tools', 'subagents', 'systemPrompt']

/**
 * F1 Host entry: register the embedded-SDK provider, its tool, and the
 * orchestration policy. The OSDK modules are loaded lazily by the provider.
 */
export function apply(ctx, rawConfig = {}) {
  const config = normalizeConfig(rawConfig)
  const provider = createOpenCodeProvider({ config, logger: ctx.logger })
  const tool = createTool({ ctx, config })

  ctx.effect(() => {
    const unregisterProvider = ctx.subagents.registerProvider(provider)
    const unregisterTool = ctx.tools.register(tool)
    const disposePolicy = ctx.systemPrompt.section({
      name: POLICY_SECTION,
      order: 650,
      interpolate: false,
      text: delegationPolicy(config),
    })
    return () => {
      disposePolicy()
      unregisterTool()
      unregisterProvider()
      void provider.dispose()
    }
  })
}
