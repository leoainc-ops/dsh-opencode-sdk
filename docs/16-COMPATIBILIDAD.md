---
id: "16"
titulo: "Compatibilidad y migración"
estado: borrador
version: "0.1"
depende_de: ["04", "07", "09"]
alimenta_a: ["15", "17", "19"]
ultima_revision: "2026-12-15"
---

# 16 — Compatibilidad y migración

## Tres números, tres reglas

| Número | Estado | Cuándo cambia |
|---|---|---|
| **Software** (`dsh-opencode-sdk`) | `0.1.x` en plan; primera publicación prevista `0.1.0-alpha` | semver sobre API y compatibilidad |
| **Contrato** | `contract/1` propuesto | un cambio incompatible exige `contract/2` y versión mayor |
| **Configuración / registro** | versión propia por definir | un cambio incompatible exige migración o versión mayor |

Regla de oro: **el software puede cambiar sin que las sesiones de OpenCode cambien**. El plugin no
migra ni reescribe el almacén nativo de OpenCode.

## Matriz de compatibilidad objetivo

| Componente | Objetivo | Estado |
|---|---|---|
| DSH | `0.2.2-rc.5` (línea base observada) | a validar en F0/F1 |
| DSH futuro | rango declarado explícitamente en `engines`/peers | a fijar al publicar |
| `@opencode/sdk` | `2.5.x`, versión exacta fijada en F0 | pendiente |
| Node/Electron de DSH | runtime de DSH | F0 debe identificarlo |
| OpenCode auth | cuenta existente del usuario | requerido |
| Sistema operativo | Windows primero | Linux/macOS sin probar en 1.0 |
| DSH Desktop | primer objetivo | sí |
| DSH Web standalone | no confirmado; depende del host | no prometido |

No se promete un rango de versiones que no esté cubierto por una prueba. El plugin debe fallar
cerrado y decir qué versión detectó y qué versión requiere (C7).

## Semver

| Cambio | Versión |
|---|---|
| agregar herramienta/campo opcional/comportamiento compatible | menor |
| corregir sin cambiar comportamiento observable | parche |
| cambiar un default que altera qué se gasta o se permite | mayor |
| cambiar el contrato (`C1`–`C7`) | mayor + `contract/2` |
| subir el piso de DSH o de `@opencode/sdk` | mayor |
| romper el formato de configuración/registro | mayor + migración |

Pre-1.0 el rango `0.x` puede romper, pero cada ruptura se registra en `17` y en el changelog. A partir
de 1.0 se aplica la tabla.

## Migración desde el plugin ACP

El plugin ACP y el nuevo pueden convivir porque usan nombres distintos:

```text
ACP local                         SDK nuevo
proveedor: opencode              proveedor: opencode-sdk
herramienta: opencode             herramienta: opencode_sdk
política: delegation:opencode-... política: delegation:opencode-sdk-policy
```

Pasos previstos:

1. Instalar `dsh-opencode-sdk` sin desinstalar el ACP.
2. Verificar que `opencode_sdk` aparece y que `opencode` sigue funcionando.
3. Configurar modelos permitidos, default y permisos del SDK.
4. Probar una delegación corta.
5. Deshabilitar el ACP y retirar su política si se quiere una sola vía.
6. Confirmar que las sesiones de OpenCode siguen disponibles y que el usuario puede volver atrás.

Desinstalar el plugin SDK no borra sesiones de OpenCode. Desinstalar el ACP no cambia las sesiones
creadas por el SDK.

## Nombres y publicación

- Antes de cada publicación se vuelve a verificar que `dsh-opencode-sdk` esté libre en npm y que el
  nombre de repositorio esté disponible en la cuenta.
- Si el nombre se ocupa, la alternativa documentada es un alcance de la organización, por ejemplo
  `@leoainc-ops/dsh-opencode-sdk`; el alcance debe existir y pertenecer al publicador.
- El nombre del paquete, el del repositorio y el de la carpeta local no tienen que coincidir, pero
  la discrepancia debe explicarse en el README.
- La verificación del 2026-12-15 está en el [Anexo C](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md).

## Dependencias y versiones fijadas

- Fijar `@opencode/sdk` a una versión exacta; no usar `^` ni `latest` en un paquete publicado.
- Las dependencias transitivas se resuelven con lockfile en desarrollo; el paquete publicado debe
  listar sus dependencias directas con versiones compatibles.
- Un cambio de versión del SDK exige correr la suite offline, el spike de F0 y, si toca modelos o
  permisos, una corrida real de aceptación.
- El plugin no debe actualizar el SDK por su cuenta en tiempo de ejecución.

## Preguntas abiertas

- ¿Qué rango de DSH se declara en el primer release? Dueño: arquitectura. Propuesta: sólo la versión
  probada en F1, ampliando con evidencia.
- ¿Se soporta DSH Web (no Desktop) en 1.0? Dueño: producto. Propuesta: no prometerlo hasta probarlo.
- ¿La licencia del SDK y sus dependencias permite redistribuir el bundle? Dueño: legal. Revisar
  antes de publicar.
- ¿Qué pasa si `@opencode/sdk` publica una versión incompatible? Dueño: arquitectura. Propuesta:
  fijar versión y no autoactualizar; una actualización es un cambio de release.

## Qué sigue

[`17-ADR.md`](17-ADR.md) para las decisiones que sostienen esta compatibilidad; [`19-GOBIERNO.md`](19-GOBIERNO.md)
para quién las aprueba.
