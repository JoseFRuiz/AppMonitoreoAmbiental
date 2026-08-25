# Monitoreo Ambiental — App de Ciencia Ciudadana

Web app (Google Apps Script) para recolectar datos ambientales desde el celular: ubicación (GPS o manual), variables de suelo (pH, humedad, temperatura, materia orgánica, agua), variables de vegetación (DAP), fotografías y comentarios. Los datos se guardan en una Google Sheet (descargable como CSV) y las fotos en una carpeta de Google Drive, ambas creadas automáticamente en la cuenta de Google de quien despliega la app. El acceso para subir datos requiere una cuenta propia (usuario/contraseña) aprobada por un administrador.

## Proyecto ya desplegado

Los enlaces del editor, la Web App y la hoja de cálculo de este despliegue están en `enlaces.local.md` (no versionado — ver `.gitignore`).

## Requisitos

- Cuenta de Google.
- Node.js instalado, para usar [`clasp`](https://github.com/google/clasp) (CLI oficial de Apps Script).

## Despliegue inicial

```bash
npm install -g @google/clasp
clasp login
```

Desde la raíz de este repositorio:

```bash
clasp create --type webapp --title "Monitoreo Ambiental"
clasp push
clasp deploy --description "v1"
```

`clasp create` genera un archivo `.clasp.json` (no se versiona) con el `scriptId` del proyecto y **sobrescribe `appsscript.json`** con un manifest por defecto — después de crear el proyecto, revisa que `appsscript.json` conserve las claves `webapp` (acceso público) y `oauthScopes` (Sheets/Drive) de este repo, o `clasp push` no dará el resultado esperado.

`clasp deploy` imprime el ID del deployment. La URL de la Web App para compartir con los colaboradores (y abrir desde un smartphone) tiene esta forma:

```
https://script.google.com/macros/s/<deploymentId>/exec
```

Cada vez que edites el código localmente, sincroniza y publica los cambios con:

```bash
clasp push
clasp redeploy <deploymentId> --description "descripción del cambio"
```

`<deploymentId>` es el ID que ya tienes en `enlaces.local.md` (la parte de la URL entre `/s/` y `/exec`). **Importante:** usa `clasp redeploy`, no `clasp deploy` — `deploy` sin argumentos crea una URL nueva cada vez, dejando inservible la que ya compartiste con los colaboradores. `clasp deploy` solo se usa una vez, al crear el primer deployment del proyecto.

Si `clasp push` responde `Skipping push.` es porque detectó cambios en `appsscript.json` y pide confirmación; usa `clasp push --force` para aplicarlos.

**Nota sobre nombres de archivo:** Apps Script exige nombres únicos por archivo sin importar la extensión (un `.gs` y un `.html` no pueden llamarse igual). Si `clasp push` falla con `A file with this name already exists`, renombra uno de los dos archivos en conflicto.

## Primer uso: crear el administrador

La primera vez que alguien registra una cuenta desde la app, esta queda en la hoja `Usuarios` con Estado = `Pendiente`. Como todavía no hay administrador que la apruebe, hay que hacerlo manualmente una única vez:

1. Registra tu propia cuenta desde la Web App (botón "Regístrate").
2. Abre el editor de Apps Script (`clasp open-script`; en versiones antiguas de clasp el comando es `clasp open`), selecciona la función `mostrarUrlHoja` en el desplegable de funciones y ejecútala (▶). Revisa el registro de ejecución (icono de registros, o `Ver > Registros de ejecución`) para obtener el enlace de la hoja de cálculo `BaseDatosMonitoreoAmbiental`.
3. Abre esa hoja, ve a la pestaña `Usuarios`, busca tu fila y cambia manualmente `Rol` a `Admin` y `Estado` a `Aprobado`.
4. Vuelve a iniciar sesión en la app — ya deberías ver el enlace "Panel de administrador" para aprobar a los siguientes colaboradores.

## Dónde quedan los datos

- **Registros**: hoja `Registros` dentro de la Google Sheet `BaseDatosMonitoreoAmbiental` (se crea automáticamente en Google Drive de la cuenta que desplegó la app). Se puede descargar como `.csv` en cualquier momento desde Archivo > Descargar > Valores separados por comas.
- **Fotografías**: carpeta de Drive `FotosMonitoreoAmbiental`, organizada en subcarpetas por fecha (`YYYY-MM-DD`). El enlace de cada foto queda guardado en la columna `FotosURLs` de la hoja `Registros`.

## Notas y limitaciones conocidas

- La autenticación es propia (no usa cuentas de Google para los colaboradores): las contraseñas se guardan como hash SHA-256 con sal en la hoja `Usuarios`. Es razonable para datos de ciencia ciudadana de bajo riesgo, pero no es un esquema de seguridad de nivel productivo/bancario.
- Las sesiones expiran a las 6 horas (límite máximo de `CacheService` en Apps Script); tras ese tiempo hay que volver a iniciar sesión.
- Apps Script tiene cuotas diarias (ejecuciones, tamaño de Drive, etc.) que son generosas para un proyecto de este tipo, pero conviene tenerlas en cuenta si el volumen de datos crece mucho.
