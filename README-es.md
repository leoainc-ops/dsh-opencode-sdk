# dsh-opencode-sdk

> **Repositorio de planificación.** La implementación del plugin todavía no está incluida.

`dsh-opencode-sdk` es el bundle previsto para DeepSeek Harness (DSH) que integra OpenCode mediante
`@opencode/sdk` como backend de subagentes. DSH sigue siendo responsable de la planificación, las
decisiones, la descomposición de tareas, la comunicación y la revisión; OpenCode realiza la
ejecución intensiva en tokens.

El proyecto reemplaza el transporte ACP basado en un ejecutable externo por un host OpenCode
embebido en el proceso. El plugin previsto agrega selección explícita de modelo por tarea y
respaldo ante agotamiento de cuota, manteniendo delegación de una sola vez, directorio de trabajo
explícito y un registro de ejecución auditable.

## Estado

- Nombre: `dsh-opencode-sdk` (nombre sin alcance en npm verificado como libre el 2026-12-15).
- Repositorio GitHub: [leoainc-ops/dsh-opencode-sdk](https://github.com/leoainc-ops/dsh-opencode-sdk).
- Etapa actual: portafolio de planificación y el informe de viabilidad F0; todavía no hay código de plugin, release del paquete
  ni publicación en npm.
- Línea base: existe un plugin local funcional basado en ACP, descrito en el [Anexo A](docs/anexos/A-LINEA-BASE-ACP.md).
- Informe F0: [Anexo D](docs/anexos/D-INFORME-F0.md) — go técnico condicionado; falta la respuesta real del modelo (auth/cuota).

## Documentación

La documentación del proyecto sigue el modelo de portafolio numerado usado por el proyecto
`keeper-nativo`. Empezar por [docs/00-INDICE.md](docs/00-INDICE.md).

- [Visión y alcance](docs/01-VISION-Y-ALCANCE.md)
- [Contrato](docs/04-CONTRATO.md)
- [Arquitectura](docs/06-ARQUITECTURA.md)
- [Modelos, cuotas y rotación](docs/08-MODELOS-CUOTAS-Y-ROTACION.md)
- [Plan de entrega](docs/12-PLAN-DE-ENTREGA.md)
- [Backlog ejecutable](docs/13-BACKLOG.md)
- [Pruebas](docs/14-PRUEBAS.md)
- [Riesgos y supuestos](docs/18-RIESGOS-Y-SUPUESTOS.md)

README en inglés: [README.md](README.md).

## Licencia

Todavía no se eligió una licencia. La decisión está registrada en
[docs/17-ADR.md](docs/17-ADR.md) y [docs/19-GOBIERNO.md](docs/19-GOBIERNO.md); hasta entonces el
contenido del repositorio no está licenciado para redistribución.


