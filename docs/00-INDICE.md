---
id: "00"
titulo: "Índice y guía de uso"
estado: borrador
version: "0.1"
depende_de: []
alimenta_a: ["01", "19"]
ultima_revision: "2026-12-15"
---

# 00 — Índice y guía de uso

Este portafolio es el **sistema de documentación** del proyecto `dsh-opencode-sdk`. Está escrito
para que cualquier desarrollador, sin hablar con nadie, pueda entender qué se construye, por qué, en
qué orden, y cómo saber si está bien hecho.

El portafolio sigue el modelo documental del proyecto `keeper-nativo`: un documento por pregunta,
progresivo, intervinculado, ejecutable y con un contrato que manda sobre el resto.

> **Estado del proyecto.** F1 alfa implementada y en verificación. F0 se ejecutó el 2026-12-15 y su resultado está en el [Anexo D](anexos/D-INFORME-F0.md). El código del plugin vive en `plugin/` (`0.1.0-alpha.1`), con herramientas y pruebas unitarias; la verificación E2E con un modelo gratuito real queda pendiente de la cuota de OpenCode y de reiniciar DSH. La línea base es un plugin ACP local funcional (ver [Anexo A](anexos/A-LINEA-BASE-ACP.md)).

## Reglas del portafolio

1. **Un documento = una pregunta.** Si un documento responde dos, se parte.
2. **Progresivo.** Los documentos están numerados y un documento nunca *requiere* otro de número
   mayor. Los enlaces hacia adelante se declaran en `alimenta_a`, nunca en `depende_de`.
3. **Intervinculado.** Todo enlace es relativo y apunta a un archivo existente del mismo árbol.
4. **Ejecutable.** Cada documento termina en algo accionable: criterio de aceptación, tarea o
   decisión pendiente con dueño.
5. **El contrato manda.** Si un documento contradice [`04-CONTRATO.md`](04-CONTRATO.md), el documento
   está mal.

Todo archivo abre con el bloque YAML de arriba y cierra con dos secciones:

```text
## Preguntas abiertas   (con dueño; vacío si no hay)
## Qué sigue            (a qué documento va el lector)
```

Estados posibles: `borrador` · `revisado` · `aprobado` · `obsoleto`. Los anexos históricos usan
`historico`.

## Nombre y estado de publicación

| Elemento | Decisión |
|---|---|
| Nombre del software | `dsh-opencode-sdk` |
| Nombre del paquete npm previsto | `dsh-opencode-sdk` (sin alcance) |
| Repositorio | `leoainc-ops/dsh-opencode-sdk` |
| Directorio local de trabajo | `dsh-opencode` |
| Versión de plan | `0.1` |
| Código | no implementado todavía |
| Licencia | pendiente de decisión (`17`) |

El nombre `dsh-opencode` ya está tomado en npm (versión 0.1.6 al 2026-12-15). El nombre
`dsh-opencode-sdk` estaba libre en npm y en la cuenta de GitHub al mismo momento; el detalle y los
candidatos descartados están en el [Anexo C](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md).

## Caminos de lectura por rol

| Rol | Camino |
|---|---|
| **Desarrollador nuevo** | 00 → 01 → 04 → 05 → 06 → 07 → 08 → 09 → 12 → 13 → 14 |
| **Producto / negocio** | 00 → 01 → 02 → 04 → 12 → 18 |
| **Quien opera el plugin** | 00 → 09 → 11 → 15 → 16 |
| **Seguridad / auditoría** | 00 → 04 → 06 → 10 → 14 → 16 |
| **Quien evalúa si conviene** | 00 → 03 → 12 → 18 + [Anexo B](anexos/B-EVALUACION-SDK.md) |
| **Quien retoma el proyecto en 6 meses** | 00 → 03 → 04 → 06 → 12 → 17 → 18 |

## Mapa de documentos

| # | Documento | Pregunta que responde | Estado |
|---|---|---|---|
| 00 | [Índice y guía](00-INDICE.md) | ¿por dónde empiezo? | borrador |
| 01 | [Visión y alcance](01-VISION-Y-ALCANCE.md) | ¿qué es y qué no es? | borrador |
| 02 | [Público y posicionamiento](02-PUBLICO-Y-POSICIONAMIENTO.md) | ¿a quién le hablamos y por qué elegirnos? | borrador |
| 03 | [Estado actual y línea base](03-ESTADO-ACTUAL-Y-LINEA-BASE.md) | ¿qué hay hoy y dónde falla? | borrador |
| 04 | [Contrato del producto](04-CONTRATO.md) | ¿qué no se negocia? | borrador |
| 05 | [Glosario y convenciones](05-GLOSARIO-Y-CONVENCIONES.md) | ¿qué significa cada palabra? | borrador |
| 06 | [Arquitectura](06-ARQUITECTURA.md) | ¿qué piezas hay y cómo se hablan? | borrador |
| 07 | [Modelo de configuración y datos](07-MODELO-DE-CONFIGURACION-Y-DATOS.md) | ¿qué se configura y qué se registra? | borrador |
| 08 | [Modelos, cuotas y rotación](08-MODELOS-CUOTAS-Y-ROTACION.md) | ¿cómo se elige y se rota un modelo? | borrador |
| 09 | [Integración con DSH](09-INTEGRACION-DSH.md) | ¿qué servicios del host usamos? | borrador |
| 10 | [Seguridad y privacidad](10-SEGURIDAD-Y-PRIVACIDAD.md) | ¿qué se confía y qué no? | borrador |
| 11 | [Experiencia y superficies](11-EXPERIENCIA-Y-SUPERFICIES.md) | ¿cómo se usa y qué ve el usuario? | borrador |
| 12 | [Plan de entrega](12-PLAN-DE-ENTREGA.md) | ¿en qué orden se construye? | borrador |
| 13 | [Backlog ejecutable](13-BACKLOG.md) | ¿qué tarea hace quién y cuándo está terminada? | borrador |
| 14 | [Pruebas](14-PRUEBAS.md) | ¿cómo se demuestra cada cláusula? | borrador |
| 15 | [Operaciones y soporte](15-OPERACIONES.md) | ¿qué hacer cuando algo falla? | borrador |
| 16 | [Compatibilidad y migración](16-COMPATIBILIDAD.md) | ¿qué versiones se soportan y cómo se migra? | borrador |
| 17 | [Registro de decisiones (ADR)](17-ADR.md) | ¿por qué se eligió esto? | borrador |
| 18 | [Riesgos y supuestos](18-RIESGOS-Y-SUPUESTOS.md) | ¿qué puede salir mal? | borrador |
| 19 | [Gobierno del proyecto](19-GOBIERNO.md) | ¿cómo cambia esto y quién aprueba? | borrador |
| A | [Anexo A — Línea base ACP](anexos/A-LINEA-BASE-ACP.md) | ¿qué plugin ya funciona y cuáles son sus límites? | historico |
| B | [Anexo B — Evaluación del SDK](anexos/B-EVALUACION-SDK.md) | ¿qué sabemos de `@opencode/sdk` y qué falta probar? | historico |
| C | [Anexo C — Disponibilidad de nombres](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md) | ¿por qué este nombre? | historico |
| D | [Anexo D — Informe F0](anexos/D-INFORME-F0.md) | ¿qué demostró la viabilidad del SDK y qué falta? | historico |

## Requisitos funcionales

Identificadores estables. Se usan en el contrato (`04`), el plan (`12`), el backlog (`13`) y las
pruebas (`14`).

| ID | Requisito | Fase |
|---|---|---|
| RF-01 | Publicar el proyecto como `dsh-opencode-sdk` y verificar nombre/paquete antes de cada publicación | F0, F3 |
| RF-02 | Delegar sin depender del ejecutable `opencode`: host SDK embebido en DSH | F0, F1 |
| RF-03 | Registrar proveedor `opencode-sdk` y herramienta `opencode_sdk` sin colisionar con el plugin ACP | F1 |
| RF-04 | Delegar una tarea autocontenida con `cwd`, y devolver solo el resultado final | F1 |
| RF-05 | Elegir modelo por tarea y registrar el modelo efectivo | F1, F2 |
| RF-06 | Rotar por cuota o límite dentro de una lista autorizada, con reintentos acotados y seguros | F2 |
| RF-07 | Ejecutar varias delegaciones en paralelo con un tope de concurrencia y cancelación limpia | F2 |
| RF-08 | Aplicar permisos y alcance de directorio explícitos; no prometer un sandbox que no existe | F1 |
| RF-09 | Diagnosticar estado del SDK, autenticación, host, modelos disponibles y errores de carga | F0, F1 |
| RF-10 | Configurar el plugin y ofrecer una página de ajustes cuando el alcance lo justifique | F2, F3 |
| RF-11 | Cerrar host y sesiones al descargar el plugin, cancelar y terminar sin procesos o recursos huérfanos | F1 |
| RF-12 | Coexistir con el plugin ACP y documentar cómo migrar de uno a otro | F1, F3 |
| RF-13 | Registrar resúmenes de ejecución y uso con redacción de secretos y sin prompts por defecto | F2, F3 |
| RF-14 | Mantener una suite de pruebas offline y una corrida de aceptación real reproducible | F0, F1, F3 |
| RF-15 | Entregar documentación, empaquetado, changelog y publicación reproducible | F3 |

## Matriz de trazabilidad

Cada cláusula del contrato debe aparecer en los cuatro lugares. Si falta uno, no existe.

| Contrato | Se define en | Se implementa en | Se prueba en | Se entrega en |
|---|---|---|---|---|
| C1 Separación de contexto | 04 | 06, 09, 11 | TC-1 | F1 |
| C2 Sesión independiente | 04 | 06, 08 | TC-2 | F1 |
| C3 Modelo explícito y auditable | 04 | 06, 07, 08 | TC-3 | F1 |
| C4 Rotación acotada | 04 | 06, 08 | TC-4 | F2 |
| C5 Permisos y alcance | 04 | 06, 09, 10 | TC-5 | F1 |
| C6 Ciclo de vida limpio | 04 | 06, 09, 15 | TC-6 | F1 |
| C7 Compatibilidad explícita | 04 | 06, 09, 16 | TC-7 | F0 |

| Requisito | Documentos | Prueba | Tareas de backlog |
|---|---|---|---|
| RF-01 | 00, 16 | T-01 | SDK-04, SDK-33 |
| RF-02 | 03, 06, 09 | T-02 | SDK-01, SDK-12 |
| RF-03 | 06, 09, 11 | T-03 | SDK-13 |
| RF-04 | 06, 09, 11 | T-04 | SDK-12, SDK-15 |
| RF-05 | 06, 08 | T-05 | SDK-02, SDK-14, SDK-20 |
| RF-06 | 06, 08 | T-06 | SDK-03, SDK-21, SDK-22 |
| RF-07 | 06, 08 | T-07 | SDK-23 |
| RF-08 | 06, 09, 10 | T-08 | SDK-15 |
| RF-09 | 06, 09, 11 | T-09 | SDK-16 |
| RF-10 | 07, 11 | T-10 | SDK-26, SDK-30 |
| RF-11 | 06, 09, 15 | T-11 | SDK-11 |
| RF-12 | 09, 16 | T-12 | SDK-13, SDK-32 |
| RF-13 | 07, 10, 15 | T-13 | SDK-25, SDK-31 |
| RF-14 | 14 | T-14 | SDK-17, SDK-34 |
| RF-15 | 00, 16 | T-15 | SDK-10, SDK-32, SDK-33, SDK-35 |

## Cómo se mantiene

- Los documentos `aprobado` sólo cambian con una revisión registrada en [`19-GOBIERNO.md`](19-GOBIERNO.md).
- El contrato (`04`) es la única pieza que exige un **cambio de versión mayor** del producto para
  modificarse.
- Los anexos son **históricos**: no se corrigen, se agregan. Si un anexo contradice un documento
  vivo, gana el vivo.
- Los nombres de paquete y repositorio se vuelven a verificar antes de cada publicación (`16`).

## Preguntas abiertas

- ¿La licencia será MIT, PolyForm Noncommercial u otra? Dueño: producto. Propuesta: decidir antes de
  publicar el primer paquete (`17`, `19`).
- ¿El nombre `dsh-opencode-sdk` se mantiene aunque el proyecto evolucione más allá del SDK? Dueño:
  producto. Propuesta: sí, el SDK es el diferenciador; revisar sólo si cambia el alcance (`17`).

## Qué sigue

Leer [`01-VISION-Y-ALCANCE.md`](01-VISION-Y-ALCANCE.md). Quien vaya directo al plan, seguir
[`12-PLAN-DE-ENTREGA.md`](12-PLAN-DE-ENTREGA.md) y luego [`13-BACKLOG.md`](13-BACKLOG.md).



