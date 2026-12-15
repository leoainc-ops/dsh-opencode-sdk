# dsh-opencode-sdk

> **F1 alpha implemented; live model verification pending.** The plugin implementation lives in
> [plugin/README.md](plugin/README.md).

`dsh-opencode-sdk` is a DeepSeek Harness (DSH) bundle that embeds OpenCode through `@opencode/sdk`
as a subagent backend. DSH stays responsible for planning, decisions, task decomposition,
communication, and review; OpenCode performs token-heavy execution.

## Status

- Name: `dsh-opencode-sdk` (npm unscoped name checked free on 2026-12-15).
- GitHub repository: [leoainc-ops/dsh-opencode-sdk](https://github.com/leoainc-ops/dsh-opencode-sdk).
- Implementation: [plugin/package.json](plugin/package.json) `0.1.0-alpha.1`; 21 unit tests passing.
- Installed in the maintainer's desktop profile. The latest build reported **restart required**; the
  live free-model run is pending DSH restart and an OpenCode free quota that currently returns
  `provider.free-limit`.
- Baseline: the working ACP-based local plugin is described in [Annex A](docs/anexos/A-LINEA-BASE-ACP.md).
- F0 report: [Annex D](docs/anexos/D-INFORME-F0.md) — technical GO conditional.

## F1 implementation

- Provider `opencode-sdk`, tool `opencode_sdk`, and a DSH delegation policy.
- Each delegation creates a fresh embedded OpenCode host and one-shot session; DSH receives only the
  final answer through the subagent completion notice.
- The optional `model` tool field lists the allowed free OpenCode chat models. The default is
  `opencode/big-pickle`; `opencode/jev-1.13-free` is a decision model and is excluded from the chat
  allowlist.
- Deployment uses the local OpenCode config directory and database when present, so OpenCode
  authentication and sessions persist. The external `opencode` executable is not used.
- `@opencode/sdk` is imported lazily on the first delegation. `redis` is a direct dependency because
  DSH installs profile packages with `autoInstallPeers: false`; the `@parcel/watcher` install script
  must be approved.

Not yet implemented in F1: model rotation, plugin concurrency cap, separate per-task permission
profile, settings page, run-history UI, and health diagnostics. The plugin inherits the local OpenCode
permission configuration. See [plugin/README.md](plugin/README.md) for details.

## Development

```text
cd plugin
pnpm install
pnpm test
```

## Documentation

The numbered planning portfolio starts at [docs/00-INDICE.md](docs/00-INDICE.md). Key entry points:

- [Vision and scope](docs/01-VISION-Y-ALCANCE.md)
- [Contract](docs/04-CONTRATO.md)
- [Architecture](docs/06-ARQUITECTURA.md)
- [Models, quotas, and rotation](docs/08-MODELOS-CUOTAS-Y-ROTACION.md)
- [Delivery plan](docs/12-PLAN-DE-ENTREGA.md)
- [Executable backlog](docs/13-BACKLOG.md)
- [Tests](docs/14-PRUEBAS.md)

Spanish README: [README-es.md](README-es.md).

## License

A license has not been selected yet; the plugin package is marked `UNLICENSED`. The decision is
tracked in [docs/17-ADR.md](docs/17-ADR.md) and [docs/19-GOBIERNO.md](docs/19-GOBIERNO.md). Until then
the repository's contents are not licensed for redistribution.
