---
id: "14"
titulo: "Pruebas"
estado: borrador
version: "0.1"
depende_de: ["04", "08", "09", "12", "13"]
alimenta_a: ["17", "18"]
ultima_revision: "2026-12-15"
---

# 14 — Pruebas

El contrato (`04`) es el índice de la suite: **cada cláusula tiene un test con el mismo nombre**. Si
un test no existe, la cláusula no está garantizada.

## Pruebas de contrato

| ID | Cláusula | Qué hace | Cómo se ve el verde |
|---|---|---|---|
| TC-1 | C1 Separación de contexto | ejecuta una tarea que usa herramientas en OpenCode | DSH recibe sólo texto final y metadatos; no aparecen eventos de herramientas |
| TC-2 | C2 Sesión independiente | lanza dos tareas sin contexto y verifica que no hay follow-up | cada hijo sólo ve su prompt/cwd; continuar falla con error claro |
| TC-3 | C3 Modelo explícito | pide dos modelos distintos y uno no permitido | modelo efectivo registrado; el no permitido falla sin sustitución |
| TC-4 | C4 Rotación acotada | simula cuota, luego herramienta ejecutada, luego cadena agotada | máxima cantidad de intentos; no hay reintento tras herramienta; error agregado |
| TC-5 | C5 Permisos y alcance | `cwd` inválido; permiso denegado; búsqueda de credenciales en logs | rechazos antes de ejecutar; no hay secretos |
| TC-6 | C6 Ciclo de vida | descarga en medio de una tarea; N+1 en cola; timeout | no quedan hosts/sesiones; la cola respeta el tope; timeout limpia |
| TC-7 | C7 Compatibilidad | arranca con versiones simuladas incompatibles | error con versión y capacidad; no se registra herramienta a medias |

## Pruebas de requisito

| ID | Requisito | Fixture | Verifica |
|---|---|---|---|
| T-01 | RF-01 | metadatos de la fecha de publicación | nombre libre/registry y repo disponibles |
| T-02 | RF-02 | host SDK real y un `PATH` sin `opencode` | la ejecución no usa el CLI externo |
| T-03 | RF-03 | perfil con ACP y SDK | `opencode_sdk` existe, `opencode` sigue funcionando |
| T-04 | RF-04 | tarea con archivos y `cwd` | sólo vuelve el resultado; `cwd` efectivo correcto |
| T-05 | RF-05 | dos modelos permitidos + alias + default | pedido, efectivo y fallback correctos; no permitido falla |
| T-06 | RF-06 | secuencia de errores de cuota/tasa | clasificación, cooldown, tope de intentos y pago |
| T-07 | RF-07 | N+1 ejecuciones y cancelación | tope, cola y cancelación sin huérfanos |
| T-08 | RF-08 | perfiles de permiso y cwd | denegación antes de actuar; alcance correcto |
| T-09 | RF-09 | host sano, sin auth y con versión mala | diagnóstico útil para cada estado |
| T-10 | RF-10 | configuración válida/inválida y recarga | errores accionables; recarga sin duplicar filas |
| T-11 | RF-11 | descarga del plugin con host activo | cierre y liberación de recursos |
| T-12 | RF-12 | perfil con ambos plugins y guía | migración/retorno sin perder sesiones |
| T-13 | RF-13 | ejecución con token simulado y prompt secreto | registro/logs redactados; no guarda prompts por defecto |
| T-14 | RF-14 | suite completa + corrida real | verde offline y aceptación real reproducible |
| T-15 | RF-15 | tarball, `files`, metadata y changelog | instalación, ficha y release correctos |

## Pruebas de seguridad

| ID | Qué verifica |
|---|---|
| TS-1 | Un token de OpenCode no aparece en logs, registro ni resultado |
| TS-2 | Un `cwd` fuera del alcance declarado se rechaza |
| TS-3 | Un permiso denegado impide la acción |
| TS-4 | El host SDK no abre un listener de red en la prueba |
| TS-5 | Descargar el plugin con una ejecución en curso no deja host/sesión |
| TS-6 | Un contenido no confiable del hijo no se interpreta como instrucción en DSH |

## Fixtures

| Fixture | Contenido | Uso |
|---|---|---|
| `fake-sdk-host` | host simulado con sesiones y eventos controlados | suite offline, TC-1, TC-2, TC-6 |
| `fake-model-catalog` | modelos permitidos, pagos, alias y errores | T-05, TC-3 |
| `fake-quota-errors` | secuencias cuota/tasa/auth/modelo | T-06, TC-4 |
| `fake-tool-events` | evento de herramienta y ausencia de evento | TC-4, TS-1 |
| `slow-run` | tarea que nunca responde hasta cancelar | TC-6, T-07 |
| `permission-fixture` | perfiles de permiso y acciones denegadas | TC-5, T-08 |
| `real-auth` | cuenta real de OpenCode (no se versiona) | corrida manual de aceptación |

Los fixtures viven en el repo con su hash listado. Un fixture que cambia sin cambiar su hash
esperado es un bug de la suite. Los datos reales de autenticación nunca se versionan.

## Suite offline y suite real

- **Offline (por defecto):** usa el host simulado; no necesita red, ni OpenAI, ni OpenCode instalado.
  Corre en cada PR.
- **Integración (opt-in):** usa `@opencode/sdk` real y una cuenta de OpenCode; se identifica con una
  variable de entorno y no se corre en PRs externos.
- **E2E DSH (manual antes de publicar):** instala el bundle en un perfil de prueba, delega, verifica
  modelo, rotación simulada y limpieza. Se registra el resultado en el changelog/release.

Comandos propuestos (se fijan al crear el paquete):

```text
pnpm test                 unitarios y contrato offline
pnpm test:contract        TC-1 … TC-7
pnpm test:requirements    T-01 … T-15
pnpm test:security        TS-1 … TS-6
pnpm test:integration     host real (opt-in)
pnpm run verify:pack      tarball, files, metadata
```

## Escenario de aceptación de F1

```text
dado un perfil de DSH con el bundle dsh-opencode-sdk instalado
y un modelo permitido configurado
y una cuenta de OpenCode con autenticación
cuando DSH delega una tarea con un prompt autocontenido y un cwd
entonces  el hijo se ejecuta con el modelo pedido
         y DSH recibe el texto final y el modelo efectivo
         y el tránsito de herramientas no aparece en el contexto de DSH
         y no se ejecuta el CLI opencode
         y al descargar el plugin no queda host/sesión vivo
```

## Escenario de aceptación de F2

```text
dado un perfil con dos modelos permitidos y la rotación activada
cuando el primer modelo devuelve cuota agotada antes de cualquier herramienta
entonces  se abre una sesión nueva con el segundo modelo
         y se registra el primer intento fallido
         y no se intenta un tercero fuera de la cadena
y cuando la falla ocurre después de una herramienta
entonces  no se reintenta y se devuelve el error con ese hecho
```

## Definición de terminado de una prueba

- Falla antes del cambio y pasa después.
- Es determinista: dos corridas seguidas dan el mismo resultado.
- No imprime contenido de sesión, credenciales ni el prompt real.
- Tiene un nombre que cita el contrato o el requisito (`TC-3`, `T-06`).
- Si necesita red, está separada de la suite offline.

## Preguntas abiertas

- ¿Se puede simular el host SDK sin cargar sus módulos nativos? Dueño: arquitectura. Propuesta: sí,
  con una interfaz de host inyectada; se valida en F1.
- ¿La suite real corre en CI con una cuenta de servicio? Dueño: operaciones. Propuesta: no en 1.0;
  corrida manual documentada.
- ¿Cuánto tarda el conjunto offline? Dueño: arquitectura. Propuesta: menos de 60 segundos.

## Qué sigue

[`15-OPERACIONES.md`](15-OPERACIONES.md): qué hacer cuando algo falla en la máquina de un usuario.
