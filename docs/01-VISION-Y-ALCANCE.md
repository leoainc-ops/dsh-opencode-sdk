---
id: "01"
titulo: "Visión y alcance"
estado: borrador
version: "0.1"
depende_de: ["00"]
alimenta_a: ["02", "04", "06", "12"]
ultima_revision: "2026-12-15"
---

# 01 — Visión y alcance

## La visión

Que DSH pueda delegar trabajo intensivo en tokens a OpenCode **sin depender de un ejecutable
externo** y **eligiendo el modelo por tarea**, para que DSH se quede con la coordinación y OpenCode
con la fuerza bruta.

## Qué es `dsh-opencode-sdk`

Un bundle de DSH que:

1. incrusta OpenCode mediante `@opencode/sdk` dentro del proceso de DSH;
2. registra un backend de subagentes y una herramienta de delegación;
3. permite pedir un modelo concreto por tarea o usar una cadena configurada;
4. aplica una política de rotación acotada cuando un modelo no está disponible o agota su cuota;
5. devuelve a DSH sólo el resultado final, el modelo efectivo, el uso y los diagnósticos;
6. mantiene el trabajo pesado fuera del contexto de DSH y deja la decisión y la revisión en DSH.

La línea base es el plugin ACP local que ya funciona con el CLI de OpenCode Desktop. Este proyecto
no arregla ACP: cambia la vía de integración para eliminar la dependencia del ejecutable y habilitar
selección de modelo y rotación.

## La promesa

> Delegás una tarea autocontenida. DSH no carga el tráfico de herramientas de OpenCode. El plugin
> usa el modelo que pediste o la cadena configurada, deja registro del modelo efectivo y, si un
> modelo se agota, sólo reintenta dentro de lo que autorizaste. No hay un `opencode.exe` externo
> obligatorio.

## Qué NO es

- **No es un fork de OpenCode.** Se usa el SDK oficial y se acepta su contrato.
- **No reemplaza el bucle de agente de DSH.** DSH sigue siendo el agente que planifica, decide y
  responde al usuario.
- **No es un gestor de credenciales.** OpenCode conserva su autenticación y sus cuotas; el plugin no
  copia claves a su configuración.
- **No es un sandbox nuevo.** El host embebido corre con los privilegios del proceso de DSH; el
  alcance se controla con directorio y permisos, no se promete aislamiento que no existe.
- **No es un scheduler de clúster.** La concurrencia y la rotación son locales a la sesión y al
  perfil de DSH.
- **No promete continuidad conversacional en 1.0.** Cada tarea es de una sola vez. La continuidad se
  evaluará como una fase posterior.
- **No compra cuota automáticamente.** La rotación sólo usa modelos autorizados; el gasto pagado no
  se habilita por sorpresa.

## Los cuatro principios

1. **El contrato manda.** Lo que está en [`04-CONTRATO.md`](04-CONTRATO.md) no se relaja por
   comodidad.
2. **La evidencia manda.** Si el SDK no se comporta como dice su documentación en el runtime de DSH,
   se documenta el hallazgo y se decide con evidencia (F0, [Anexo B](anexos/B-EVALUACION-SDK.md)).
3. **Separación de capas.** El corredor que habla con OpenCode no conoce DSH; el adaptador de DSH no
   implementa el cliente de OpenCode.
4. **Migración, no ruptura.** El plugin nuevo usa nombres distintos y puede convivir con el ACP
   durante la transición.

## Éxito y fracaso

**Éxito mínimo (F0):** una sesión de DSH crea una sesión OpenCode con el SDK, envía un prompt, recibe
una respuesta final y la cierra, sin ejecutar el CLI de OpenCode.

**Éxito de 1.0:**

- dos tareas pueden usar dos modelos distintos y el registro lo demuestra;
- una tarea con cuota agotada rota a un modelo autorizado sin duplicar efectos laterales;
- N delegaciones concurrentes respetan el tope configurado;
- apagar el plugin no deja hosts ni sesiones abiertas;
- un usuario nuevo instala el bundle y delega una tarea con una sola configuración mínima.

**Fracaso:** el SDK no carga en el runtime de DSH y no hay un camino aceptable de proceso Node hijo;
o la rotación no puede garantizar que no duplica efectos; o el plugin exige credenciales o permisos
más amplios de lo declarado.

## Preguntas abiertas

- ¿La promesa comercial incluye instalación sin red? Dueño: producto. Propuesta: el paquete npm
  necesita red para instalar sus dependencias; el `.tgz` puede ser offline si se empaquetan las
  dependencias.
- ¿El host SDK se puede compartir entre perfiles o uno por proceso? Dueño: arquitectura. Propuesta:
  uno por proceso, a validar en F0.

## Qué sigue

[`02-PUBLICO-Y-POSICIONAMIENTO.md`](02-PUBLICO-Y-POSICIONAMIENTO.md) para definir a quién servimos;
[`04-CONTRATO.md`](04-CONTRATO.md) para fijar lo innegociable.
