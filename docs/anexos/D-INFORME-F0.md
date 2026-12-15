---
id: "D"
titulo: "Anexo D — Informe F0 (viabilidad del SDK)"
estado: historico
version: "0.3"
depende_de: []
alimenta_a: []
ultima_revision: "2026-12-15"
---

# Anexo D — Informe F0 (viabilidad del SDK)

> **Evidencia congelada al 2026-12-15.** El trabajo crudo y los logs completos quedaron en un
> directorio de trabajo local de la sesión; este anexo resume lo verificado sin incluir rutas
> personales, credenciales, direcciones IP ni identificadores de sesión.

## Veredicto

**GO técnico condicionado.** `@opencode/sdk@2.5.1` carga y funciona bajo Node 24 y bajo el Electron
de DSH; crea host, sesiones y se cierra; los módulos nativos probados cargan en ambas ABI; no se
observó el CLI de OpenCode en la ruta de ejecución. **No se demostró todavía una respuesta real de un modelo**: los modelos gratuitos probados devolvieron `provider.free-limit` (HTTP 429). Un host con una copia consistente de la DB de OpenCode cargó una credencial OAuth activa de "OpenCode Personal", pero siguió listando 0 providers/modelos y el free-limit persistió. La hipótesis de credencial no cargada no explica por sí sola el bloqueo; la evidencia apunta a cuota gratuita agotada, aunque el catálogo vacío del host sigue sin explicarse. F1 se inició con la autorización del propietario y pruebas con SDK simulado; la verificación E2E con modelo real queda pendiente de cuota.

## Entorno verificado

| Elemento | Valor |
|---|---|
| DSH | `0.2.2-rc.5` en el perfil de prueba |
| Host de DSH observado | proceso Electron `DeepSeek Harness.exe` (Electron 44.7.0, Node 24.21.0, ABI 149) |
| Node bundleado de DSH | Node 24.21.0, ABI 137 |
| SDK | `@opencode/sdk@2.5.1` (ESM) |
| CLI de OpenCode | `opencode v2.5.1`; usado sólo para metadata (`--version`, `models`) |
| Plataforma | Windows x64 |
| Gestor del spike | pnpm 11.28.5 |

## Resultados verificados

| Prueba | Resultado |
|---|---|
| Import ESM del SDK en Node | **PASS** (~9,9 s en frío) |
| Import ESM del SDK en Electron de DSH | **PASS** (~11,0 s en frío) |
| `OpenCode.create()` en Node | **PASS** (~257 ms) |
| `OpenCode.create()` en Electron | **PASS** (~683 ms) |
| `host.close()` en ambos runtimes | **PASS** (~22–34 ms) |
| Crear sesión con `location.directory` | **PASS** |
| `sessions.create({ model: { providerID, id } })` | **PASS**: sesiones con `opencode/big-pickle` y `opencode/deepseek-v4.1-flash-free` |
| `sessions.switchModel({ sessionID, model })` | **PASS**: el modelo de sesión cambia |
| Modelo inválido | La sesión se crea con el ID inválido; el prompt falla con `provider.no-route` / `Model unavailable` |
| Prompt real "Responde únicamente OK" | La llamada se acepta; con `opencode/big-pickle` y con `opencode/deepseek-v4.1-flash-free` la sesión termina en `provider.free-limit` (HTTP 429, `retryAfterMs`); **no hay texto final** |
| Módulos nativos bajo ABI 137 y 149 | **PASS**: `@parcel/watcher`, `@lydell/node-pty`, `@ff-labs/fff-node`, `@silvia-odwyer/photon-node` cargan; sin error de ABI/`dlopen` |
| Listener TCP del host | **No observado** en el PID del host, en Node ni en Electron; `server.info().urls = []`; router in-memory en el código |
| Procesos hijos del SDK | No se observó CLI de OpenCode ni procesos hijos generados por el spike; el CLI usado para metadata fue aparte |
| Catálogo de modelos del host SDK | `model.list()` y `provider.list()` devolvieron 0; el CLI listó 11 modelos `opencode/*` |
| Autenticación real | El CLI reporta "OpenCode Personal stored". Un host con una copia consistente de la DB de OpenCode cargó 1 credencial OAuth activa de `opencode` ("Personal"), pero mantuvo 0 providers/modelos y falló por free-limit |

## Evidencia de cuota y errores

- `provider.free-limit`: `SessionStructuredError` en el mensaje del asistente y en el evento `idle`,
  con `status: 429`, `response.body` y `retryAfterMs` (en una corrida ~4,44 M ms). El resultado de la
  sesión fue `failed`, con tokens y costo en cero. No fue una excepción JavaScript de transporte.
- La misma categoría `provider.free-limit` apareció con dos modelos gratuitos distintos y con una copia de la DB de autenticación que cargó la credencial OAuth de OpenCode Personal; el host mantuvo 0 providers/modelos y el free-limit persistió. La evidencia apunta a cuota gratuita agotada; el motivo del catálogo vacío sigue sin explicarse.
- `provider.no-route`: sesión con modelo inexistente, sin `status`; mensaje `Model unavailable:
  opencode/no-such-model-xyz`.
- Clasificación propuesta: `provider.free-limit`, `provider.quota`, `provider.rate-limit` y
  `provider.no-route` son categorías de rotación; `provider.auth`, `provider.invalid-request` y
  `permission.rejected` no deben rotar. Clasificar por `error.type`/`status`/`retryAfterMs`, no por
  `instanceof` de clases internas.
- `provider.auth` y el resto de tipos se infirieron del código/catálogo de errores del SDK, no de
  una ejecución real. La taxonomía debe cerrarse en F1.

## Empaquetado y costos

- `node_modules` del spike: **327,21 MiB**, 34.461 archivos, 4.880 directorios (con `.pnpm`).
- La instalación con pnpm 11 requirió aprobar el build de `@parcel/watcher`; el spike lo aprobó en
  un `pnpm-workspace.yaml` local. El plugin/DSH deberá prever una política de builds.
- Import inicial ~10 s en ambos runtimes; RSS aproximado del host idle: 305–358 MB (medición gruesa,
  incluye el runtime). Medir en el perfil real antes de fijar expectativas de UX.
- Después de `close()` se observaron varios `FSWatcher` sin referencia que no impidieron salir del
  proceso; hay que verificarlos en el ciclo de vida del plugin.
- La resolución ESM por nombre de paquetes internos (`@opencode/core`, `@parcel/watcher`) desde un
  script fuera del paquete falló por el layout de pnpm; los paquetes están presentes y cargan al
  resolverse desde el contexto de `@opencode/core`. El loader de DSH debe respetar ese layout.

## Estado de las tareas F0

| Tarea | Estado | Observación |
|---|---|---|
| SDK-01 | PASS técnico | Host, sesión y cierre en Node y Electron; falta el paso "respuesta real del modelo" |
| SDK-02 | PARCIAL | API de modelo por sesión verificada; no hay dos respuestas finales por cuota/auth |
| SDK-03 | PARCIAL | Errores de cuota y modelo inválido verificados; auth sin probar; uso no nulo sin verificar |
| SDK-04 | PASS | Nombre npm/repositorio verificado antes de publicar; repositorio creado con el nombre elegido |
| SDK-05 | PASS técnico con deuda | Nativos y ABI verificados; empaquetado real en un perfil DSH y aprobación de builds pendientes |

## Condiciones para pasar a F1

1. Resolver cómo el host embebido carga autenticación y catálogo de providers/modelos, y obtener al
   menos una respuesta final real con un modelo permitido.
2. Definir la estrategia de empaquetado: layout pnpm/ESM, aprobación del build de `@parcel/watcher`,
   tamaño de instalación y tiempo de import.
3. Probar el plugin/carga real dentro de un perfil de DSH (no sólo `ELECTRON_RUN_AS_NODE`) con sus
   módulos nativos en ABI 149.
4. Decidir el ciclo de vida del host (`FSWatcher` residuales) y el modelo de concurrencia.

Si la cuenta de OpenCode no ofrece un modelo operativo para la corrida real, F0 no puede cerrarse
como aceptación end-to-end aunque la viabilidad técnica esté demostrada. El bloqueo es externo
(cuota/proveedor), no del SDK en sí.

## Preguntas abiertas

- ¿Por qué `model.list()`/`provider.list()` del host devuelven vacío mientras el CLI lista 11
  modelos? ¿Es autenticación, configuración o una API que requiere otra inicialización?
- ¿El `provider.free-limit` es cuota realmente agotada o falta de credenciales cargadas? La prueba con la DB copiada no resolvió la duda.
- ¿La cuota gratuita es compartida o por modelo? Dos modelos gratuitos devolvieron el mismo free-limit; no se probó un modelo pago.
- ¿Los `FSWatcher` residuales se liberan con el GC o requieren cierre explícito?

## Referencias

- [`A-LINEA-BASE-ACP.md`](A-LINEA-BASE-ACP.md)
- [`B-EVALUACION-SDK.md`](B-EVALUACION-SDK.md)
- [`C-DISPONIBILIDAD-DE-NOMBRES.md`](C-DISPONIBILIDAD-DE-NOMBRES.md)




