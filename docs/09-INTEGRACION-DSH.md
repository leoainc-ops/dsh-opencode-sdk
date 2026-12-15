---
id: "09"
titulo: "Integración con DSH"
estado: borrador
version: "0.1"
depende_de: ["06", "07", "08"]
alimenta_a: ["11", "12", "13", "14", "16"]
ultima_revision: "2026-12-15"
---

# 09 — Integración con DSH

## Servicios y puntos de extensión

| Servicio / punto | Uso previsto | Verificación |
|---|---|---|
| `ctx.subagents` | Registrar el proveedor `opencode-sdk`; lanzar hijos y recibir su resultado | Contrato `SubagentProvider` y `startActivation` |
| `ctx.tools` | Registrar la herramienta `opencode_sdk` | Esquema y ejecución propios |
| `ctx.systemPrompt` | Sección `delegation:opencode-sdk-policy` | API de `section()` |
| `ctx.effect` / ciclo de vida | cerrar host, sesiones y cola al descargar | Prueba de descarga |
| `ctx.logger` / diagnóstico | estado del SDK, autenticación, host, modelos | Prueba de salud |
| `ctx.settings` / página de ajustes | F3, configuración de modelo y permisos | Sólo si el alcance lo justifica |

No se agregan tipos de evento nuevos al log de sesión de DSH. El registro de ejecuciones del plugin
es un artefacto propio (apéndice D de `07`), no la fuente de verdad del historial de DSH.

## Proveedor de subagentes

Propuesta:

- nombre: `opencode-sdk`;
- `inheritsParentContext: false`;
- capacidades declaradas honestamente: `agentOptions` dependiendo de cómo se pase el modelo,
  `agentPreset: false`, `outputSchema: false`, `depthLimit: true` si el provider lo maneja;
- `start(request)` arma un plan de ejecución y llama al corredor;
- el resultado es un `SubagentResult` con texto final y un diagnóstico acotado;
- `dispose()` cierra la sesión y libera el permiso del scheduler.

El puente exacto entre el modelo OpenCode y `SubagentStartRequest` se decide en F1:

- opción A: `agentOptions.model`/`provider` como referencia OpenCode, interpretada por el provider;
- opción B: un campo propio de la herramienta que el provider recibe fuera del contrato estándar;
- opción C: un único modelo por provider y varias instancias (se descarta si multiplica hosts y
  configuración).

No se avanza con una opción que obligue a DSH a validar modelos OpenCode contra su catálogo de
proveedores LLM. El criterio es que DSH no confunda un modelo OpenCode con un proveedor de LLM de
DSH.

## Herramienta `opencode_sdk`

Esquema inicial propuesto:

```text
opencode_sdk(
  prompt: string,                       // tarea autocontenida, obligatoria
  description: string,                   // etiqueta corta para el usuario
  cwd?: string,                          // directorio efectivo; default según cwdPolicy
  name?: string,                         // nombre opcional del hijo
  model?: string,                        // modelo OpenCode permitido
  profile?: string,                      // alias de modelo permitido
  fallback?: "config" | "off"            // usar la cadena configurada o desactivarla para esta tarea
) -> handle inmediato o resultado final
```

La forma de la devolución depende del puente:

- **Con activación de subagente:** devuelve un handle/nombre y el resultado llega por el aviso de
  finalización de DSH. Es el camino que conserva el flujo de DSH.
- **Sin activación:** devuelve el resultado final como resultado de herramienta. Sólo se acepta si
  el contrato de `ctx.tools` y los timeouts de DSH lo permiten; se prueba en F1.

El tool debe validar `cwd`, modelo permitido, perfil y permisos antes de crear la sesión. La
validación produce errores accionables, no stack traces.

## Política de delegación

Se registra una sección de prompt con el rol de DSH. El texto base es el de la línea base ACP,
adaptado a `opencode_sdk` y a la selección de modelo/rotación. Debe decir, como mínimo:

- DSH coordina, decide, descompone, comunica y revisa; OpenCode ejecuta.
- Se delega trabajo autocontenido e intensivo en tokens; no decisiones ni preguntas al usuario.
- El prompt de la tarea incluye objetivo, `cwd`, archivos/restricciones, criterios de aceptación y
  formato de resultado.
- Cada delegación es una sesión nueva, sin contexto heredado ni follow-up.
- El modelo pedido y la cadena autorizada se respetan; no se usan modelos fuera de la allowlist.
- Ante error de cuota, DSH debe mirar el diagnóstico y decidir; no inventar reintentos.

La sección se registra sólo si la herramienta y el proveedor están presentes, o se documenta que su
ausencia es un estado degradado explícito. El nombre de la sección no puede colisionar con la
política ACP.

## Coexistencia con ACP

- El plugin ACP usa proveedor `opencode` y herramienta `opencode`; el nuevo usa `opencode-sdk` y
  `opencode_sdk`.
- Los nombres de fila del patch son distintos: `opencode-sdk`, `tool-opencode-sdk`,
  `opencode-sdk-policy`.
- Se puede tener un perfil con los dos plugins y elegir en el agente; la guía de migración explica
  cómo deshabilitar ACP.
- No se recomienda mantener dos herramientas habilitadas a la vez en un entorno de producción sin
  una razón; DSH podría elegir cualquiera.

## Errores hacia DSH

| Situación | Error visible para DSH |
|---|---|
| SDK no carga / versión incompatible | `SDK_UNAVAILABLE` con versión detectada y requerida |
| autenticación de OpenCode ausente | `OPENCODE_AUTH_MISSING` con acción sugerida |
| modelo no permitido | `MODEL_NOT_ALLOWED` y el ID pedido |
| todos los modelos agotados | `MODEL_CHAIN_EXHAUSTED` con intentos |
| permisos/cwd inválidos | `RUN_SCOPE_REJECTED` con el alcance |
| cola llena / cancelación | `RUN_QUEUED` / `RUN_CANCELLED` |
| timeout | `RUN_TIMEOUT` con duración |
| error interno | `RUN_FAILED` con diagnóstico redactado |

Los códigos finales se fijan en F1 y se prueban por categoría. No se debe usar un único error
genérico para todo.

## Permisos y sandbox

El host SDK corre en el proceso de DSH o en su proceso Node hijo; no está confinado por el sandbox
de DSH. El `permission` del plugin se traduce a los permisos de OpenCode y se documenta que **no** es
un sandbox del sistema operativo (C5). Si se requiere aislamiento fuerte, será una capacidad
posterior con contenedores o sandbox del SO, no una promesa implícita de 1.0.

## Preguntas abiertas

- ¿El provider puede recibir un modelo OpenCode por `agentOptions` sin que DSH lo valide contra su
  catálogo? Dueño: arquitectura. Se verifica en F1.
- ¿Conviene registrar el proveedor además de la herramienta, o la herramienta puede usar el corredor
  sin pasar por `ctx.subagents`? Dueño: arquitectura. Propuesta: proveedor + activación; validar.
- ¿La herramienta debe devolver el handle inmediato o esperar el resultado? Dueño: UX. Propuesta:
  handle inmediato si el puente de subagentes lo permite; si no, resultado final y timeout
  configurable.
- ¿El plugin debe registrar un comando `/opencode-sdk` de diagnóstico? Dueño: producto. Propuesta:
  sí en F2 si la página de ajustes no alcanza.

## Qué sigue

[`10-SEGURIDAD-Y-PRIVACIDAD.md`](10-SEGURIDAD-Y-PRIVACIDAD.md) para fijar el modelo de confianza y
los controles.
