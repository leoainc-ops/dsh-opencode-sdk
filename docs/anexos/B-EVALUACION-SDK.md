---
id: "B"
titulo: "Anexo B — Evaluación del SDK"
estado: historico
version: "0.1"
depende_de: []
alimenta_a: []
ultima_revision: "2026-12-15"
---

# Anexo B — Evaluación del SDK

> **Evidencia congelada al 2026-12-15.** No es una promesa de compatibilidad. El spike de F0 debe
> confirmar, medir y actualizar este anexo (agregando un anexo nuevo o una ADR, no reescribiendo la
> evidencia histórica).

## Qué dice la documentación oficial

- `@opencode/sdk` hospeda OpenCode directamente dentro de la aplicación; arma el servidor de
  OpenCode y enruta las llamadas por su router HTTP en memoria, sin abrir un listener de red
  ([SDK overview](https://opencode.ai/docs/build/sdk/)).
- Se instala con `npm i @opencode/sdk` o `bun add @opencode/sdk`; la página de producto declara que
  corre OpenCode en proceso y que usa los modelos configurados en OpenCode
  ([SDK](https://opencode.ai/sdk)).
- La API de ejemplo crea un host con `OpenCode.create()`, crea una sesión con
  `sessions.create({ location: { directory } })`, envía un prompt y cierra el host con `close()`.
- El SDK expone el cliente generado, streams de eventos y plugins para personalizar agentes, modelos
  y herramientas.
- La documentación de Cloudflare usa una variante `@opencode/sdk/workerd` para Durable Objects; eso
  confirma que el diseño no depende de un ejecutable externo para ese perfil, pero no prueba el
  runtime de DSH.

## Qué dicen los metadatos de npm al 2026-12-15

| Dato | Valor |
|---|---|
| Paquete | `@opencode/sdk` |
| Versión observada | `2.5.1` |
| Licencia | MIT |
| Formato | ESM, `type: module` |
| Tamaño del SDK (unpacked) | aprox. 97,5 KB |
| Dependencias directas | `effect`, `@opencode/core`, `@opencode/util`, `@opencode/client`, `@opencode/plugin`, `@opencode/schema`, `@opencode/server` |
| `@opencode/server` (unpacked) | aprox. 1,1 MB |
| `@opencode/core` (unpacked) | aprox. 8,66 MB |
| Node declarado por el publicador | 24.11.0 |
| `@opencode/core` tiene condicionales | `bun`, `node`, `workerd` para filesystem, PTY, SQLite y TLS |

`@opencode/core` declara dependencias nativas como `@lydell/node-pty`, `@parcel/watcher`,
`@ff-labs/fff-node`, `@silvia-odwyer/photon-node` y una dependencia opcional de `iroh`. Esto es lo
que hay que probar en DSH: no es un paquete JavaScript puro. El tamaño total de instalación no se
midió y debe medirse en F0.

El registro npm es la fuente de estos datos:
`https://registry.npmjs.org/@opencode%2fsdk/latest` y
`https://registry.npmjs.org/@opencode%2fcore/2.5.1`.

## Qué dicen los issues de OpenCode sobre ACP y el modelo

- Issue [#32808](https://github.com/anomalyco/opencode/issues/32808): ACP sigue hardcodeando
  `opencode/big-pickle` e ignora la configuración de modelo del usuario.
- Issue [#13644](https://github.com/anomalyco/opencode/issues/13644): las sesiones ACP ignoran la
  selección de modelo de clientes ACP y usan `big-pickle` por defecto.

Estos issues explican el comportamiento observado en la línea base ACP. No prueban el comportamiento
del SDK: la selección de modelo del SDK debe validarse con evidencia propia en F0.

## Lo que falta probar (F0)

| Pregunta | Por qué importa | Cómo se cierra |
|---|---|---|
| ¿El SDK carga en el Electron/Node de DSH? | es la premisa del proyecto | spike de import, create, prompt, close |
| ¿Los módulos nativos cargan en Windows/Electron? | PTY, SQLite, watcher y otros pueden fallar | correr el spike dentro de DSH, no sólo en Node aislado |
| ¿La autenticación de OpenCode está disponible? | el host embebido debe leer la sesión del usuario | crear sesión real con la cuenta existente |
| ¿Se puede seleccionar modelo por sesión? | es el objetivo central | dos sesiones, dos modelos; documentar la API |
| ¿Cómo se informa el modelo efectivo? | auditoría y rotación | leer eventos/resultado del SDK |
| ¿Qué errores de cuota existen y cómo se detectan? | rotación segura | forzar un modelo agotado o capturar un error real |
| ¿Se puede saber si se ejecutó una herramienta? | guardia de efectos laterales | revisar eventos de sesión |
| ¿Hay un listener de red? | seguridad | verificar puertos/sockets durante el spike |
| ¿Cuánta memoria y tiempo de arranque consume? | concurrencia y UX | medir en la máquina de prueba |
| ¿Un host por plugin alcanza o hace falta uno por ejecución? | arquitectura | comparar aislamiento, cierre y memoria |
| ¿Qué tamaño tiene la instalación? | empaquetado | medir `node_modules`/perfil instalado |

## Conclusión

El SDK es una alternativa técnicamente plausible para eliminar el CLI externo de OpenCode y habilitar
selección de modelo. **No está verificado en DSH**. El proyecto no debe pasar a F1 sin un veredicto
de F0.

## Referencias

- [SDK overview](https://opencode.ai/docs/build/sdk/)
- [SDK](https://opencode.ai/sdk)
- [Cloudflare SDK guide](https://opencode.ai/docs/build/sdk/cloudflare)
- [Issue #32808](https://github.com/anomalyco/opencode/issues/32808)
- [Issue #13644](https://github.com/anomalyco/opencode/issues/13644)
- Metadatos npm citados arriba.

## Preguntas abiertas

- Ninguna para este anexo. Las preguntas vivas están en `06`, `08`, `09` y `18`.
