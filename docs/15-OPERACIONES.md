---
id: "15"
titulo: "Operaciones y soporte"
estado: borrador
version: "0.1"
depende_de: ["07", "09", "10", "11", "16"]
alimenta_a: ["18"]
ultima_revision: "2026-12-15"
---

# 15 — Operaciones y soporte

El runbook de quien atiende. Todo síntoma tiene causa probable y acción; nada se resuelve "probando".

> Este documento describe el comportamiento previsto. El plugin todavía no existe; los comandos y
> rutas se confirman al publicar F1.

## Instalación

Camino previsto:

1. Instalar el bundle `dsh-opencode-sdk` desde la página de Plugins de DSH o con la CLI de perfiles.
2. Reiniciar DSH si la instalación lo pide.
3. Verificar que la fila del plugin esté habilitada y que la herramienta `opencode_sdk` aparezca.
4. Configurar al menos un modelo permitido y un default.
5. Iniciar sesión en OpenCode si la autenticación no existe.
6. Probar una delegación corta antes de delegar trabajo largo.

```text
# forma prevista cuando el paquete exista
dsh plugin --profile <perfil> add dsh-opencode-sdk
```

## Configuración mínima

- Un `default` que esté en `allowed`.
- Un perfil de permisos (no `allow` por defecto).
- Una concurrencia (1 por defecto).
- Un timeout razonable para el tipo de tarea.
- Rotación desactivada hasta que el usuario decida activarla con una cadena explícita.

## Diagnóstico rápido

- **Salud del plugin:** versión del SDK, versión de DSH, estado del host, autenticación de OpenCode,
  modelos permitidos y si hay un listener de red.
- **Delegación de prueba:** una tarea corta con un modelo permitido y `cwd` controlado.
- **Registro:** último `runId`, modelo solicitado/efectivo, intentos y categoría de error.
- **Registro de DSH:** errores de carga del plugin y de activación del bundle.

No se pide al usuario que copie prompts, tokens ni el contenido de sus archivos para abrir un
diagnóstico.

## Síntomas y acciones

| Síntoma | Causa probable | Acción |
|---|---|---|
| `SDK_UNAVAILABLE` | versión de DSH/Node incompatible o módulo nativo no carga | revisar informe de F0; usar versión soportada; si aplica, modo proceso Node hijo documentado |
| `OPENCODE_AUTH_MISSING` | OpenCode no tiene sesión iniciada | ejecutar `opencode auth login` en la máquina; recargar el plugin |
| `MODEL_NOT_ALLOWED` | el modelo no está en `allowed` | agregar el ID permitido o usar otro; no editar el resultado a mano |
| `MODEL_CHAIN_EXHAUSTED` | todos los modelos autorizados fallaron | esperar la ventana de cuota o agregar modelos permitidos; revisar intentos |
| El plugin no aparece en DSH | bundle no instalado/habilitado o error de activación | revisar Plugins, versión de DSH y logs de activación |
| `opencode_sdk` no aparece | el plugin no terminó de activar o el perfil tiene otro plugin con nombres en conflicto | verificar fila activa y nombres de proveedor/herramienta |
| El tool ACP `opencode` desapareció | se confundieron nombres o se deshabilitó el bundle ACP | revisar las filas; el plugin nuevo no debe quitar el tool ACP |
| Dos proveedores con el mismo nombre | configuración vieja o fila duplicada | dejar una sola fila de proveedor; el nuevo es `opencode-sdk` |
| La tarea queda en cola | concurrencia ocupada | esperar, cancelar o subir el tope con criterio |
| El host no se cierra | error en descarga, cancelación o sesión colgada | reiniciar DSH; conservar log redactado y abrir un bug |
| Consumo de memoria crece | demasiadas sesiones/concurrencia o cache de modelos | bajar concurrencia, reiniciar; reportar con métricas |
| La página de ajustes está vacía | error de cliente o versión de DSH incompatible | revisar consola del cliente; reiniciar; si persiste, usar configuración por patch |
| Un modelo pago se usó sin permiso | `allowPaid` activo o cadena mal configurada | revisar configuración y registro; desactivar rotación hasta aclarar |

## Rollback al plugin ACP

El plugin nuevo usa nombres distintos; volver atrás no requiere desinstalar OpenCode:

1. Deshabilitar el bundle `dsh-opencode-sdk` (o sus filas de proveedor/herramienta).
2. Habilitar el bundle ACP y su herramienta `opencode`.
3. Quitar o desactivar la política `delegation:opencode-sdk-policy` para no dejar dos políticas
   compitiendo.
4. Reiniciar DSH si corresponde.
5. Verificar que se puede delegar con `opencode` y que las sesiones de OpenCode siguen allí.

El ACP tiene sus propios límites (modelo, CLI); volver a él no recupera la rotación ni el modelo por
tarea.

## Datos y limpieza

- Las sesiones de OpenCode viven en el almacén de OpenCode; desinstalar el plugin no las borra.
- El registro de ejecuciones del plugin, si existe, es metadato acotado; no contiene prompts por
  defecto.
- Para borrar el registro local, usar la ubicación documentada por el plugin y hacerlo con DSH
  cerrado. No borrar el almacén de sesiones de OpenCode sin querer perder el historial del agente.
- Los cooldowns en memoria se pierden al reiniciar; no son una garantía de cuota.

## Seguridad operativa

- Tratar el host SDK como parte del proceso de DSH: si se compromete, tiene los privilegios del
  usuario.
- No compartir logs sin revisar la redacción.
- No configurar modelos o endpoints de proveedores de terceros sin entender a dónde va el contenido.
- No usar `allow` de permisos en tareas no confiables.

## Preguntas abiertas

- ¿Dónde se guarda exactamente el registro de ejecuciones y cuál es su retención? Dueño:
  arquitectura. Se fija en F2.
- ¿Se puede limpiar el registro desde una herramienta de DSH o sólo desde el sistema de archivos?
  Dueño: UX. Propuesta: comando/setting en F3.
- ¿Cómo se diagnostica un conflicto de nombres con el plugin ACP sin reiniciar? Dueño: operaciones.
  Se documenta al publicar F1.

## Qué sigue

[`16-COMPATIBILIDAD.md`](16-COMPATIBILIDAD.md) para versiones, migración y política de cambios.
