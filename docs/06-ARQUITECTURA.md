---
id: "06"
titulo: "Arquitectura"
estado: borrador
version: "0.1"
depende_de: ["04", "05"]
alimenta_a: ["07", "08", "09", "12", "13"]
ultima_revision: "2026-12-15"
---

# 06 — Arquitectura

## La forma

Dos capas y una regla: **el corredor no conoce DSH; el adaptador no habla con OpenCode por su
cuenta.**

```text
                   ┌─────────────────────────────────────────────┐
   superficies     │  herramienta DSH · proveedor de subagentes  │
                   │  política · diagnóstico · ajustes (F3)      │
                   └───────────────────┬─────────────────────────┘
                                       │
                   ┌───────────────────▼─────────────────────────┐
   adaptador DSH   │  host/                                       │
                   │  plugin · provider · tool · policy · config │
                   └───────────────────┬─────────────────────────┘
                                       │ interfaces del corredor
                   ┌───────────────────▼─────────────────────────┐
   corredor        │  core/                                       │
   (sin DSH)       │  sdk-host · runner · models · quota ·       │
                   │  scheduler · result · redact                │
                   └───────────────────┬─────────────────────────┘
                                       │ @opencode/sdk
                   ┌───────────────────▼─────────────────────────┐
   OpenCode        │  host embebido · sesiones · eventos · tools  │
                   └─────────────────────────────────────────────┘
```

La flecha importa: `host/` llama a `core/`, nunca al revés. Un `import` de `core/` en `host/` es
legal; uno de `host/` en `core/` es un error de arquitectura. `core/` puede importar
`@opencode/sdk`; el adaptador no debería construir su propio cliente de la SDK.

## Mapa de módulos

| Módulo | Responsabilidad | Depende de |
|---|---|---|
| `core/sdk-host.js` | crear/cerrar el host SDK, health, versión | `@opencode/sdk` |
| `core/runner.js` | abrir sesión, prompt, eventos, resultado, uso, aborto | sdk-host |
| `core/models.js` | catálogo, allowlist, alias, selección de cadena | sdk-host |
| `core/quota.js` | clasificar error, cooldown, decidir si se puede reintentar | models |
| `core/scheduler.js` | semáforo/cola de concurrencia | — |
| `core/result.js` | extraer texto final, uso, duración, metadatos | — |
| `core/redact.js` | quitar secretos de diagnósticos y logs | — |
| `host/plugin.js` | `apply(ctx, config)`, registrar/desregistrar todo | core |
| `host/provider.js` | adaptar el corredor a `SubagentProvider` de DSH | core, subagents |
| `host/tool.js` | esquema de `opencode_sdk`, validar entrada, devolver handle/resultado | core, provider |
| `host/policy.js` | registrar la sección de prompt de delegación | systemPrompt |
| `host/config.js` | esquema de configuración, defaults, validación | core |
| `host/settings.js` | superficie de configuración/ajustes | host/config |
| `client/` | página de ajustes si se decide (F3) | host/settings |

## La operación, en dos fases

Toda ejecución que delega tiene dos fases para poder auditar y reintentar sin efectos duplicados:

```text
prepare(request) → plan de ejecución
  { tarea, cwd, permisos, modelo solicitado, cadena permitida, concurrencia }

execute(plan) → intentos y resultado
  { intentos: [{ modelo, sesión, estado, error? }],
    modelo_efectivo, resultado, uso, duración, diagnóstico }
```

Reglas:

1. **Sin efectos en prepare.** Validar y planificar no crea una sesión ni gasta cuota.
2. **Cada intento es una sesión nueva.** No se reutiliza una sesión con herramientas ejecutadas.
3. **La rotación se decide antes de ejecutar herramientas.** Después de una herramienta, una falla
   se reporta; no se reintenta (C4).
4. **El registro de la ejecución es el plan más lo efectivamente ocurrido.** No hay una decisión
   posterior oculta.

## Resolución del modelo

Orden de precedencia:

1. modelo pedido explícitamente en la herramienta;
2. nombre de perfil/alias resuelto a un modelo permitido;
3. default configurado;
4. cadena de fallback configurada (sólo si la rotación está habilitada).

Si no hay un modelo resoluble, la ejecución falla antes de crear la sesión. Si el modelo pedido no
está en la allowlist, se rechaza; no se sustituye por el default.

## Rotación

Sólo se rota si:

- el error es clasificado como cuota, límite de tasa, modelo no disponible o proveedor no disponible;
- el intento **no** ejecutó ninguna herramienta de OpenCode;
- hay un siguiente modelo en la cadena autorizada;
- no se superó el máximo de intentos configurado;
- el modelo siguiente está permitido y no está en cooldown.

La rotación crea una sesión nueva con el mismo prompt y el mismo `cwd`. Se registra cada intento.
Un error de autenticación, un prompt inválido, una cancelación o un `cwd` rechazado no disparan
rotación. El detalle de la política está en [`08-MODELOS-CUOTAS-Y-ROTACION.md`](08-MODELOS-CUOTAS-Y-ROTACION.md).

## Host embebido

La propuesta es **un host SDK por activación del plugin**, con sesiones por ejecución. Ventajas:
menos overhead de arranque, catálogo de modelos compartido, cooldown compartido. Riesgos: memoria
acumulada, estado global de plugins de OpenCode, una falla del host afecta a todas las sesiones. F0
debe demostrar que el host se puede crear, usar y cerrar dentro del runtime de DSH y que las
sesiones son independientes.

Si F0 no lo consigue, la alternativa es un host por ejecución (más lento, más aislado) o un proceso
Node hijo que aloje el SDK (no usa el CLI `opencode`, pero agrega un ejecutable Node y otra capa de
IPC). La alternativa se registra en `17` y obliga a revisar `09` y `16`.

## Concurrencia

El adaptador encola las ejecuciones y el `core/scheduler` aplica un tope. El tope por defecto es 1
(D2). Se puede subir con configuración. La cancelación y el timeout liberan el permiso de ejecución;
un aborto no debe dejar una sesión viva.

## Integración con DSH

El adaptador registra, como mínimo:

- un `SubagentProvider` llamado `opencode-sdk`;
- una herramienta `opencode_sdk` que expone prompt, `cwd`, modelo y la devolución de un handle o
  resultado final;
- una sección de prompt `delegation:opencode-sdk-policy` para el rol de DSH;
- un diagnóstico de salud (herramienta o comando) que informa versión del SDK, autenticación, host y
  modelos permitidos.

No se agregan tipos de evento nuevos al log de DSH. El registro de ejecuciones del plugin, si se
persiste, vive fuera del log de sesión y no puede ser la única fuente de la verdad del historial de
DSH. El detalle está en [`09-INTEGRACION-DSH.md`](09-INTEGRACION-DSH.md).

## Preguntas abiertas

- ¿El host compartido puede cambiar de configuración de modelo sin recrearse? Dueño: arquitectura.
  Se responde en F0.
- ¿La herramienta puede pasar el modelo por `agentOptions` de `SubagentProvider` o necesita un
  campo propio? Dueño: arquitectura. Se responde en F1.
- ¿El SDK expone `session.switchModel` (o equivalente) por sesión? Dueño: arquitectura. Se valida en
  F0 ([Anexo B](anexos/B-EVALUACION-SDK.md)).

## Qué sigue

[`07-MODELO-DE-CONFIGURACION-Y-DATOS.md`](07-MODELO-DE-CONFIGURACION-Y-DATOS.md) para fijar qué se
configura, qué se registra y qué no se guarda.
