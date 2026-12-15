---
id: "05"
titulo: "Glosario y convenciones"
estado: borrador
version: "0.1"
depende_de: ["04"]
alimenta_a: ["06", "07", "13", "14"]
ultima_revision: "2026-12-15"
---

# 05 — Glosario y convenciones

Un solo vocabulario para documentos, código, mensajes y backlog. Si un término no está acá, no se
usa.

## Dominio

| Término | Definición |
|---|---|
| **DSH** | DeepSeek Harness, el host que coordina y habla con el usuario |
| **OpenCode** | El agente de codificación que ejecuta el trabajo pesado |
| **`@opencode/sdk`** | El paquete npm que hospeda OpenCode dentro de un proceso |
| **host SDK** | La instancia de OpenCode creada por `OpenCode.create()` dentro del plugin |
| **sesión OpenCode** | Una sesión del host SDK con su propio contexto y su propio cwd |
| **ejecución** (`run`) | Una delegación de DSH, con su prompt, su modelo pedido y su resultado |
| **intento** (`attempt`) | Cada modelo/sesión que se prueba dentro de una ejecución |
| **modelo solicitado** | El modelo que pidió la herramienta o que salió de la cadena configurada |
| **modelo efectivo** | El modelo que OpenCode usó y que el SDK informa para el intento |
| **cadena de modelos** | Lista ordenada de modelos autorizados para un fallback |
| **modelo permitido** | Modelo que aparece en la lista de autorizados del plugin |
| **cuota** | El límite de uso de un modelo o proveedor en OpenCode |
| **límite de tasa** | Un rechazo temporal por frecuencia, no necesariamente por cuota agotada |
| **cooldown** | Ventana en la que un modelo que falló no se vuelve a intentar automáticamente |
| **efecto lateral** | Cambio de archivo, ejecución de comando o acción externa hecho por OpenCode |
| **idempotente** | Una tarea que puede repetirse sin duplicar efectos; en 1.0 es una excepción explícita |
| **proveedor de subagentes** | Registro de DSH que permite lanzar hijos desde el host |
| **herramienta** | Herramienta de DSH que el agente puede llamar (`opencode_sdk`) |
| **política de delegación** | Texto del prompt que le dice a DSH cuándo delegar |
| **`cwd`** | Directorio de trabajo de la tarea; debe ser explícito |
| **perfil de permisos** | Conjunto de acciones de OpenCode permitidas, denegadas o preguntadas |
| **corredor** (`runner`) | Componente de `core` que crea la sesión, envía el prompt y arma el resultado |
| **adaptador** | Componente de `host` que traduce DSH ↔ OpenCode |
| **registro** | Resumen auditable de una ejecución (no el transcript del hijo) |

## Nombres fijos del proyecto

| Cosa | Valor |
|---|---|
| Paquete / repositorio | `dsh-opencode-sdk` |
| Proveedor DSH | `opencode-sdk` |
| Herramienta DSH | `opencode_sdk` |
| Sección de política | `delegation:opencode-sdk-policy` |
| Directorio de trabajo | `dsh-opencode` |
| Línea base ACP | `@local/dsh-opencode-acp` 1.1.1 |
| SDK objetivo | `@opencode/sdk` 2.5.x, versión exacta a fijar en F0 |

Los nombres de proveedor y herramienta son provisionales antes de 1.0; una vez publicada la 1.0 se
mantienen dentro de 1.x (`04`, C7).

## Identificadores

| Prefijo | Uso | Ejemplo |
|---|---|---|
| `C1…C7` | Cláusulas del contrato | C4 |
| `D1…D6` | Defaults negociables | D2 |
| `RF-xx` | Requisito funcional | RF-05 |
| `TC-n` | Prueba de contrato | TC-3 |
| `T-xx` | Prueba de requisito | T-06 |
| `SDK-xx` | Tarea del backlog | SDK-22 |
| `ADR-xxx` | Decisión registrada | ADR-003 |
| `R-xx` | Riesgo | R-02 |

## Estados de un documento

`borrador` → `revisado` → `aprobado` → (`obsoleto`)

Los anexos con evidencia congelada usan `historico`.

## Convenciones de escritura

- Las tareas se nombran por resultado, no por tecnología: "rotación acotada", no "implementar
  fallback loop".
- Los criterios de terminado son verificables: dicen qué se observa, no "funciona".
- En los documentos, `OpenCode` es el agente; `opencode` (minúscula) sólo aparece en nombres de
  comando, paquete o herramienta.
- Los modelos se escriben como los reporta OpenCode, con la forma `proveedor/modelo`.
- Un error que el usuario puede accionar se escribe con qué pasó, qué no se tocó y qué hacer.

## Preguntas abiertas

- ¿El perfil de permisos se expresa con los nombres de OpenCode (`allow`/`reject`) o con nombres
  propios del plugin? Dueño: arquitectura. Se cierra en F0.
- ¿La cadena de modelos se expresa con IDs completos o con alias (`free`, `fast`, `heavy`)? Dueño:
  producto. Propuesta: ambos; el alias resuelve a IDs permitidos.

## Qué sigue

[`06-ARQUITECTURA.md`](06-ARQUITECTURA.md) para ubicar cada pieza.
