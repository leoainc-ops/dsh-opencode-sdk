---
id: "03"
titulo: "Estado actual y línea base"
estado: borrador
version: "0.1"
depende_de: ["01"]
alimenta_a: ["04", "06", "11", "12"]
ultima_revision: "2026-12-15"
---

# 03 — Estado actual y línea base

Lo que existe hoy, sin adornos, y lo que este proyecto hereda.

## Qué existe

Un plugin local de DSH, `@local/dsh-opencode-acp` versión 1.1.1, instalado en el perfil `desktop`.
Hace tres cosas:

- registra el proveedor ACP `opencode` usando el CLI de OpenCode Desktop (`opencode-cli.exe acp`);
- agrega la herramienta `opencode` mediante `@deepseek-ai/dsh-tool-subagent`;
- inyecta una política de delegación en el prompt de DSH.

El detalle está en el [Anexo A](anexos/A-LINEA-BASE-ACP.md). La evidencia de la línea base:

| Verificación | Resultado |
|---|---|
| Perfil y filas cargadas | proveedor, herramienta y política activos |
| Delegación real | una tarea devolvió `OK`; otra ejecutó una revisión de UX con OpenCode |
| Modelo | ACP usó el modelo por defecto de OpenCode (`big-pickle` en la versión observada) |
| CLI externo | requerido y atado a una ruta versionada de OpenCode Desktop |
| Política | visible en el prompt de DSH; pendiente de reinicio la generación 1.1.1 |

## Qué funciona bien (se conserva la idea)

- **Delegación con resultado final.** DSH no carga el tráfico de herramientas del hijo.
- **Política de rol.** DSH coordina, OpenCode ejecuta; está escrita y probada en una sesión real.
- **Contexto acotado.** La tarea es autocontenida y el hijo no hereda la conversación DSH.
- **Revisor externo.** Usar OpenCode para revisar un artefacto funcionó como caso de uso real.

## Dónde falla (lo que el proyecto debe resolver)

| Límite | Consecuencia |
|---|---|
| El CLI externo es obligatorio | Hay que instalarlo, autenticarlo y actualizar la ruta cuando cambia la versión de OpenCode Desktop |
| ACP ignora el modelo elegido y usa `big-pickle` en las versiones observadas | DSH no puede repartir tareas entre modelos ni usar el modelo que conviene a cada una |
| No hay rotación por cuota | Un modelo agotado hace fallar la tarea; no hay fallback ordenado |
| Sin tope de concurrencia del plugin | Varias delegaciones pueden saturar CPU, memoria y cuota |
| Sin registro de modelo/uso por ejecución | No se puede auditar qué modelo se usó ni cuánto costó |
| Permisos en `allow` | OpenCode puede editar y ejecutar con la cuenta del usuario; el alcance no es explícito por tarea |
| Sin página de ajustes | La cadena de modelos y los permisos se editan a mano en el patch |
| Un-shot sin continuación | El hijo no admite seguimiento en la misma sesión |

## Qué hereda el proyecto

- La **política de delegación** como texto base, adaptada al nuevo nombre de herramienta.
- La **semántica de tarea**: prompt autocontenido, `cwd`, resultado final, sin contexto del padre.
- El **uso de `ctx.subagents`**: el nuevo backend debe integrarse como proveedor de subagentes, no
  como un proceso suelto.
- La **disciplina de pruebas**: una delegación real y una tarea de revisión como evidencia.
- El **nombre de la herramienta** no se hereda: `opencode_sdk` para convivir con ACP.

## Qué se descarta

- El transporte ACP como implementación principal.
- La ruta versionada al ejecutable de OpenCode Desktop.
- La dependencia de un proceso externo para cada tarea.
- Suponer que el modelo por defecto es suficiente para todas las tareas.

## Lo que falta averiguar

El estado del SDK no está verificado en el runtime de DSH. El [Anexo B](anexos/B-EVALUACION-SDK.md)
resume lo que dice la documentación y lo que exige el spike F0: carga en Electron/Node, módulos
nativos, autenticación, selección de modelo y clasificación de errores.

## Preguntas abiertas

- ¿El plugin ACP debe quedar instalado durante toda la transición o se retira al validar F1? Dueño:
  producto. Propuesta: queda instalado y deshabilitado por perfil, para poder volver atrás.
- ¿La política de delegación se duplica para `opencode_sdk` o se reemplaza la del ACP? Dueño:
  arquitectura. Propuesta: se agrega una política nueva con nombre propio; las dos pueden convivir
  con nombres distintos.

## Qué sigue

[`04-CONTRATO.md`](04-CONTRATO.md) para fijar las garantías que el nuevo plugin debe cumplir.
