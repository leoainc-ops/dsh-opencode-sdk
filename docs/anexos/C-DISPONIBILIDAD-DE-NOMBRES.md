---
id: "C"
titulo: "Anexo C — Disponibilidad de nombres"
estado: historico
version: "0.1"
depende_de: []
alimenta_a: []
ultima_revision: "2026-12-15"
---

# Anexo C — Disponibilidad de nombres

> **Verificación congelada al 2026-12-15.** Los nombres en npm pueden cambiar en cualquier momento.
> Antes de publicar, repetir la comprobación y registrar el resultado en `16` y `19`.

## Candidatos y resultado

| Candidato | npm | GitHub en `leoainc-ops` | Decisión |
|---|---|---|---|
| `dsh-opencode` | tomado, versión 0.1.6 | libre | descartado para npm |
| `dsh-opencode-provider` | tomado, versión 0.1.0 | libre | descartado para npm |
| `dsh-opencode-bridge` | tomado, versión 1.4.0 | libre | descartado para npm |
| `dsh-opencode-sdk` | libre | libre | **elegido** |
| `dsh-opencode-subagent` | libre | libre | alternativa |
| `opencode-sdk-dsh` | libre | libre | alternativa |
| `@leoainc/dsh-opencode` | no existe | n/a | alcance sin propiedad verificada |
| `@leoainc-ops/dsh-opencode` | no existe | n/a | alcance sin propiedad verificada |

Los nombres con alcance se consultaron sólo en el registro npm; que un paquete no exista no prueba
que la organización sea dueña del alcance. No se usaron como primera opción.

## Método de comprobación

- **npm:** consulta a `https://registry.npmjs.org/<nombre>` el 2026-12-15. Un 404 significa que el
  nombre no está publicado en ese momento; no reserva el nombre.
- **GitHub:** consulta a la API de GitHub por `repos/leoainc-ops/<nombre>`; un 404 en la cuenta
  indica que el repo no existe allí. Los nombres de repo no son globalmente únicos.
- **Alcances npm:** mismo método con el nombre codificado; no se verificó membresía en la
  organización.

## Nombre elegido

`dsh-opencode-sdk`:

- describe el proyecto (DSH + OpenCode + SDK);
- no choca con el paquete npm `dsh-opencode` ni con `dsh-opencode-acp`;
- deja lugar a que `dsh-opencode` siga siendo el nombre de la carpeta local;
- el repositorio se creó con el mismo nombre.

## Alternativa si se ocupa antes de publicar

1. Preferida: un alcance de la organización, por ejemplo `@leoainc-ops/dsh-opencode-sdk`, sólo si
   el alcance pertenece al publicador.
2. Secundaria: `dsh-opencode-subagent` o `opencode-sdk-dsh`, ambos libres en la verificación.
3. En cualquier caso: actualizar README, `16`, `17`, `19` y este anexo con una nueva verificación.
   No publicar con un nombre que ya no está disponible.

## Preguntas abiertas

- ¿La organización tiene un alcance npm propio? Dueño: producto. Propuesta: confirmarlo antes de
  usarlo; no asumirlo.
- ¿Se quiere reservar el nombre en npm con una versión 0.0.0? Dueño: producto. Propuesta: no
  reservar un nombre vacío; publicar sólo cuando haya un paquete real.
