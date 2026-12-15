---
id: "08"
titulo: "Modelos, cuotas y rotación"
estado: borrador
version: "0.1"
depende_de: ["04", "05", "06", "07"]
alimenta_a: ["09", "11", "12", "13", "14", "17"]
ultima_revision: "2026-12-15"
---

# 08 — Modelos, cuotas y rotación

## Lo que se sabe y lo que falta

**Observado en la línea base:** el ACP de OpenCode, en la versión usada, terminó usando el modelo
por defecto `opencode/big-pickle`; el tool no expone modelo y la selección de ACP no era confiable.
Los issues de OpenCode citados en el [Anexo B](anexos/B-EVALUACION-SDK.md) documentan el problema.

**Documentado del SDK:** `@opencode/sdk` hospeda OpenCode en proceso, expone un cliente generado y
permite personalizar agentes, modelos y plugins. La API exacta para seleccionar/cambiar el modelo de
una sesión se valida en F0.

**No asumido:** que la cuota gratuita de un modelo sea independiente de la de otro, que un error de
cuota siempre tenga un código estable, o que se pueda reintentar sin duplicar efectos. Eso se prueba.

## Modelo permitido, modelo efectivo

- **Modelo permitido:** aparece en `models.allowed`.
- **Modelo solicitado:** viene de la herramienta, de un alias o del default.
- **Modelo efectivo:** el que reporta el SDK para el intento.
- Si el modelo solicitado no está permitido, la ejecución falla **antes** de crear la sesión.
- Si no hay modelo resoluble, la ejecución falla con `MODEL_NOT_CONFIGURED`.
- La ejecución siempre registra `requestedModel` y `effectiveModel` por separado.

## Selección de modelo

Orden de precedencia (`06`):

1. `model` explícito de la herramienta;
2. `profile`/alias de la herramienta, resuelto a un `id` permitido;
3. `models.default`;
4. cadena de fallback de `models.rotation`, sólo si la rotación está habilitada.

Un alias que apunta a un modelo no permitido es un error de configuración. Un `model` desconocido
no cae al default: devuelve error para que DSH pueda corregir.

## Catálogo y cuota

F0 debe responder:

- de dónde salen los modelos disponibles (API del SDK, configuración de OpenCode);
- qué metadatos trae cada modelo (proveedor, costo, tipo, si es gratuito);
- si la cuota es por modelo, por proveedor o compartida;
- qué error devuelve cada caso de cuota/límite;
- si hay `retry-after` o ventana de tiempo;
- si el uso (`usage`) se informa por evento o al final.

El catálogo del plugin es una **caché de presentación**, no la fuente de verdad de la cuota. Antes de
un intento se consulta la lista permitida; el error real manda.

## Taxonomía de errores

| Categoría | ¿Se rota? | Condición | Acción |
|---|---|---|---|
| `AUTH` | no | credencial ausente/expirada | diagnosticar y pedir login en OpenCode |
| `MODEL_NOT_ALLOWED` | no | no está en la allowlist | corregir configuración o pedido |
| `MODEL_UNAVAILABLE` | sí | el modelo no está disponible temporalmente | siguiente permitido |
| `QUOTA_EXHAUSTED` | sí | cuota/free-limit agotado | cooldown + siguiente permitido |
| `RATE_LIMITED` | sí | rechazo temporal de tasa | cooldown + siguiente permitido |
| `PROVIDER_UNAVAILABLE` | sí | proveedor caído/no disponible | siguiente permitido |
| `INVALID_REQUEST` | no | prompt/cwd/parámetros inválidos | devolver el error |
| `CONTEXT_LIMIT` | no | el prompt no cabe | acortar o dividir en DSH |
| `CANCELLED` | no | el usuario canceló | propagar cancelación |
| `TIMEOUT` | no | venció el tiempo | informar; no reintentar a ciegas |
| `INTERNAL` | no | fallo interno/desconocido | diagnóstico; no rotar por defecto |
| `UNKNOWN` | no | no se pudo clasificar | diagnóstico; no rotar por defecto |

La clasificación se implementa en `core/quota` y se cubre con `TC-4` y `T-06`. La lista puede
agregar categorías, pero no puede convertir un error desconocido en rotación automática.

## Rotación: reglas

1. Sólo se activa si `models.rotation.enabled` es verdadero.
2. Sólo usa modelos de `models.allowed` y de la cadena configurada.
3. `maxAttempts` es un tope duro, incluso si la cadena tiene más modelos.
4. **Guardia de efectos:** si el intento ya disparó una herramienta de OpenCode, no se reintenta.
   En 1.0 no se distingue herramienta de lectura de escritura; la regla conservadora es "ninguna
   herramienta" para rotar.
5. Un reintento usa una **sesión nueva** con el mismo prompt y el mismo `cwd`.
6. Un modelo que falló por cuota/tasa entra en cooldown; no se elige de nuevo hasta que expire.
7. Un fallo de autenticación, validación o cancelación no rota.
8. Si no quedan modelos, se devuelve un error agregado con la lista de intentos. No se inventa un
   modelo.
9. Un modelo `paid: true` sólo se intenta si `allowPaid` es verdadero; si no, se salta y se registra
   que se omitió por política.
10. El número de intentos no puede crecer por reintentos internos del SDK; el plugin debe imponer su
    propio tope.

## Tormentas de reintentos y concurrencia

- El cooldown es compartido por el plugin, no por ejecución, para que N tareas concurrentes no
  repitan el mismo modelo fallido a la vez.
- Si todos los modelos permitidos están en cooldown, las ejecuciones nuevas fallan sin crear
  sesiones.
- La cola (`core/scheduler`) limita cuántos intentos están en vuelo (D2).
- El estado de cooldown puede perderse al reiniciar; es una optimización, no una garantía de cuota.

## Registro de intentos

Cada ejecución registra una tabla como:

```text
intento  modelo                     inicio  fin     herramientas  resultado
1        opencode/big-pickle       12:00   12:01   0             free-limit
2        proveedor/modelo-siguiente 12:01   12:04   3             completed
```

El registro no guarda el contenido de las herramientas ni el prompt; sólo metadatos. El modelo
efectivo se reporta a DSH en el resultado de la ejecución.

## Criterios de aceptación

- `TC-4` y `T-06` en verde.
- Con cuota agotada y dos modelos permitidos, la ejecución usa el segundo una sola vez.
- Con una herramienta ya ejecutada, no hay reintento.
- Con `allowPaid: false`, un modelo marcado pago no se intenta.
- Con todos los modelos en cooldown, una ejecución nueva falla con diagnóstico, sin crear sesiones.
- El registro muestra modelo solicitado, efectivo e intentos.

## Preguntas abiertas

- ¿La cuota gratuita es una sola bolsa diaria o por modelo? Dueño: arquitectura. Se mide en F0; no
  se asume.
- ¿Los modelos gratuitos se reportan como `paid: false` desde el SDK o hay que mantener una lista?
  Dueño: arquitectura. Propuesta: usar metadatos del SDK más override explícito del usuario.
- ¿La rotación por defecto debe estar desactivada o activada con una única cadena? Dueño: producto.
  Propuesta: desactivada (D1); activarla es explícito.
- ¿Se puede reintentar en un error `CONTEXT_LIMIT` con un modelo de ventana mayor? Dueño: producto.
  Propuesta: no en 1.0; sería una estrategia distinta, no una rotación por cuota.

## Qué sigue

[`09-INTEGRACION-DSH.md`](09-INTEGRACION-DSH.md) para conectar esta política con los servicios del
host.

