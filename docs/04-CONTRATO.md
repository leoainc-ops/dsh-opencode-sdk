---
id: "04"
titulo: "Contrato del producto"
estado: borrador
version: "0.1"
depende_de: ["01", "02", "03"]
alimenta_a: ["06", "07", "08", "09", "10", "11", "14", "16"]
ultima_revision: "2026-12-15"
---

# 04 — Contrato del producto

Este documento es **vinculante**. Cualquier especificación que lo contradiga está mal. Modificarlo
exige una versión mayor del software (`16`) y una revisión registrada en `19`.

Hay dos zonas:

- **Invariantes** (C1–C7): no se relajan nunca.
- **Negociable** (D1–D6): defaults, superficies y ceremonia. Se ajustan sin romper el contrato.

---

## C1 — Separación de contexto

**Enunciado.** Por defecto, DSH recibe sólo el resultado final de la delegación y sus metadatos
(modelo efectivo, uso, duración, estado). Los mensajes, llamadas y resultados de herramientas de
OpenCode no entran en la conversación de DSH. Ver el transcript del hijo para depurar no lo
incorpora al contexto del padre.

**Alcance.** Toda ejecución, reintento y ejecución concurrente. Un intento fallido devuelve un
diagnóstico acotado, no su transcript.

**Prueba.** `TC-1`: ejecutar una tarea con herramientas en OpenCode y verificar que el resultado que
recibe DSH es el texto final, sin los eventos de herramientas.

**Si se viola.** La delegación deja de ahorrar contexto y contamina el presupuesto de tokens de DSH.

## C2 — Sesión independiente y de una sola vez

**Enunciado.** Cada ejecución crea una sesión OpenCode nueva. El hijo no hereda la conversación, el
prompt de sistema ni la configuración privada del padre; recibe el prompt de la tarea y el `cwd`. En
1.0 no hay follow-up: un reintento usa una sesión nueva.

**Alcance.** Toda delegación, incluso las que se lanzan en paralelo o se reintentan.

**Prueba.** `TC-2`: delegar dos tareas con contextos distintos y verificar que cada hijo sólo ve su
prompt y su directorio; intentar continuar una sesión y verificar que no está disponible.

**Si se viola.** El hijo actúa con información que no le correspondía y el costo/aislamiento del
diseño desaparecen.

## C3 — Modelo explícito y auditable

**Enunciado.** El modelo efectivo de cada ejecución es el pedido por la tarea, el configurado como
default o el siguiente de la cadena autorizada. El registro de la ejecución contiene modelo
solicitado, modelos intentados, modelo efectivo, uso y resultado. No hay una elección de modelo
oculta. Si el modelo pedido no está permitido, la ejecución falla con un error claro, no se cambia
en silencio.

**Alcance.** Toda ejecución, incluida la que no usa rotación y la que falla antes de invocar al
modelo.

**Prueba.** `TC-3`: dos tareas piden dos modelos distintos y el registro confirma cada modelo
efectivo; una tarea pide un modelo no permitido y falla sin cambiar de modelo.

**Si se viola.** DSH vuelve a no poder administrar la fuerza de trabajo ni explicar el costo.

## C4 — Rotación acotada y segura

**Enunciado.** La rotación sólo usa modelos de una lista autorizada, tiene un número máximo de
intentos y no puede entrar en un bucle. El plugin no reintenta después de que OpenCode ejecutó una
herramienta, salvo que una versión futura marque la tarea como idempotente de forma explícita. No
hay fallback pago automático sin configuración que lo permita. Si todos los modelos fallan, se
devuelve un error agregado con los intentos.

**Alcance.** Errores de cuota, límite de tasa, modelo no disponible o proveedor no disponible. Los
errores de autenticación, contrato inválido o cancelación no disparan rotación.

**Prueba.** `TC-4`: simular cuota agotada con una cadena de dos modelos y verificar el orden y el
límite; simular una falla después de una llamada a herramienta y verificar que no hay reintento.

**Si se viola.** Se duplican efectos laterales, se gasta cuota sin permiso o se entra en un ciclo de
reintentos.

## C5 — Permisos y alcance explícitos

**Enunciado.** Cada ejecución tiene un `cwd` efectivo resuelto (pedido o heredado de la sesión DSH) y un perfil de permisos. El plugin no
amplía ese alcance por sí solo. OpenCode corre con privilegios del usuario del proceso de DSH y
**no está confinado por el sandbox de DSH**; el contrato no promete esa confinación. Las credenciales
de OpenCode no se copian a la configuración del plugin.

**Alcance.** Todas las ejecuciones, incluidos los reintentos y las tareas paralelas.

**Prueba.** `TC-5`: un `cwd` fuera del alcance declarado se rechaza; un permiso denegado impide la
acción; el plugin no expone credenciales en logs ni en el registro.

**Si se viola.** El plugin se vuelve una escalada de privilegios disfrazada de delegación.

## C6 — Ciclo de vida limpio

**Enunciado.** Al descargar el plugin, al recibir una cancelación o al vencer un timeout, el host y
las sesiones abiertas se cierran, la cola se vacía y no quedan procesos, handles ni tareas huérfanas.
La concurrencia respeta el tope configurado.

**Alcance.** Descarga del plugin, apagado de DSH, abortos del usuario, timeouts y errores del host.

**Prueba.** `TC-6`: descargar el plugin con una ejecución en curso y verificar que no queda nada
activo; lanzar N+1 tareas y verificar que la N+1 espera.

**Si se viola.** El perfil de DSH queda con recursos colgados y la siguiente sesión hereda un estado
ambiguo.

## C7 — Compatibilidad explícita

**Enunciado.** El plugin verifica la versión de DSH y del SDK al activarse. Si falta una capacidad o
la versión no es compatible, falla con un diagnóstico claro y no registra herramientas a medias. No
hay degradación silenciosa a ACP ni a otro transporte. Los nombres públicos de proveedor y
herramienta son estables dentro de 1.x.

**Alcance.** Activación, actualización y cambio de versión del perfil.

**Prueba.** `TC-7`: cargar con una versión simulada incompatible y verificar que no se registra el
tool y que el error nombra la versión y la capacidad faltante.

**Si se viola.** El usuario no puede distinguir un plugin roto de un modelo que no funciona.

---

## Zona negociable

| # | Qué | Default propuesto | Por qué |
|---|---|---|---|
| D1 | Rotación automática | desactivada por defecto; se activa con una cadena autorizada | evita gasto y reintentos no deseados |
| D2 | Concurrencia máxima | 1; configurable | no saturar CPU, memoria y cuota por sorpresa |
| D3 | Perfil de permisos | `workspace-write`; nunca `allow` implícito | la delegación no debe ser acceso total por defecto |
| D4 | Historial de ejecuciones | metadatos de las últimas 100; prompts sólo con diagnóstico explícito | trazabilidad sin guardar contenido sensible |
| D5 | Página de ajustes | después de F2; F1 se configura por `cordis.patch.yml` | primero el contrato, después la comodidad |
| D6 | Nombres | proveedor `opencode-sdk`, herramienta `opencode_sdk` | convivencia con el ACP `opencode` |

`rotation: enabled` y `permission: allow` son decisiones explícitas del usuario, no defaults.

## Reglas de cambio

1. Cambiar un invariante (C1–C7) = versión mayor + revisión de `19`.
2. Cambiar un default D1–D6 = versión mayor si altera qué se permite o qué se gasta; menor si sólo
   agrega.
3. Agregar un invariante requiere una prueba `TC-n` antes de aprobarse.
4. El contrato se versiona aparte: `contract/1`. Un cambio incompatible produce `contract/2`.

## Preguntas abiertas

- ¿La rotación automática debe poder incluir modelos pagos si el usuario los autoriza en la cadena?
  Dueño: producto. Propuesta: sí, sólo con `allowPaid: true` explícito.
- ¿Se puede reintentar una tarea después de una herramienta de sólo lectura? Dueño: arquitectura.
  Propuesta: no en 1.0; el spike debe demostrar una clasificación confiable antes de relajarlo.
- ¿Cuál es el perfil de permisos por defecto de OpenCode SDK y qué herramientas permite? Dueño:
  arquitectura. Se resuelve en F0/F1.

## Qué sigue

[`05-GLOSARIO-Y-CONVENCIONES.md`](05-GLOSARIO-Y-CONVENCIONES.md) para fijar el vocabulario con el que
se escriben las especificaciones.



