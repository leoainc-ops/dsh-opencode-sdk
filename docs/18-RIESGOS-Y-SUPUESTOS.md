---
id: "18"
titulo: "Riesgos y supuestos"
estado: borrador
version: "0.1"
depende_de: ["12", "13", "14", "16", "17"]
alimenta_a: []
ultima_revision: "2026-12-15"
---

# 18 — Riesgos y supuestos

Registro vivo. Cada riesgo tiene mitigación y un disparador que obliga a revisarlo. Un riesgo sin
disparador no se monitorea.

## Riesgos técnicos

| ID | Riesgo | Prob. | Impacto | Mitigación | Disparador |
|---|---|---|---|---|---|
| R-01 | El SDK o sus módulos nativos no cargan en el Electron/Node de DSH | media | alto | spike F0; fallback a proceso Node hijo (ADR-009); no-go si nada sirve | error de carga en F0 |
| R-02 | La API del SDK no permite seleccionar/cambiar modelo por sesión de forma confiable | media | alto | spike F0; host por modelo como fallback; si no, revisar el objetivo | dos modelos no verificables en F0 |
| R-03 | El error de cuota no se distingue de otros errores | media | alto | rotación off por defecto; clasificación conservadora; no rotar `UNKNOWN` | un error real sin categoría |
| R-04 | Un reintento duplica efectos laterales | media | alto | guardia de efectos: no rotar tras herramienta; tests TC-4 | una herramienta ejecutada antes de la falla |
| R-05 | El host embebido abre un listener de red o expone una superficie inesperada | baja | alto | verificar en F0; prueba TS-4; documentar | un puerto abierto o conexión no esperada |
| R-06 | El SDK cambia una API entre versiones | alta | medio | versión exacta, tests, changelog, no autoactualizar | nueva versión de `@opencode/sdk` |
| R-07 | El plugin se acopla a una versión de DSH y se rompe al actualizar | media | medio | verificar versión al activar; rango explícito; tests | nueva versión de DSH |
| R-08 | El host compartido acumula memoria/sesiones | media | medio | cerrar sesiones; tope de concurrencia; prueba de descarga | crecimiento medido en F1 |
| R-09 | La concurrencia agota CPU, memoria o cuota | media | medio | default 1, cola, cooldown compartido | timeouts o 429 en ejecuciones concurrentes |
| R-10 | Un conflicto de nombres con ACP duplica proveedor/herramienta | media | medio | nombres nuevos, configuración de filas, docs de migración | error de registro duplicado |
| R-11 | El tamaño de dependencias/nativos complica la instalación | media | medio | medir en F0/F1; documentar requisitos; no prometer instalación liviana | tamaño o tiempo de instalación fuera de lo previsto |
| R-12 | La persistencia del registro guarda datos sensibles | baja | alto | metadatos, sin prompts por defecto, redacción, retención | inspección de logs/registro |
| R-13 | La selección de modelo no se refleja en lo que realmente usa OpenCode | media | alto | registrar modelo efectivo reportado; prueba real TC-3 | modelo efectivo distinto del pedido |
| R-14 | El plugin se convierte en un sandbox falso | media | alto | C5; docs; no usar `allow` por defecto; revisión de seguridad | un usuario cree que está aislado |

## Riesgos de producto

| ID | Riesgo | Prob. | Impacto | Mitigación | Disparador |
|---|---|---|---|---|---|
| R-15 | El proyecto se confunde con `dsh-opencode`/`dsh-opencode-acp` | alta | medio | nombre `-sdk`, README y posicionamiento claros | confusión en issues o búsquedas |
| R-16 | La cuota gratuita de OpenCode no alcanza para el caso de uso | alta | medio | rotación con allowlist; documentar costos; no prometer gratuidad | free-limit frecuente |
| R-17 | Los usuarios no ven valor frente al ACP si no necesitan modelo/rotación | media | medio | destacar ausencia de CLI y administración de modelos; guía de migración | pocas instalaciones/pruebas |
| R-18 | El costo de mantenimiento del SDK supera el beneficio | media | medio | capa `core` desacoplada, versión fijada, pruebas | dos actualizaciones del SDK que rompan |
| R-19 | La página de ajustes agrega alcance y superficie | media | medio | F3 opcional; primero configuración por patch | pedidos de UI antes de F2 |

## Riesgos legales y de licencia

| ID | Riesgo | Prob. | Impacto | Mitigación | Disparador |
|---|---|---|---|---|---|
| R-20 | La licencia del proyecto no se decide y bloquea la publicación | alta | medio | decisión antes de SDK-35; README lo declara | intento de publicar en npm |
| R-21 | La licencia del SDK o de sus dependencias no permite el uso previsto | baja | alto | revisar `LICENSE` del SDK y dependencias antes de publicar | revisión legal |
| R-22 | El uso de modelos gratuitos/pagos implica términos de datos que el usuario no conoce | media | medio | documentar que el contenido sale a OpenCode/proveedor; no prometer privacidad | publicación o reclamo de usuario |
| R-23 | El nombre del paquete se vuelve confuso con marcas existentes | media | medio | verificación antes de publicar; alcance como fallback | búsqueda de nombre antes de release |

## Riesgos operativos

| ID | Riesgo | Prob. | Impacto | Mitigación | Disparador |
|---|---|---|---|---|---|
| R-24 | El host o las sesiones no se cierran al descargar | media | alto | prueba TC-6, cierre explícito, no usar procesos zombis | reporte de recursos abiertos |
| R-25 | Los logs filtran tokens o prompts | baja | alto | redacción, pruebas TS-1, registrar metadatos | revisión de logs |
| R-26 | Una corrida de aceptación con cuenta real falla por cuota | alta | medio | separar suite offline; ventana de prueba; no usar cuentas de CI | free-limit en la corrida |
| R-27 | La documentación se desactualiza respecto del SDK | media | medio | revisión al cambiar versión; Anexo B histórico; changelog | nueva versión del SDK |

## Supuestos

- El usuario tiene una cuenta de OpenCode autenticada en la máquina donde corre DSH.
- El perfil de DSH puede instalar un bundle con dependencias npm y módulos nativos.
- El SDK permite distinguir, al menos en los casos principales, un error de cuota de uno de auth.
- La cuota es responsabilidad de OpenCode/proveedor, no del plugin.
- Windows es el primer objetivo; Linux/macOS quedan para después de 1.0.
- El propietario del proyecto puede decidir licencia, nombre y publicación.

## Preguntas abiertas

- ¿Cuál es el disparador para abandonar el proyecto si F0 no logra cargar el SDK? Dueño: producto.
  Propuesta: si no hay un fallback aceptable en 3 días de spike, no-go.
- ¿Se acepta un fallback a proceso Node hijo que no elimine el 100% de los ejecutables? Dueño:
  producto. Propuesta: sí, si elimina el CLI de OpenCode y el costo es explícito.
- ¿Se publica el registro de errores de usuarios? Dueño: producto. Propuesta: no en 1.0.

## Qué sigue

[`19-GOBIERNO.md`](19-GOBIERNO.md) para cómo se decide y se cambia todo esto.
