---
id: "07"
titulo: "Modelo de configuración y datos"
estado: borrador
version: "0.1"
depende_de: ["04", "05", "06"]
alimenta_a: ["08", "09", "13", "14", "15"]
ultima_revision: "2026-12-15"
---

# 07 — Modelo de configuración y datos

Hay tres cosas distintas que no deben mezclarse:

1. **Configuración del plugin** (`cordis.patch.yml` o página de ajustes): no contiene secretos.
2. **Registro de ejecuciones**: metadatos auditables, acotados y sin el transcript del hijo.
3. **Estado nativo de OpenCode**: autenticación, configuración de modelos y sesiones; lo administra
   OpenCode, no el plugin.

La forma exacta de la configuración se cierra en F1. El siguiente esquema es la propuesta de
trabajo, no una API prometida.

## Configuración propuesta

```yaml
- id: opencode-sdk
  name: dsh-opencode-sdk
  config:
    host:
      mode: in-process
    models:
      default: opencode/big-pickle
      allowed:
        - id: opencode/big-pickle
          paid: false
        - id: otro-proveedor/otro-modelo
          paid: true
      aliases:
        default: opencode/big-pickle
      rotation:
        enabled: false
        maxAttempts: 2
        allowPaid: false
        cooldownMinutes: 10
    run:
      cwdPolicy: session-default
      permission: workspace-write
      concurrency: 1
      timeoutMs: 1800000
    history:
      enabled: true
      keep: 100
      storePrompts: false
```

Reglas de configuración:

- **El default no se hardcodea a `big-pickle`.** El ejemplo lo usa porque es el modelo observado en
  la línea base; el operador debe configurar el que quiera.
- `allowed` es la allowlist. Un alias debe resolver a un `id` presente en ella.
- `allowPaid` sólo puede ser `true` si hay al menos un modelo permitido con `paid: true`; no se
  activa por accidente.
- `cooldownMinutes` no reemplaza el máximo de intentos ni el guardia de efectos laterales.
- `cwdPolicy: session-default` usa el directorio de la sesión DSH si la herramienta no recibe `cwd`;
  el `cwd` efectivo se registra siempre. `explicit` exige que la herramienta lo reciba.
- Los valores de permisos y timeout se validan contra la versión de DSH/OpenCode en F0.

## Secretos y autenticación

- OpenCode conserva su autenticación en su propio almacén. El plugin **no** copia claves a
  `cordis.patch.yml`, al registro de ejecuciones ni al repositorio.
- Si en F0 se decide inyectar configuración al host SDK, se hace en memoria desde variables de
  entorno o el almacén de credenciales de DSH, nunca en el patch versionado.
- Los logs y diagnósticos pasan por `core/redact`; no se registra el prompt ni el contenido de la
  respuesta por defecto.

El [Anexo B](anexos/B-EVALUACION-SDK.md) registra qué se sabe de la carga de configuración y
autenticación del SDK; cualquier mecanismo nuevo se documenta antes de usarlo.

## Registro de una ejecución

Propuesta de campos mínimos:

| Campo | Por qué |
|---|---|
| `runId` | identificar la delegación |
| `parentSessionId` | vincularla a la sesión DSH que la originó |
| `label` / `description` | mostrar en el resumen |
| `cwd` efectivo | saber dónde se ejecutó |
| `requestedModel` | lo que pidió la herramienta o la cadena |
| `chain` | modelos autorizados en esta ejecución |
| `attempts[]` | modelo, inicio/fin, categoría de error, si ejecutó herramientas |
| `effectiveModel` | responder "¿qué modelo contestó?" |
| `status` | completado, error, cancelado, timeout |
| `usage` | tokens reportados por el SDK, si están disponibles |
| `toolCalls` | cantidad/conteo, no el contenido, para el guardia de efectos |
| `startedAt` / `endedAt` | duración y diagnóstico |

No se guarda, por defecto:

- el prompt completo;
- el texto final completo;
- los tool calls o sus resultados;
- el token o la credencial de OpenCode.

El registro es **metadato**, no un reemplazo del historial de DSH ni del historial de sesiones de
OpenCode. Si se persiste, se escribe de forma atómica y con retención de `keep` entradas; la
persistencia por defecto se decide en F2/F3. El [Anexo A](anexos/A-LINEA-BASE-ACP.md) describe el
enfoque más simple de la línea base, que no necesita archivo de registro.

## Datos en memoria

| Dato | Vida | Nota |
|---|---|---|
| host SDK | mientras el plugin está activo | se cierra en `dispose` |
| catálogo de modelos | caché con TTL | no es fuente de verdad de la cuota |
| cooldown por modelo | memoria, opcionalmente persistido | evita reintentos en tormenta |
| cola de ejecuciones | memoria | se cancela al descargar |
| registro de ejecuciones | memoria + persistencia opcional | metadato acotado |

## Formato y versionado

- La configuración y el registro llevan número de versión independientes; un cambio que impida leer
  una versión anterior exige una ADR y una versión mayor del software (`16`).
- Ningún evento nuevo de DSH se agrega al log de sesión (`09`).
- Un registro corrupto se descarta con diagnóstico; no impide arrancar el plugin ni se usa para
  decidir una rotación.

## Preguntas abiertas

- ¿El SDK lee la autenticación de OpenCode del mismo perfil de usuario y del mismo `$HOME` que el
  proceso de DSH? Dueño: arquitectura. Se valida en F0.
- ¿El modelo se cambia por sesión o hay que crear un host por modelo? Dueño: arquitectura. Se valida
  en F0 y decide `17`.
- ¿El registro de ejecuciones tiene que sobrevivir a un reinicio de DSH en 1.0? Dueño: producto.
  Propuesta: no para el MVP; metadatos persistentes acotados en F2.
- ¿Se puede sumar el uso a una métrica de DSH sin escribir eventos desconocidos? Dueño: arquitectura.
  Propuesta: no en 1.0; el uso queda en logs y en el resultado.

## Qué sigue

[`08-MODELOS-CUOTAS-Y-ROTACION.md`](08-MODELOS-CUOTAS-Y-ROTACION.md) para convertir esta base de
datos en una política de selección y reintento.
