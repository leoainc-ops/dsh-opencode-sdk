---
id: "A"
titulo: "Anexo A — Línea base ACP"
estado: historico
version: "0.1"
depende_de: []
alimenta_a: []
ultima_revision: "2026-12-15"
---

# Anexo A — Línea base ACP

> **Documento histórico.** Describe la evidencia reunida el 2026-12-15 sobre el prototipo local.
> No se actualiza con el proyecto nuevo; los documentos vivos que se derivan son `03`, `04` y `12`.

## Qué se probó

Un plugin local de DSH, `@local/dsh-opencode-acp` 1.1.1, que registra un proveedor ACP para OpenCode
y una herramienta de delegación. Se instaló en el perfil `desktop` de DSH y se probó con el OpenCode
Desktop CLI en Windows.

El plugin tiene tres filas:

| Fila | Plugin | Función |
|---|---|---|
| `subagent-acp-opencode` | `@deepseek-ai/dsh-subagent-acp` | proveedor ACP `opencode`, comando `opencode-cli.exe acp`, permiso `allow` |
| `tool-subagent-opencode` | `@deepseek-ai/dsh-tool-subagent` | herramienta `opencode` |
| `opencode-delegation-policy` | `@local/dsh-opencode-acp` | sección de prompt para que DSH delegue trabajo pesado |

## Evidencia observada

| Prueba | Resultado |
|---|---|
| Instalación en perfil | bundle 1.1.1 instalado; `application: applied` |
| Filas activas | proveedor, herramienta y política activos |
| Delegación corta | una tarea devolvió `OK` |
| Tarea con herramientas | OpenCode ejecutó una revisión de UX y devolvió hallazgos |
| Contexto de DSH | la respuesta final volvió; el tráfico de herramientas no se incorporó a la conversación |
| Política | se observó la sección de delegación en el prompt de DSH |
| Política actualizada | el paquete 1.1.1 quedó instalado; la nueva generación de la política requería reiniciar DSH |
| Costo/uso | no se registró un resumen de uso por ejecución en el plugin |

## Funcionamiento conocido

- Cada delegación lanza un proceso OpenCode nuevo por ACP y es de una sola vez.
- El hijo no ve la conversación de DSH; recibe el prompt y un `cwd`.
- El resultado que vuelve es sólo el texto final de OpenCode.
- El permiso ACP `allow` aprueba solicitudes de herramientas; OpenCode corre con la cuenta del
  usuario y fuera del sandbox de DSH.
- El modelo no se pasa por la herramienta. En la versión observada, ACP terminó usando
  `opencode/big-pickle`.
- La política de rol le dice a DSH que planifique, decida, descomponga y revise, y que delegue
  exploración, edición, pruebas, builds, logs y trabajo de gran volumen.

## Límites observados

1. **Ejecutable externo obligatorio.** La ruta es versionada y específica de OpenCode Desktop; una
   actualización puede romper la configuración.
2. **Modelo no confiable.** ACP ignoró la selección de modelo y usó el valor por defecto; los issues
   de OpenCode lo documentan (ver [Anexo B](B-EVALUACION-SDK.md)).
3. **Sin rotación por cuota.** Una falla de cuota termina la tarea.
4. **Sin control de concurrencia del plugin.** Cada llamada abre un proceso; no hay tope ni cola.
5. **Sin registro de modelo/uso.** No se puede auditar qué modelo se usó ni cuánto costó.
6. **Permisos amplios.** `allow` no da un perfil de mínimo privilegio por tarea.
7. **Una sola vez.** No hay follow-up ni continuación de sesión.
8. **Sin página de ajustes.** La configuración vive en el patch del perfil.

## Qué se hereda

- La idea de una **política de delegación** en el prompt de DSH.
- La **semántica de tarea**: prompt autocontenido, `cwd`, respuesta final y sin contexto del padre.
- La **prueba de que el patrón funciona** con una sesión real de DSH y una revisión de UX.
- La **advertencia de seguridad**: el hijo no está en el sandbox de DSH.

## Qué se descarta

- El transporte ACP como camino principal del proyecto nuevo.
- La ruta fija al CLI de OpenCode Desktop.
- Depender de un ejecutable externo para cada tarea.
- El supuesto de que un único modelo por defecto alcanza para todo.

## Referencias del entorno

- DSH observado: `0.2.2-rc.5` en el perfil de prueba.
- OpenCode Desktop observado: CLI `2.5.1` con subcomando `acp`.
- Línea base del paquete: `@local/dsh-opencode-acp` 1.1.1.
- No se publicó este prototipo en npm; es una línea base local.

## Preguntas abiertas

- Ninguna para este anexo. Las preguntas vivas están en `03`, `04` y `12`.
