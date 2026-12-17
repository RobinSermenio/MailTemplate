# TEGRA Mail Templates - Complemento de Outlook

Complemento de panel de tareas (Office.js) que permite a un empleado generar una
solicitud RFQ, RFB o RFR desde Outlook a partir de una plantilla corporativa.

## Contenido

| Archivo | Que es |
|---|---|
| `manifest.xml` | Manifiesto del complemento. Define el boton "Plantillas de solicitud" en la cinta de redaccion. |
| `taskpane.html` | Interfaz del panel: selector, formulario y vista previa. |
| `taskpane.css` | Estilos. |
| `plantillas.js` | Definicion de plantillas y campos. Equivale a `Plantillas_Corporativas.xlsx`. |
| `taskpane.js` | Logica: validacion, sustitucion de campos, insercion en el correo. |
| `commands.html` | Archivo requerido por el manifiesto. No hace nada. |

## Requisito previo: HTTPS

Outlook exige que el complemento se sirva por **HTTPS**. Un archivo abierto con
`file://` no funciona. Por tanto hay que servirlo desde una URL HTTPS.

Opciones:

1. **GitHub Pages** (gratis, sin instalar nada). Suba la carpeta y use la URL resultante.
2. **Azure Static Web Apps** o cualquier hosting corporativo con HTTPS.
3. **Servidor local con HTTPS** para pruebas (requiere certificado).

Una vez tenga la URL HTTPS, hay que reemplazar en `manifest.xml` las tres
apariciones de `https://localhost:3000/` por su URL real, y los iconos
`https://tegraglobal.com/assets/icon-*.png` por iconos accesibles o por
imagenes locales incluidas en el mismo hosting.

## Como probarlo (sideload)

Sin permisos de administrador se puede cargar el complemento solo para su buzon:

1. Entre a Outlook en la web (outlook.office.com) con su cuenta corporativa.
2. Configuracion (engranaje) > Aplicaciones > Aplicaciones personalizadas.
3. "Agregar desde archivo" o "Cargar complemento personalizado".
4. Seleccione `manifest.xml`.
5. Abra un correo nuevo. El boton aparece en la cinta, grupo **TEGRA**.

En Outlook de escritorio: Archivo > Administrar complementos > Mis complementos >
Agregar complemento personalizado > Desde archivo.

## Como funciona

1. El panel lista las plantillas con Estado = Activa.
2. Al elegir una, se construye el formulario leyendo los campos de esa plantilla.
   Los marcados "No aplica" no aparecen; los obligatorios llevan asterisco y se
   validan antes de continuar.
3. La vista previa muestra el asunto, los destinatarios y el cuerpo ya resueltos.
4. "Insertar en Outlook" escribe el asunto y el cuerpo en el correo que esta
   redactando. Los destinatarios no se rellenan automaticamente: el empleado los
   anade (vease Pendientes).
5. Al enviar, el flujo `RegistroEmail` detecta el correo, identifica el tipo,
   genera el ID unico y registra en `tbl_Tracking` y `tbl_Eventos`.

## Mantenimiento de plantillas

Edite `plantillas.js`. Cada plantilla tiene:

- `id`: RFQ, RFB o RFR. **No cambiar**: el flujo lo usa para identificar el tipo.
- `descripcion`, `asunto`, `to`, `cc`, `estado`.
- `campos`: obligatoriedad por campo (`Obligatorio` / `Opcional` / `No aplica`).
- `cuerpo`: texto del correo con los campos entre llaves.

Los nombres entre llaves deben coincidir con los `nombre` de `CAMPOS`.

Para anadir un campo nuevo: agreguelo a `CAMPOS` y luego uselo en el `cuerpo`
y en el objeto `campos` de cada plantilla donde aplique.

## Pendientes antes de produccion

1. **Destinatarios.** El campo `to` existe y se muestra en la vista previa, pero
   no se inserta en el correo. Office.js no permite fijar destinatarios con
   fiabilidad en todos los clientes, asi que el empleado los anade a mano.
   Si se quiere automatizar, hay que hacerlo desde el flujo o valorar Graph API.
2. **URL HTTPS e iconos.** Sustituir los marcadores del manifiesto.
3. **Publicacion corporativa.** Requiere autorizacion de TI (catalogo de la
   organizacion). El prototipo funciona por sideload sin permisos.
4. **Origen de datos.** Hoy las plantillas estan en `plantillas.js`. Cuando TI
   apruebe, se sustituye por una llamada a la lista de SharePoint; solo cambia
   la funcion `obtenerPlantillas()`.
5. **Prueba de RFQ y RFR.** La Fase 1 solo se probo con RFB.

## Limitaciones conocidas

- No se pueden adjuntar imagenes automaticamente. El cuerpo pide insertarlas
  manualmente.
- La vista previa es texto; el correo final se genera con HTML simple
  (parrafos y vinetas).
- Si un campo obligatorio se deja vacio, la sustitucion deja el marcador
  `{Campo}` visible en el cuerpo. La validacion evita que ocurra con los
  obligatorios, pero los opcionales vacios si dejan su marcador.
