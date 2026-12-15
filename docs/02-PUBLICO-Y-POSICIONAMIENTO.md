---
id: "02"
titulo: "Público y posicionamiento"
estado: borrador
version: "0.1"
depende_de: ["01"]
alimenta_a: ["04", "11", "18"]
ultima_revision: "2026-12-15"
---

# 02 — Público y posicionamiento

## Para quién es

| Público | Problema que tiene | Qué le damos |
|---|---|---|
| Usuarios intensivos de DSH | Delegar a OpenCode obliga a instalar el CLI y, en ACP, el modelo queda fijado | Un backend embebido, con modelo por tarea y rotación |
| Usuarios con modelos gratuitos o cuotas limitadas | Un modelo agotado frena la tarea y no hay reintento ordenado | Una cadena de modelos autorizados y reintentos acotados, con registro |
| Desarrolladores de plugins DSH | Integrar un SDK en un plugin sin acoplarlo al host | Un paquete con capas `core`/`host`, pruebas y documentación |
| Equipos que quieren repartir carga | Necesitan varias tareas independientes de OpenCode | Delegaciones concurrentes con tope, `cwd` y resultado por tarea |
| Quien ya usa el plugin ACP | Quiere migrar sin perder su configuración de OpenCode | Nombres distintos, coexistencia y guía de migración |

## El problema, en una frase

OpenCode tiene modelos distintos y el SDK permite manejarlos desde el código; el transporte ACP
obliga a un ejecutable y, en las versiones relevantes, deja el modelo en manos de ACP/`big-pickle`.
DSH no puede administrar bien la fuerza de trabajo si no puede elegir el modelo ni saber cuál usó.

## Posicionamiento

`dsh-opencode-sdk` no es "otro cliente de OpenCode". Es la vía para que DSH **administre la fuerza
de trabajo** de OpenCode:

- **DSH** coordina, decide, descompone, comunica y revisa.
- **OpenCode SDK** ejecuta, con sus herramientas y su propio contexto.
- **El plugin** resuelve la frontera: modelo, permisos, directorio, cuota, concurrencia y registro.

La comparación honesta:

| Aspecto | ACP local (línea base) | `dsh-opencode-sdk` |
|---|---|---|
| Ejecutable de OpenCode | Requerido | No requerido si el SDK corre embebido |
| Modelo por tarea | No disponible en ACP | Sí, explícito |
| Rotación por cuota | No | Acotada y configurable |
| Concurrencia | Un proceso por tarea, sin tope del plugin | Tope y cola del plugin |
| Permisos | `allow`/`reject` de ACP | Perfil de permisos mapeado |
| Coexistencia | Sí, nombre `opencode` | Nombres nuevos, convive |
| Madurez | Probado en esta máquina | A validar en F0 |

## Lo que no queremos ser

- No queremos ser el plugin que "hace todo": el rol de DSH no se toca.
- No queremos competir con `dsh-opencode` (npm) ni con `dsh-opencode-acp`; queremos ser la variante
  SDK con un contrato claro.
- No queremos prometer gratuidad: el SDK es MIT, pero los modelos y cuotas dependen de OpenCode y
  del proveedor elegido.

## Preguntas abiertas

- ¿El público principal es el usuario final de DSH Desktop o el desarrollador de plugins? Dueño:
  producto. Propuesta: primero el usuario que ya tiene OpenCode, porque el ahorro de cuota le es
  inmediato.
- ¿`dsh-opencode-sdk` debe publicarse sin alcance en npm o bajo un alcance de la organización?
  Dueño: producto. Propuesta: sin alcance, nombre verificado libre (`16`, [Anexo C](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md)).

## Qué sigue

[`03-ESTADO-ACTUAL-Y-LINEA-BASE.md`](03-ESTADO-ACTUAL-Y-LINEA-BASE.md) para separar lo que ya está
probado de lo que el proyecto debe construir.
