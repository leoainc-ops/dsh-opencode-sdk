---
id: "19"
titulo: "Gobierno del proyecto"
estado: borrador
version: "0.1"
depende_de: ["00", "04", "16", "17"]
alimenta_a: []
ultima_revision: "2026-12-15"
---

# 19 — Gobierno del proyecto

Cómo se mantiene este portafolio y cómo se toman las decisiones. Sin esto, el portafolio se
desactualiza en un mes y deja de ser confiable.

## Autoridad

| Decisión | Quién | Cómo se registra |
|---|---|---|
| Visión, público, precio/publicación | producto (`leoainc-ops`) | documento afectado + `18` |
| Contrato (C1–C7) | producto + arquitectura | `04` + versión mayor + este documento |
| Arquitectura e interfaces | arquitectura | `06` / `17` |
| Nombres de paquete/repositorio | producto | `16` + [Anexo C](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md) |
| Licencia | producto | `17` + `LICENSE` en el repo |
| Alcance de una fase | producto + arquitectura | `12` |
| Nuevas decisiones técnicas | quien implementa | nueva ADR en `17` |
| Publicación npm | producto | release + changelog |
| Aceptación de un PR | mantenedor | revisión registrada |

Mientras el proyecto sea de un solo propietario, producto, arquitectura y mantenedor pueden ser la
misma persona; las decisiones igual se registran.

## Ciclo de vida de un documento

```text
borrador ──► revisado ──► aprobado ──► obsoleto
```

- **borrador**: se puede reescribir entero.
- **revisado**: ya no cambia la estructura; faltan confirmaciones.
- **aprobado**: sólo cambia por revisión registrada acá.
- **obsoleto**: se conserva; se reemplaza por otro documento y se enlaza.

Todo cambio de un documento aprobado exige:

1. una fila en la tabla de revisiones de este documento;
2. actualizar `version` y `ultima_revision` en el encabezado;
3. revisar los enlaces que lo citan (`alimenta_a`).

## Reglas de cambio

| Cambio | Requisito |
|---|---|
| Corregir una errata | no requiere registro |
| Agregar un requisito `RF-xx` | actualizar `00` (matriz), `12`, `13`, `14` |
| Agregar una prueba | actualizar `14` y la fila de trazabilidad en `00` |
| Cambiar un invariante | versión mayor + `contract/2` + revisión acá |
| Cambiar un `TC-n` | justificar en el PR; no se cambia un test para hacerlo pasar |
| Cambiar nombre de paquete/repo | actualizar `16`, README, Anexo C y verificar disponibilidad |
| Publicar una versión | tag, changelog, suite verde, aprobación de producto |

## Revisiones

| Fecha | Documento(s) | Cambio | Autor |
|---|---|---|---|
| 2026-12-15 | 00–19 + anexos A–C | Versión inicial del portafolio de planificación | proyecto |

## Decisiones pendientes del propietario

- Licencia y titularidad (`17`, ADR-007).
- Confirmación de que la publicación en npm será pública y con nombre sin alcance.
- Aprobación de la página de ajustes en F3.
- Aceptación o rechazo de los ADR marcados como propuestos después de F0/F1.

## Publicación

Antes de publicar una versión en npm:

1. verificar que el nombre `dsh-opencode-sdk` siga libre;
2. confirmar que la licencia está agregada y es compatible con las dependencias;
3. correr la suite offline y la aceptación real;
4. revisar que el tarball no incluya archivos de desarrollo, credenciales ni rutas locales;
5. crear el tag y el changelog;
6. publicar y verificar la instalación desde el registro.

Si el nombre está tomado, se aplica la alternativa del [Anexo C](anexos/C-DISPONIBILIDAD-DE-NOMBRES.md)
y se actualiza la documentación antes de publicar. No se publica con un nombre que ya no está
disponible.

## Preguntas abiertas

- ¿Quién será el mantenedor después de la primera publicación? Dueño: propietario.
- ¿Se aceptan contribuciones externas y con qué licencia/CLA? Dueño: propietario. Propuesta:
  definir después de elegir licencia.
- ¿La 1.0 se publica primero como `1.0.0-rc.1` o directo `1.0.0`? Dueño: producto. Propuesta: un
  release candidate con la aceptación real y luego estable.

## Qué sigue

Volver al [`00-INDICE.md`](00-INDICE.md) para el mapa completo. El trabajo siguiente está en
[`12-PLAN-DE-ENTREGA.md`](12-PLAN-DE-ENTREGA.md) y [`13-BACKLOG.md`](13-BACKLOG.md).
