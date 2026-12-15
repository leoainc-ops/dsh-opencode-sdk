# dsh-opencode-sdk

> **Planning repository.** The plugin implementation is not included yet.

`dsh-opencode-sdk` is the planned DeepSeek Harness (DSH) bundle that embeds OpenCode through
`@opencode/sdk` as a subagent backend. DSH stays responsible for planning, decisions, task
decomposition, communication, and review; OpenCode performs token-heavy execution.

The project replaces the external-CLI ACP transport with an in-process OpenCode host. The planned
plugin adds explicit per-task model selection and quota-aware fallback, while keeping one-shot
delegation, an explicit working directory, and an auditable run record.

## Status

- Name: `dsh-opencode-sdk` (npm unscoped name checked free on 2026-12-15).
- GitHub repository: [leoainc-ops/dsh-opencode-sdk](https://github.com/leoainc-ops/dsh-opencode-sdk).
- Current stage: planning portfolio plus the F0 viability report; no plugin code, package release, or npm publication yet.
- Baseline: a working ACP-based local plugin exists and is described in [Annex A](docs/anexos/A-LINEA-BASE-ACP.md).
- F0 report: [Annex D](docs/anexos/D-INFORME-F0.md) — technical GO conditional; authentication/model response still pending.

## Documentation

The project documentation follows the numbered portfolio model used by the `keeper-nativo`
project. Start at [docs/00-INDICE.md](docs/00-INDICE.md).

- [Vision and scope](docs/01-VISION-Y-ALCANCE.md)
- [Contract](docs/04-CONTRATO.md)
- [Architecture](docs/06-ARQUITECTURA.md)
- [Models, quotas, and rotation](docs/08-MODELOS-CUOTAS-Y-ROTACION.md)
- [Delivery plan](docs/12-PLAN-DE-ENTREGA.md)
- [Executable backlog](docs/13-BACKLOG.md)
- [Tests](docs/14-PRUEBAS.md)
- [Risks and assumptions](docs/18-RIESGOS-Y-SUPUESTOS.md)

Spanish README: [README-es.md](README-es.md).

## License

A license has not been selected yet. The decision is tracked in
[docs/17-ADR.md](docs/17-ADR.md) and [docs/19-GOBIERNO.md](docs/19-GOBIERNO.md); until then the
repository's contents are not licensed for redistribution.



