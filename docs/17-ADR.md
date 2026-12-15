---
id: "17"
titulo: "Registro de decisiones (ADR)"
estado: borrador
version: "0.1"
depende_de: ["04", "06", "16"]
alimenta_a: ["18", "19"]
ultima_revision: "2026-12-15"
---

# 17 — Registro de decisiones (ADR)

Cada decisión con su contexto, su alternativa descartada y sus consecuencias. Una decisión sin
alternativa escrita no está decidida: está improvisada.

---

## ADR-001 — Nombre `dsh-opencode-sdk`

**Contexto.** El directorio de trabajo se llama `dsh-opencode`. En npm, `dsh-opencode` (0.1.6),
`dsh-opencode-provider` (0.1.0) y `dsh-opencode-bridge` (1.4.0) ya están tomados al 2026-12-15.
`dsh-opencode-sdk` y `opencode-sdk-dsh` están libres. En GitHub, la cuenta `leoainc-ops` no tenía esos nombres al 2026-12-15.

**Decisión.** Usar `dsh-opencode-sdk` como nombre de software, paquete npm y repositorio. Mantener
`dsh-opencode` como nombre de la carpeta local.

**Alternativa descartada.** `dsh-opencode` (confusión con un paquete existente) o un alcance
`@leoainc/...` (propiedad del alcance sin verificar). `opencode-sdk-dsh` queda como alternativa.

**Consecuencias.** El nombre debe reverificarse antes de publicar. Si se ocupa, el fallback es un
alcance de la organización; el cambio obliga a actualizar `16`, el README y el [Anexo C](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md).

**Estado.** aceptada dentro de la autorización de nombre.

---

## ADR-002 — SDK embebido en lugar del transporte ACP

**Contexto.** El plugin ACP local funciona, pero requiere el CLI externo, no permite elegir modelo
por tarea de forma confiable y no ofrece rotación por cuota.

**Decisión.** Construir el plugin nuevo sobre `@opencode/sdk` en proceso; no seguir invirtiendo en
ACP como vía principal. ACP queda como línea base y opción de rollback.

**Alternativa descartada.** Parchear ACP para aceptar modelo y rotar: depende del ejecutable y de
una API que hoy ignora la selección.

**Consecuencias.** El proyecto depende de la compatibilidad del SDK con el runtime de DSH. Si F0 es
no-go, no se avanza a F1 sin una decisión nueva.

**Estado.** aceptada como premisa del proyecto; validación técnica en F0.

---

## ADR-003 — Nombres nuevos para convivir con ACP

**Contexto.** El plugin ACP ya registra el proveedor `opencode` y la herramienta `opencode`.

**Decisión.** El nuevo proveedor se llama `opencode-sdk` y la herramienta `opencode_sdk`. Los nombres
de fila del patch y la sección de política también son nuevos.

**Alternativa descartada.** Reutilizar `opencode`: obligaría a desinstalar ACP y haría imposible
volver atrás sin cambios.

**Consecuencias.** DSH puede tener ambos plugins; la documentación debe advertir que usar dos
políticas a la vez no es recomendable.

**Estado.** aceptada.

---

## ADR-004 — Un host SDK por activación

**Contexto.** El SDK puede crear un host en proceso. Crear uno por ejecución agrega overhead y
duplica catálogo/estado; compartir uno reduce costo pero puede acumular memoria o estado.

**Decisión (propuesta).** Un host por activación del plugin, con sesiones nuevas por ejecución. La
decisión se confirma en F0.

**Alternativa descartada.** Un host por ejecución: más aislado, más lento. Un proceso hijo del SDK:
más aislamiento, pero agrega IPC y otro ejecutable.

**Consecuencias.** Si el host compartido no cumple aislamiento o cierre, se cambia a host por
ejecución o a proceso hijo, y se revisan `06`, `09` y `16`.

**Estado.** propuesta; se cierra en F0.

---

## ADR-005 — Rotación opt-in y acotada

**Contexto.** El usuario quiere poder rotar por cuota, pero un fallback automático puede gastar
dinero o duplicar efectos.

**Decisión.** La rotación está desactivada por defecto; requiere una cadena de modelos permitidos y
un máximo de intentos. No se reintenta tras una herramienta ejecutada. No se usa un modelo pago sin
`allowPaid`.

**Alternativa descartada.** Rotar automáticamente por todos los modelos disponibles: imposible de
auditar y potencialmente costoso.

**Consecuencias.** Un modelo agotado puede fallar si el usuario no activó la cadena. Es el
comportamiento esperado y debe explicarse en la UI.

**Estado.** aceptada.

---

## ADR-006 — Herramienta propia para modelo y rotación

**Contexto.** La herramienta genérica de subagentes de DSH no conoce los modelos de OpenCode y su
validación puede confundir el ID de modelo OpenCode con un proveedor LLM de DSH.

**Decisión (propuesta).** Registrar un `SubagentProvider` para el ciclo de vida y una herramienta
propia `opencode_sdk` que expone `model`, `profile` y `fallback`. El puente exacto se valida en F1.

**Alternativa descartada.** Usar sólo `@deepseek-ai/dsh-tool-subagent` con un modelo fijo: no cumple
modelo por tarea ni rotación.

**Consecuencias.** Hay que mantener el esquema de la herramienta y su descripción; el proveedor
sigue siendo la pieza de integración con DSH.

**Estado.** propuesta; se confirma en F1.

---

## ADR-007 — Licencia pendiente de decisión

**Contexto.** El proyecto se publicará en GitHub y, posiblemente, en npm. La línea base local se
distribuyó localmente con licencia MIT; el proyecto `keeper-nativo` usa una licencia no comercial
propia. No hay una decisión escrita para este proyecto.

**Decisión.** No incluir un archivo de licencia hasta que el propietario decida. El README declara
que el contenido no está licenciado para redistribución hasta entonces.

**Alternativa descartada.** Copiar la licencia de `keeper-nativo` o asumir MIT sin decisión del
propietario.

**Consecuencias.** El repositorio no es reutilizable externamente hasta que se resuelva. Antes de
publicar en npm hay que elegir y agregar `LICENSE` (y avisos de terceros si corresponden).

**Estado.** abierta.

---

## ADR-008 — Una sola vez en 1.0

**Contexto.** ACP es one-shot; la continuidad requiere sesiones persistentes, reanudación y un
modelo de interacción distinto.

**Decisión.** 1.0 mantiene la delegación one-shot. No hay follow-up ni sesión continuable.

**Alternativa descartada.** Incluir follow-up en 1.0: aumenta el alcance y la superficie de seguridad
sin ser necesario para el objetivo de repartir carga.

**Consecuencias.** Un error de tarea requiere una delegación nueva. La continuidad queda en F4.

**Estado.** aceptada.

---

## ADR-009 — Fallback a proceso Node hijo, no al CLI de OpenCode

**Contexto.** Si los módulos nativos del SDK no cargan en el Electron/Node de DSH, el host embebido
podría no ser viable. Un proceso hijo que ejecute el SDK sigue sin usar el CLI de OpenCode.

**Decisión (propuesta).** Evaluar un proceso Node hijo como fallback técnico; no volver al CLI
`opencode` como vía principal. La decisión se toma con el informe de F0.

**Alternativa descartada.** Volver a ACP con CLI: contradice el objetivo de eliminar la dependencia
del ejecutable.

**Consecuencias.** El fallback agrega un ejecutable Node, IPC y más superficie de ciclo de vida.
Debe quedar explícito en el contrato y en la UI.

**Estado.** propuesta; se decide en F0.

---

## ADR-010 — Sin eventos nuevos en el log de DSH

**Contexto.** El log de sesión de DSH sólo admite tipos conocidos; un plugin no puede agregar tipos
nuevos sin romper la reapertura de la sesión.

**Decisión.** No se agregan eventos al log de DSH. El registro de ejecuciones es un artefacto
propio, acotado y opcional. El resultado de la delegación viaja por los mecanismos existentes del
subagente/herramienta.

**Alternativa descartada.** Inventar un tipo de evento de sesión para el historial del plugin.

**Consecuencias.** El historial de ejecuciones no es parte del historial de DSH; hay que documentar
dónde vive y cómo se borra.

**Estado.** aceptada.

---

## Preguntas abiertas

- ¿Qué licencia se elige y quién figura como titular? Dueño: propietario del proyecto (`19`).
- ¿Se confirma ADR-004, ADR-006 y ADR-009 después de F0/F1? Dueño: arquitectura.
- ¿Se agrega un ADR para la página de ajustes si se decide implementarla? Dueño: producto.

## Qué sigue

[`18-RIESGOS-Y-SUPUESTOS.md`](18-RIESGOS-Y-SUPUESTOS.md) para lo que puede salir mal;
[`19-GOBIERNO.md`](19-GOBIERNO.md) para quién decide.


