# dsh-opencode-sdk

Alpha F1 of the DeepSeek Harness (DSH) bundle that embeds OpenCode through `@opencode/sdk` as a
delegation backend. DSH plans, decides, and reviews; OpenCode executes self-contained token-heavy
tasks.

## What it adds

- `opencode_sdk`: a delegation tool with an optional `model` enum of allowed free OpenCode chat
  models.
- Provider `opencode-sdk`: starts an embedded OpenCode SDK host and a fresh one-shot session per
  task, returns only the final answer, and closes the host.
- A delegation policy for DSH that keeps planning and review in DSH.

The embedded host reuses the local OpenCode config and, when present, the OpenCode database for
authentication and session persistence. It does not spawn the `opencode` CLI.

## Requirements

- DeepSeek Harness with the `tools`, `subagents`, and `systemPrompt` services (tested against
  `0.2.2-rc.5`).
- OpenCode installed and signed in at least once, so the local OpenCode data/config directories
  exist.
- `@opencode/sdk@2.5.1` (installed as a dependency).
- The `@parcel/watcher` install script must be approved during dependency installation.

## Free models (default allowlist)

`opencode/big-pickle`, `opencode/deepseek-v4.1-flash-free`, `opencode/flint-v1.1-free`,
`opencode/hy4-flash-free`, `opencode/iceman-free`, `opencode/mimo-v2.6-flash-free`,
`opencode/muse-ember-1.1-free`, `opencode/nemotron-3.5-lightning-free`,
`opencode/nemotron-3.5-super-vl-free`, `opencode/subq-savant-1.4-free`,
`opencode/tidepool-alpha-free`.

The default is `opencode/big-pickle`. `opencode/jev-1.13-free` is a decision model and is not in the
chat allowlist.

## Configuration

The plugin row accepts overrides in the profile patch:

```yaml
- id: opencode-sdk
  config:
    defaultModel: opencode/big-pickle
    allowedModels:
      - opencode/big-pickle
      - opencode/deepseek-v4.1-flash-free
    opencodeDataDir: C:/Users/you/.local/share/opencode
    opencodeConfigDir: C:/Users/you/.config/opencode
    opencodeDatabasePath: C:/Users/you/.local/share/opencode/opencode.db
```

Only `defaultModel` and `allowedModels` are needed for normal use. The paths default to the standard
XDG-style locations observed for OpenCode v2.5. When the database path exists, the SDK host uses it to
load the stored OpenCode credential and persist sessions. Without an existing database the host can
still run in-memory; free-model quota is then subject to OpenCode's anonymous/host limits.

## Limitations in this alpha

- No model rotation and no retry loop yet.
- No plugin-level concurrency cap.
- Permissions are those of the local OpenCode configuration; there is no separate per-task
  permission profile yet.
- One-shot only: no follow-up messages.
- No settings page and no run-history UI.
- No live free-model verification was possible while the OpenCode free limit was exhausted.
- The package has no selected license yet (`UNLICENSED`) and is not published to npm.

See the project documentation at `https://github.com/leoainc-ops/dsh-opencode-sdk`.
