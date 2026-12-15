---
id: "11"
titulo: "Experiencia y superficies"
estado: borrador
version: "0.1"
depende_de: ["04", "06", "08", "09", "10"]
alimenta_a: ["12", "15", "18"]
ultima_revision: "2026-12-15"
---

# 11 — Experiencia y superficies

## Superficies

| Superficie | Fase | Qué muestra |
|---|---|---|
| Ficha del plugin en DSH | F1 | nombre, descripción, versión, estado, ícono |
| Herramienta `opencode_sdk` | F1 | firma, descripción y errores |
| Política de delegación | F1 | rol de DSH y reglas para delegar |
| Aviso de ejecución/finalización | F1 | handle, estado, resultado y modelo efectivo |
| Diagnóstico de salud | F1 | SDK, autenticación, host y modelos permitidos |
| Catálogo de modelos | F2 | modelos permitidos, alias y estado de cuota/cooldown |
| Página de ajustes | F3 | modelo, allowlist, rotación, permisos, concurrencia, prueba |
| Documentación | F3 | guía de instalación, migración y límites |

El MVP no necesita una página visual: la configuración por `cordis.patch.yml` y una herramienta de
diagnóstico alcanzan para validar el contrato. La página de ajustes es comodidad, no requisito de
F1.

## Recorrido principal

1. El usuario instala el bundle `dsh-opencode-sdk` y lo habilita en el perfil.
2. Configura al menos un modelo permitido y, si quiere, una cadena de rotación.
3. Le pide a DSH: "Delegá a OpenCode SDK: analizá este repositorio, corregí X y ejecutá las pruebas".
4. DSH arma un prompt autocontenido con `cwd`, restricciones y criterios de aceptación, y llama a
   `opencode_sdk` con el modelo pedido o el default.
5. El plugin valida, encola, crea la sesión OpenCode, ejecuta y devuelve el resultado final y el
   modelo efectivo. El tráfico de herramientas queda fuera de DSH.
6. Si la ejecución falla por cuota, DSH recibe un diagnóstico con los intentos; si la rotación está
   configurada, el plugin puede haber usado un modelo siguiente antes de devolver.
7. DSH revisa el resultado y decide si acepta, corrige o vuelve a delegar.

## La herramienta

La descripción de `opencode_sdk` debe ser breve y accionable:

- envía una tarea autocontenida a OpenCode;
- el hijo no ve esta conversación ni acepta seguimiento;
- el resultado que vuelve es el texto final y los metadatos de la ejecución;
- `cwd` y modelo se indican en la llamada o se toman de la configuración;
- el trabajo pesado e iterativo debe ir a esta herramienta; las decisiones se quedan en DSH.

Los parámetros exactos se fijan en F1 (`09`). El agente no debe tener que adivinar la forma de
devolución: si es un handle, la descripción dice cómo llega el resultado; si es directa, dice cuánto
puede tardar y cómo se cancela.

## Modelos conocidos por el agente

El agente necesita saber qué modelos puede pedir. Propuesta:

- la política enumera el default y, si son pocos, los alias permitidos;
- una herramienta de lectura `opencode_sdk_models` devuelve los IDs permitidos y su estado;
- si un agente pide un ID no permitido, recibe `MODEL_NOT_ALLOWED` con la lista permitida;
- no se deja que el agente invente un ID de modelo "parecido".

El catálogo visible nunca reemplaza la validación del plugin. El estado de cuota/cooldown es
informativo: el error real del SDK es el que decide.

## Ajustes propuestos (F3)

| Grupo | Campo | Comportamiento |
|---|---|---|
| Modelos | default | modelo por defecto |
| Modelos | permitidos | allowlist con marca `paid` |
| Modelos | alias | nombres cortos a IDs permitidos |
| Rotación | activar | off por defecto |
| Rotación | cadena | orden de fallback |
| Rotación | máximo de intentos | tope duro |
| Rotación | permitir pagos | off por defecto |
| Ejecución | permisos | perfil de OpenCode |
| Ejecución | concurrencia | tope de ejecuciones |
| Ejecución | timeout | límite por ejecución |
| Salud | probar modelo | ejecuta una prueba acotada y muestra resultado |
| Salud | estado SDK | versión, autenticación, host, listener |

La página usa los tokens de tema de DSH y componentes propios; no importa paquetes de UI de DSH
que no estén documentados como estables. Como no hay control de navegador en esta fase, no se
declara verificada visualmente: se prueba con una sesión nueva y revisión manual de claro/oscuro.

## Errores que el usuario debe entender

| Error | Mensaje que debe quedar claro |
|---|---|
| `SDK_UNAVAILABLE` | "El SDK no carga en esta versión de DSH. Se requiere X; se detectó Y." |
| `OPENCODE_AUTH_MISSING` | "OpenCode no tiene inicio de sesión. Ejecutá `opencode auth login`." |
| `MODEL_NOT_ALLOWED` | "El modelo X no está permitido. Permitidos: …" |
| `MODEL_CHAIN_EXHAUSTED` | "Se intentaron A y B; ambos fallaron. Último error: …" |
| `RUN_SCOPE_REJECTED` | "El cwd/permiso está fuera del alcance permitido." |
| `RUN_TIMEOUT` | "La tarea superó N minutos y se canceló." |
| `CONCURRENCY_BUSY` | "Hay N ejecuciones en curso; la tarea se encoló o se rechazó según política." |

Los mensajes no deben sugerir que el plugin es un sandbox ni que garantiza el uso de un modelo si
OpenCode lo cambió por su cuenta.

## Feedback y transparencia

- El resultado final debe indicar el modelo efectivo y, si hubo, el número de intentos.
- DSH debe poder mostrar al usuario el resultado sin el transcript del hijo.
- El registro local es opcional y redactado; no es una página de historial en 1.0.
- Un diagnóstico de salud debe estar a mano antes de delegar, no sólo cuando falla.

## Preguntas abiertas

- ¿El agente debe poder ver todos los modelos permitidos o sólo alias/etiquetas? Dueño: producto.
  Propuesta: IDs completos más alias, porque el usuario quiere modelos concretos.
- ¿La página de ajustes debe incluir autenticación de OpenCode o sólo mostrar si falta? Dueño: UX.
  Propuesta: mostrar estado y cómo resolverlo; no manejar credenciales.
- ¿Hace falta una herramienta separada de catálogo o el diagnóstico alcanza? Dueño: arquitectura.
  Propuesta: separada si el agente debe consultarla a menudo.

## Qué sigue

[`12-PLAN-DE-ENTREGA.md`](12-PLAN-DE-ENTREGA.md) para ordenar el trabajo y sus cortes.
