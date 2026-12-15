# dsh-opencode-sdk

> **F1 alfa implementada; verificación viva con modelo pendiente.** La implementación del plugin vive
> en [plugin/README.md](plugin/README.md).

`dsh-opencode-sdk` es un bundle de DeepSeek Harness (DSH) que integra OpenCode mediante
`@opencode/sdk` como backend de subagentes. DSH sigue siendo responsable de la planificación, las
decisiones, la descomposición de tareas, la comunicación y la revisión; OpenCode realiza la
ejecución intensiva en tokens.

## Estado

- Nombre: `dsh-opencode-sdk` (nombre sin alcance en npm verificado como libre el 2026-12-15).
- Repositorio GitHub: [leoainc-ops/dsh-opencode-sdk](https://github.com/leoainc-ops/dsh-opencode-sdk).
- Implementación: [plugin/package.json](plugin/package.json) `0.1.0-alpha.1`; 21 pruebas unitarias en verde.
- Instalada en el perfil desktop del mantenedor. La última instalación informó **reinicio requerido**;
  la corrida viva con modelo gratuito queda pendiente del reinicio de DSH y de una cuota gratuita de
  OpenCode que actualmente devuelve `provider.free-limit`.
- Línea base: el plugin local ACP funcional está descrito en el [Anexo A](docs/anexos/A-LINEA-BASE-ACP.md).
- Informe F0: [Anexo D](docs/anexos/D-INFORME-F0.md) — go técnico condicionado.

## Implementación F1

- Proveedor `opencode-sdk`, herramienta `opencode_sdk` y política de delegación para DSH.
- Cada delegación crea un host OpenCode embebido nuevo y una sesión de una sola vez; DSH recibe solo
  la respuesta final mediante el aviso de finalización del subagente.
- El campo opcional `model` enumera los modelos gratuitos de chat permitidos. El default es
  `opencode/big-pickle`; `opencode/jev-1.13-free` es un modelo de decisión y queda fuera de la lista de chat.
- Usa el directorio de configuración y la base de datos locales de OpenCode cuando existen, para
  conservar autenticación y sesiones. No usa el ejecutable externo `opencode`.
- `@opencode/sdk` se importa de forma diferida en la primera delegación. `redis` es dependencia
  directa porque DSH instala los plugins con `autoInstallPeers: false`; el script de build de
  `@parcel/watcher` requiere aprobación.

Todavía no están implementados en F1: rotación de modelos, tope de concurrencia del plugin, perfil de
permisos separado por tarea, página de ajustes, historial visual y diagnóstico de salud. El plugin
hereda la configuración de permisos local de OpenCode. Ver [plugin/README.md](plugin/README.md).

## Desarrollo

```text
cd plugin
pnpm install
pnpm test
```

## Documentación

El portafolio numerado empieza en [docs/00-INDICE.md](docs/00-INDICE.md). Puntos de entrada:

- [Visión y alcance](docs/01-VISION-Y-ALCANCE.md)
- [Contrato](docs/04-CONTRATO.md)
- [Arquitectura](docs/06-ARQUITECTURA.md)
- [Modelos, cuotas y rotación](docs/08-MODELOS-CUOTAS-Y-ROTACION.md)
- [Plan de entrega](docs/12-PLAN-DE-ENTREGA.md)
- [Backlog ejecutable](docs/13-BACKLOG.md)
- [Pruebas](docs/14-PRUEBAS.md)

README en inglés: [README.md](README.md).

## Licencia

Todavía no se eligió una licencia; el paquete del plugin está marcado como `UNLICENSED`. La decisión
está registrada en [docs/17-ADR.md](docs/17-ADR.md) y [docs/19-GOBIERNO.md](docs/19-GOBIERNO.md).
Hasta entonces el contenido del repositorio no está licenciado para redistribución.
