---
id: "13"
titulo: "Backlog ejecutable"
estado: borrador
version: "0.1"
depende_de: ["06", "07", "08", "09", "12"]
alimenta_a: ["14", "18"]
ultima_revision: "2026-12-15"
---

# 13 — Backlog ejecutable

Los IDs (`SDK-xx`) son **estables**: no son orden de ejecución. El orden real está en la columna
`orden` de cada fase.

Cada tarea tiene un **criterio de terminado** verificable. "Funciona" no es un criterio.

## F0 — Prueba de viabilidad

| ID | Tarea | Orden | Terminado cuando | RF | Prueba |
|---|---|---|---|---|---|
| SDK-01 | Spike: cargar `@opencode/sdk` en el runtime de DSH y crear/cerrar host | 1 | una sesión real responde y se cierra; el informe dice si corrió en Electron/Node sin CLI | RF-02 | T-02 |
| SDK-02 | Spike: autenticación OpenCode y modelo por sesión | 2 | dos modelos distintos usados en dos sesiones; API documentada | RF-05 | T-05 |
| SDK-03 | Spike: errores, cuota y uso | 3 | al menos cuota, auth y un error de modelo quedan clasificados con evidencia | RF-06 | T-06 |
| SDK-04 | Verificar nombre, paquete y repositorio | 4 | npm y GitHub verificados en la fecha; [Anexo C](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md) actualizado | RF-01 | T-01 |
| SDK-05 | Spike: empaquetado y módulos nativos | 5 | tamaño, tiempo de carga, fallas y costo de instalación medidos; recomendación escrita | RF-02, RF-14 | T-14 |

## F1 — Puente mínimo

| ID | Tarea | Orden | Terminado cuando | RF | Prueba |
|---|---|---|---|---|---|
| SDK-10 | Esqueleto de bundle: manifiesto, exports, locales, ícono y `files` | 1 | el bundle vacío se instala y muestra metadatos correctos | RF-15 | T-15 |
| SDK-11 | Host plugin: configuración, host y descarga | 2 | crear/cerrar host; descargar el plugin no deja host/sesión vivos | RF-11 | T-11 |
| SDK-12 | Corredor: sesión, prompt, final, uso y aborto | 3 | una tarea real devuelve el texto final; no usa el CLI de OpenCode | RF-02, RF-04 | T-02, T-04 |
| SDK-13 | Proveedor y herramienta; coexistencia con ACP | 4 | `opencode_sdk` visible; el tool ACP `opencode` sigue funcionando | RF-03, RF-12 | T-03, T-12 |
| SDK-14 | Modelo explícito y registro del efectivo | 5 | dos tareas usan dos modelos distintos; el registro lo demuestra | RF-05 | T-05 |
| SDK-15 | `cwd` y permisos básicos | 6 | un `cwd` válido se respeta; uno fuera de alcance se rechaza; un permiso denegado no ejecuta | RF-04, RF-08 | T-04, T-08 |
| SDK-16 | Diagnóstico de salud | 7 | informa versión del SDK, auth, estado del host y modelos permitidos | RF-09 | T-09 |
| SDK-17 | Suite offline y smoke de empaquetado | 8 | CI corre con SDK simulado; el tarball instala y activa | RF-14 | T-14 |

## F2 — Rotación y concurrencia

| ID | Tarea | Orden | Terminado cuando | RF | Prueba |
|---|---|---|---|---|---|
| SDK-20 | Catálogo, allowlist y alias | 1 | alias inválido o modelo no permitido falla antes de crear sesión | RF-05 | T-05 |
| SDK-21 | Clasificador de errores y cooldown compartido | 2 | cada categoría tiene caso; dos ejecuciones comparten cooldown | RF-06 | T-06 |
| SDK-22 | Rotación y guardia de efectos laterales | 3 | máximo de intentos respetado; no reintenta tras herramienta; `allowPaid` respetado | RF-06 | T-06 |
| SDK-23 | Cola, tope de concurrencia y cancelación | 4 | N+1 espera; cancelar no deja ejecución viva | RF-07 | T-07 |
| SDK-24 | Protección contra tormentas de reintentos | 5 | ejecuciones concurrentes no multiplican intentos ni ignoran cooldown | RF-06, RF-07 | T-06, T-07 |
| SDK-25 | Resumen de ejecución, uso y redacción | 6 | metadatos completos; sin prompt, sin token y sin contenido de herramientas por defecto | RF-13 | T-13 |
| SDK-26 | Esquema de configuración y validación | 7 | configuración inválida falla con mensaje accionable; recarga documentada | RF-10 | T-10 |

## F3 — Producto y publicación

| ID | Tarea | Orden | Terminado cuando | RF | Prueba |
|---|---|---|---|---|---|
| SDK-30 | Página de ajustes, si se aprueba | 1 | permite ver/editar modelos, rotación, permisos y probar un modelo; usa tokens de tema | RF-10 | T-10 |
| SDK-31 | Revisión de seguridad y redacción | 2 | `TS-1`…`TS-6` en verde; limitaciones documentadas | RF-13 | T-13 |
| SDK-32 | Guía de coexistencia y migración desde ACP | 3 | un usuario pasa de ACP a SDK y puede volver atrás sin perder sesiones | RF-12, RF-15 | T-12 |
| SDK-33 | CI, empaquetado y release | 4 | tarball reproducible, `files` correcto, changelog y chequeos de versión | RF-01, RF-15 | T-01, T-15 |
| SDK-34 | Aceptación E2E en DSH real | 5 | sin CLI, modelo por tarea, rotación simulada, concurrencia y limpieza verificados | RF-14 | T-14 |
| SDK-35 | Publicación npm y verificación de instalación | 6 | paquete instalado desde npm y plugin activo; nombre/versión correctos | RF-15 | T-15 |

## F4 — Después de 1.0 (no se planifica)

| ID | Tarea | Condición |
|---|---|---|
| SDK-40 | Sesiones continuables / follow-up | decisión de producto y prueba de viabilidad |
| SDK-41 | Rotación por contexto/costo | métricas y consentimiento explícito |
| SDK-42 | Aislamiento por contenedor/sandbox del SO | requisito de seguridad escrito |

## Reglas del backlog

1. Una tarea sin criterio de terminado no entra.
2. Una tarea de F2 no empieza sin SDK-22 y SDK-17 cerrados.
3. Toda tarea que toque el contrato exige versión mayor (`16`) y revisión en `19`.
4. Toda tarea que toque permisos, credenciales o logs debe actualizar `10` y `14`.
5. El nombre de paquete se verifica de nuevo antes de SDK-35; si está tomado, se actualiza `16`,
   `17` y [Anexo C](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md).
6. El backlog no incluye estimaciones por tarea hasta cerrar F0; el primer dato real se registra
   aquí.

## Preguntas abiertas

- ¿La página de ajustes es obligatoria para 1.0? Dueño: producto. Propuesta: no; F1 puede vivir con
  configuración por patch.
- ¿Se permite rotar hacia un modelo pago si `allowPaid` está activo? Dueño: producto. Propuesta: sí,
  con confirmación escrita en la configuración y registro.
- ¿La aceptación E2E usa una cuenta real de OpenCode en CI? Dueño: operaciones. Propuesta: no en CI;
  una corrida manual documentada antes de publicar.

## Qué sigue

[`14-PRUEBAS.md`](14-PRUEBAS.md): cómo se demuestra que cada tarea hizo lo que dice.
