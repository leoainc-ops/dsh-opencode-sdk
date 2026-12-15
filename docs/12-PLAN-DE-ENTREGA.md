---
id: "12"
titulo: "Plan de entrega"
estado: borrador
version: "0.1"
depende_de: ["04", "06", "08", "09", "10", "11"]
alimenta_a: ["13", "14", "18"]
ultima_revision: "2026-12-15"
---

# 12 — Plan de entrega

Cuatro fases. El orden no es por tamaño sino por **riesgo**: primero se prueba que el SDK vive dentro
de DSH, después se conecta lo mínimo, después se agrega la administración de la fuerza de trabajo, y
por último se convierte en producto publicable.

Cada fase se entrega completa: código, pruebas, documentos actualizados y una demo reproducible.

La estimación de esfuerzo es de ingeniería, no un compromiso de calendario. En tokens, el orden de
magnitud es 0,3–1 M para F0+F1 y 1–2,5 M para el total, según cuánto se delegue a OpenCode y cuántos
ciclos de depuración hagan falta.

---

## F0 — Prueba de viabilidad del SDK

**Objetivo.** Demostrar que `@opencode/sdk` puede cargarse, autenticarse, crear una sesión, responder
un prompt, cambiar de modelo y cerrar dentro del runtime de DSH, sin ejecutar el CLI de OpenCode.

**Alcance.**
- Spike de carga del SDK en Electron/Node de DSH, con sus módulos nativos.
- Sesión real y cierre limpio; confirmación de que no se abre un listener de red.
- Autenticación de OpenCode desde el host embebido.
- Selección/cambio de modelo por sesión y lectura de uso.
- Clasificación de al menos un error real de cuota/límite y de autenticación.
- Empaquetado mínimo en un perfil de prueba: tamaño, tiempo de carga, fallas.
- Verificación de nombre de paquete/repositorio (`16`, [Anexo C](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md)).

**Criterio de aceptación.**
- Una sesión DSH real delega una tarea a través del SDK y recibe la respuesta final.
- No hay `opencode`/`opencode-cli.exe` en la cadena de ejecución de esa prueba.
- Dos sesiones distintas pueden usar dos modelos distintos, con evidencia.
- El host se cierra y no quedan procesos/handles observables.
- El informe de F0 actualiza el [Anexo B](anexos/B-EVALUACION-SDK.md) con lo confirmado y lo refutado.

**Riesgo.** Que los módulos nativos no carguen en Electron o que el SDK no respete la selección de
modelo. Mitigación: probar el camino de proceso Node hijo y registrar la decisión en `17`; si
ninguno es aceptable, **no-go** y se revisa el proyecto antes de F1.

**Corte.** `F0` no es un release. Su entregable es un informe y un veredicto go/no-go.

---

## F1 — Puente mínimo

**Objetivo.** Tener una delegación utilizable, con modelo explícito, sin rotación ni concurrencia
avanzada. Es la versión que reemplaza al ACP en el caso simple.

**Alcance.**
- Bundle DSH instalable, con manifiesto, locales, ícono y fila de configuración.
- Host plugin con ciclo de vida y cierre ordenado.
- Corredor: crear sesión, enviar prompt, recibir texto final y uso, cancelar.
- Proveedor `opencode-sdk` y herramienta `opencode_sdk`.
- Modelo explícito y default configurable; registro de modelo efectivo.
- `cwd` y perfil de permisos básicos.
- Diagnóstico de salud.
- Coexistencia con el plugin ACP.
- Suite offline con SDK simulado; corrida real mínima.

**Criterio de aceptación.**
- `T-02`, `T-03`, `T-04`, `T-05`, `T-08`, `T-09`, `T-11`, `T-12` en verde.
- Un usuario instala el bundle, configura un modelo y delega una tarea autocontenida.
- El contexto de DSH recibe sólo el resultado final y metadatos.
- Descargar el plugin con una tarea en curso no deja host ni sesión vivos.

**Riesgo.** Que el puente para pasar el modelo por `ctx.subagents` sea incómodo o inválido.
Mitigación: spike SDK-02 en F0 y decisión temprana en F1; si hay que usar una herramienta que
devuelve resultado directo, se ajusta `09` y `11` sin romper el contrato.

**Corte.** `v0.1.0-alpha` (no publicado en npm; instalable desde tarball del repo).

---

## F2 — Rotación y concurrencia

**Objetivo.** Que DSH pueda repartir carga entre modelos y tareas sin perder trazabilidad ni
duplicar efectos.

**Alcance.**
- Catálogo/allowlist/alias y validación de configuración.
- Clasificador de errores y cooldown compartido.
- Rotación acotada con guardia de efectos laterales y tope de intentos.
- Cola y tope de concurrencia; cancelación.
- Registro de intentos y resumen de uso.
- Redacción de logs y ausencia de prompts por defecto.
- Esquema de configuración y recarga/validación.

**Criterio de aceptación.**
- `TC-1` a `TC-6` y `T-06`, `T-07`, `T-10`, `T-13` en verde.
- Con cuota agotada en el primer modelo, se usa el segundo una sola vez y queda registrado.
- Con una herramienta ejecutada, no se reintenta.
- N tareas concurrentes respetan el tope; cancelar no deja ejecuciones vivas.
- Un modelo pagado no se intenta si `allowPaid` es falso.

**Riesgo.** Que la API del SDK no permita conocer de forma confiable si hubo una herramienta o que
el error de cuota no sea distinguible. Mitigación: el default es no rotar; si no hay evidencia
suficiente, la función queda detrás de una bandera y se documenta.

**Corte.** `v0.2.0-beta` (beta pública, con nota de limitaciones).

---

## F3 — Producto y publicación

**Objetivo.** Convertir el beta en una versión 1.0 instalable, documentada y publicable.

**Alcance.**
- Página de ajustes si el beta demuestra que hace falta (D5).
- Revisión de seguridad y pruebas TS-1…TS-6.
- Documentación de instalación, migración, operación y compatibilidad.
- CI, empaquetado reproducible, `files` del paquete, changelog, revisión de scripts de instalación.
- Corrida E2E de aceptación en Windows con DSH real.
- Publicación npm cuando el propietario lo apruebe; instalación verificada desde npm.
- Ficha del plugin con locales y metadatos verificados.

**Criterio de aceptación.**
- `TC-7` y `T-01`, `T-14`, `T-15` en verde.
- Un usuario nuevo instala desde npm, configura el mínimo y delega.
- El paquete publicado no contiene archivos del entorno de desarrollo.
- La documentación declara los límites de permisos, datos y modelo con honestidad.
- No hay una discrepancia entre el contrato y lo que el plugin hace.

**Riesgo.** Que la publicación revele un problema de nombre, licencia o seguridad. Mitigación:
revisión de `16`, `18` y `19` antes de publicar; el repo y el nombre se vuelven a verificar.

**Corte.** `v1.0.0` (release estable) y tag `v1.0.0`.

---

## F4 — Después de 1.0 (no planificado)

- Sesiones continuables con follow-up.
- Rotación por ventana de contexto o por costo, no sólo por cuota.
- Aislamiento fuerte por contenedor o sandbox del SO.
- Historial visual de ejecuciones en el panel de DSH.
- Política de reintentos seguros por herramienta de lectura.

Nada de esto se construye sin una decisión de producto registrada en `17`.

## Dependencias entre fases

```text
F0 ──► F1 ──► F2 ──► F3
 │      │
 │      └────► (F4 condicionada)
 └──── no-go: se cancela o se replantea
```

F2 no empieza antes de que F1 valide el puente y el modelo explícito. F3 no empieza antes de que F2
tenga la rotación y la concurrencia cubiertas por pruebas.

## Estimación y coste

| Fase | Esfuerzo estimado | Comentario |
|---|---|---|
| F0 | 1–2 días | incluye spike, medición y veredicto |
| F1 | 2–4 días | el puente y la herramienta |
| F2 | 2–4 días | rotación, cola y guardia de efectos |
| F3 | 2–4 días | seguridad, documentación y publicación |
| **Total** | **8–14 días** | con margen; la compatibilidad nativa es la mayor incertidumbre |

El coste en modelos se paga con la cuota/modelos de OpenCode. El SDK es MIT y no agrega una tarifa
propia. El coste de tokens de DSH para implementar se puede reducir delegando investigación y
pruebas a OpenCode; la integración final y las decisiones se quedan en DSH.

## Demo posible en cada corte

| Corte | Demo |
|---|---|
| F0 | Informe: SDK crea una sesión y responde dentro de DSH, sin CLI |
| F1 | Delegar una tarea con modelo elegido y ver el resultado final |
| F2 | Agotar un modelo simulado y ver la rotación registrada; lanzar N tareas |
| F3 | Instalar desde npm, configurar desde la página de ajustes y delegar |

## Preguntas abiertas

- ¿Se corta una beta pública al cerrar F2 o se espera a F3? Dueño: producto. Propuesta: beta al
  cerrar F2, porque ya hay valor demostrable y usuarios que pueden probarla.
- ¿Se publica la 1.0 en npm en cuanto pase F3 o se espera una semana de uso interno? Dueño:
  producto. Propuesta: una semana de uso interno con el tarball y después npm.
- ¿La página de ajustes es obligatoria para 1.0? Dueño: producto. Propuesta: sólo si F2 demuestra que
  editar `cordis.patch.yml` es una barrera real.

## Qué sigue

[`13-BACKLOG.md`](13-BACKLOG.md) para las tareas concretas; [`14-PRUEBAS.md`](14-PRUEBAS.md) para cómo
se verifica cada fase.
