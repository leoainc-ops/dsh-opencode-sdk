---
id: "10"
titulo: "Seguridad y privacidad"
estado: borrador
version: "0.1"
depende_de: ["04", "06", "07", "09"]
alimenta_a: ["11", "12", "15", "18"]
ultima_revision: "2026-12-15"
---

# 10 — Seguridad y privacidad

## El límite de confianza

El plugin no es un sandbox. Ejecuta OpenCode dentro del proceso de DSH (o, si F0 lo exige, de un
proceso Node hijo) con los privilegios del usuario del proceso. OpenCode puede leer y escribir
archivos y ejecutar comandos según sus herramientas y su política de permisos. DSH y el usuario
deben tratar cada delegación como "OpenCode puede hacer lo que el usuario puede hacer en ese
directorio", no como una jaula.

El aislamiento real es una capacidad futura: contenedor, máquina virtual o sandbox del sistema
operativo. No se promete en 1.0.

## Activos a proteger

| Activo | Riesgo | Control |
|---|---|---|
| Credenciales de OpenCode y de modelos | fuga a logs, config o repo | el plugin no las copia; se leen del almacén de OpenCode; redacción |
| Archivos del usuario | modificación fuera del alcance acordado | `cwd` y permisos explícitos; validación previa |
| Conversación DSH | contaminación o fuga | C1: sólo resultado final; no transcript por defecto |
| Prompt de la tarea | secretos enviados al modelo | no guardar prompts por defecto; advertencia en docs |
| Historial de ejecuciones | contenido sensible persistido | metadatos, retención, redacción, sin texto final |
| Dependencias del plugin | cadena de suministro | versión exacta, lockfile, revisión de scripts de instalación |
| Reputación del perfil DSH | un plugin roto afecta otras sesiones | inicio/cierre controlado, errores claros, no registrar a medias |

## Permisos

- El perfil propuesto es `workspace-write` (D3), no `allow`.
- Los perfiles deben mapearse a los permisos reales de OpenCode; la traducción exacta se valida en
  F0/F1.
- Un permiso denegado debe impedir la acción **antes** de ejecutarla. Si OpenCode no ofrece un punto
  de control confiable, se informa y se limita el alcance por configuración, no se finge control.
- El plugin no eleva permisos ni pide aprobaciones de DSH para acciones de OpenCode; las decisiones
  de permisos de OpenCode se rigen por su configuración y el perfil elegido.
- El host de DSH puede correr con el sandbox de DSH para sus propias herramientas; eso no se
  hereda al hijo SDK.

## Red y datos que salen de la máquina

- La conversación de la tarea y el contenido que OpenCode lea pueden enviarse al proveedor del
  modelo configurado. No hay promesa de que los modelos gratuitos no usen datos para entrenamiento;
  el usuario debe revisar los términos de OpenCode y del proveedor.
- El plugin no abre un puerto HTTP para el host SDK (la documentación describe un router en
  memoria). F0 debe confirmar que no hay listener de red.
- Las herramientas web de OpenCode, si están habilitadas, pueden hacer pedidos de red. Su permiso se
  controla con el perfil de OpenCode.

## Prompts, inyección y contenido no confiable

- OpenCode puede leer archivos del usuario que contengan instrucciones maliciosas; el prompt de la
  tarea debe tratar ese contenido como datos, no como instrucciones (el prompt del agente DSH ya lo
  hace; el del hijo no lo garantiza).
- DSH debe evitar delegar secretos que no hagan falta para la tarea. El plugin no puede impedir que
  el modelo lea un archivo que el usuario le indicó.
- La política de DSH prohíbe delegar trabajo ambiguo o decisiones que requieran al usuario; eso
  reduce, no elimina, el riesgo de acciones no deseadas.
- El resultado final de OpenCode es contenido no confiable para DSH; DSH debe revisarlo antes de
  presentarlo como verdad.

## Logs y diagnóstico

- Redacción obligatoria de tokens, claves, cabeceras y credenciales en logs.
- No se registra el prompt ni el texto final por defecto.
- El registro de ejecuciones guarda metadatos y conteos; no guarda tool calls ni sus argumentos.
- Un diagnóstico accesible al usuario debe decir qué falló, qué no se tocó y qué hacer, sin volcar
  el transcript del hijo.

## Cadena de suministro

- Fijar `@opencode/sdk` y sus dependencias en una versión exacta aprobada; actualizar con revisión
  y pruebas.
- Revisar scripts de instalación y módulos nativos antes de publicar.
- El paquete npm debe incluir `package.json`, lockfile cuando se use para desarrollo, y una lista de
  archivos publicados (`files`) que no incluya artefactos locales.
- El plugin no usa claves de API de DSH para OpenCode; no debe pedir permisos de credenciales que no
  necesita.

## Pruebas de seguridad

| Prueba | Qué verifica |
|---|---|
| `TS-1` | no aparece un token de OpenCode en logs, registro ni resultado |
| `TS-2` | un `cwd` fuera del alcance es rechazado |
| `TS-3` | un permiso denegado impide la acción |
| `TS-4` | no se crea un listener de red del host SDK |
| `TS-5` | descargar el plugin con una ejecución en curso no deja host/sesión |
| `TS-6` | un resultado con contenido no confiable no se interpreta como instrucción de DSH |

Los detalles de ejecución están en [`14-PRUEBAS.md`](14-PRUEBAS.md). Si F0 no puede probar la
propiedad correspondiente, se documenta como limitación y se ajusta el contrato, no se finge.

## Preguntas abiertas

- ¿El SDK permite un perfil de permisos por sesión o sólo global? Dueño: arquitectura. Se valida en
  F0.
- ¿Qué datos de uso/telemetría envía OpenCode por su cuenta? Dueño: arquitectura. Revisar la
  configuración de privacidad de OpenCode y documentarla.
- ¿Se necesita firmar el paquete o publicar atestaciones? Dueño: producto. Propuesta: sí para
  releases, después de F3.
- ¿Cuál es la licencia del SDK y de sus dependencias nativas? Dueño: legal. El SDK declara MIT; las
  dependencias se revisan antes de publicar.

## Qué sigue

[`11-EXPERIENCIA-Y-SUPERFICIES.md`](11-EXPERIENCIA-Y-SUPERFICIES.md) para definir cómo se presenta
todo esto al usuario sin prometer de más.

