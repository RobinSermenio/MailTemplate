/*
 * TEGRA Mail Templates - definicion de plantillas
 * -------------------------------------------------
 * Este bloque es el equivalente en codigo de Plantillas_Corporativas.xlsx.
 * Para cambiar un texto: edite aqui y vuelva a subir el complemento.
 * Cuando TI autorice el despliegue corporativo, este objeto se sustituye
 * por una llamada a la lista de SharePoint, sin tocar el resto del codigo.
 */

var CAMPOS = [
  { nombre: "Justificante 1", tipo: "texto-largo", etiqueta: "Justificante 1",
    ayuda: "Primer argumento que respalda la solicitud" },
  { nombre: "Justificante 2", tipo: "texto-largo", etiqueta: "Justificante 2",
    ayuda: "Segundo argumento de respaldo" },
  { nombre: "Justificante 3", tipo: "texto-largo", etiqueta: "Justificante 3",
    ayuda: "Tercer argumento de respaldo" },
  { nombre: "Modelo", tipo: "texto-corto", etiqueta: "Equipo / Modelo",
    ayuda: "Equipo o modelo de referencia" },
  { nombre: "Informacion Tecnica", tipo: "texto-largo", etiqueta: "Informacion tecnica",
    ayuda: "Especificaciones tecnicas del requerimiento" },
  { nombre: "Requisitos especiales", tipo: "texto-largo", etiqueta: "Requisitos especiales",
    ayuda: "Condiciones particulares del pedido" },
  { nombre: "Aditamentos", tipo: "texto-largo", etiqueta: "Aditamentos",
    ayuda: "Accesorios o complementos" },
  { nombre: "Fecha requerida", tipo: "fecha", etiqueta: "Fecha requerida",
    ayuda: "Fecha en que se necesita el bien o servicio" },
  { nombre: "Capturas", tipo: "texto-largo", etiqueta: "Capturas / Documentacion",
    ayuda: "Pegue aqui las capturas (Ctrl+V) o describa la documentacion de referencia" }
];

var PLANTILLAS = [
  {
    id: "RFQ",
    descripcion: "Solicitud de cotizacion",
    asunto: "RFQ - ",
    to: "robin.sermeno@tegraglobal.com; elizabeth.blanco@tegraglobal.com",
    cc: "",
    estado: "Activa",
    /* obligatoriedad por tipo de solicitud */
    campos: {
      "Justificante 1": "Obligatorio",
      "Justificante 2": "Obligatorio",
      "Justificante 3": "Obligatorio",
      "Modelo": "Obligatorio",
      "Informacion Tecnica": "Obligatorio",
      "Requisitos especiales": "Opcional",
      "Aditamentos": "Opcional",
      "Fecha requerida": "Obligatorio",
      "Capturas": "Opcional"
    },
    cuerpo:
      "Buen dia,\n\n" +
      "Solicito su apoyo para gestionar una cotizacion de acuerdo con la siguiente informacion:\n\n" +
      "Justificacion\n" +
      "- Justificante 1: {Justificante 1}\n" +
      "- Justificante 2: {Justificante 2}\n" +
      "- Justificante 3: {Justificante 3}\n\n" +
      "Especificaciones\n" +
      "- Equipo / Modelo: {Modelo}\n" +
      "- Informacion tecnica: {Informacion Tecnica}\n" +
      "- Requisitos especiales: {Requisitos especiales}\n" +
      "- Aditamentos: {Aditamentos}\n\n" +
      "Fecha requerida: {Fecha requerida}\n\n" +
      "Imagenes / Documentacion:\n{Capturas}\n\n" +
      "Agradezco su apoyo para continuar con el proceso de cotizacion.\n\n" +
      "Saludos cordiales."
  },
  {
    id: "RFB",
    descripcion: "Solicitud de compra",
    asunto: "RFB - ",
    to: "robin.sermeno@tegraglobal.com; elizabeth.blanco@tegraglobal.com",
    cc: "",
    estado: "Activa",
    campos: {
      "Justificante 1": "Obligatorio",
      "Justificante 2": "Obligatorio",
      "Justificante 3": "Obligatorio",
      "Modelo": "Obligatorio",
      "Informacion Tecnica": "Obligatorio",
      "Requisitos especiales": "Obligatorio",
      "Aditamentos": "No aplica",
      "Fecha requerida": "Obligatorio",
      "Capturas": "Opcional"
    },
    cuerpo:
      "Buen dia,\n\n" +
      "Solicito su apoyo para gestionar una compra de acuerdo con la siguiente informacion:\n\n" +
      "Justificacion\n" +
      "- Justificante 1: {Justificante 1}\n" +
      "- Justificante 2: {Justificante 2}\n" +
      "- Justificante 3: {Justificante 3}\n\n" +
      "Especificaciones\n" +
      "- Equipo / Modelo: {Modelo}\n" +
      "- Informacion tecnica: {Informacion Tecnica}\n" +
      "- Requisitos especiales: {Requisitos especiales}\n\n" +
      "Fecha requerida: {Fecha requerida}\n\n" +
      "Imagenes / Documentacion:\n{Capturas}\n\n" +
      "Agradezco su apoyo para continuar con el proceso de compra.\n\n" +
      "Saludos cordiales."
  },
  {
    id: "RFR",
    descripcion: "Solicitud de alquiler",
    asunto: "RFR - ",
    to: "robin.sermeno@tegraglobal.com; elizabeth.blanco@tegraglobal.com",
    cc: "",
    estado: "Activa",
    campos: {
      "Justificante 1": "Obligatorio",
      "Justificante 2": "Obligatorio",
      "Justificante 3": "Obligatorio",
      "Modelo": "Obligatorio",
      "Informacion Tecnica": "Obligatorio",
      "Requisitos especiales": "Obligatorio",
      "Aditamentos": "Opcional",
      "Fecha requerida": "Obligatorio",
      "Capturas": "Opcional"
    },
    cuerpo:
      "Buen dia,\n\n" +
      "Solicito su apoyo para gestionar un alquiler de acuerdo con la siguiente informacion:\n\n" +
      "Justificacion\n" +
      "- Justificante 1: {Justificante 1}\n" +
      "- Justificante 2: {Justificante 2}\n" +
      "- Justificante 3: {Justificante 3}\n\n" +
      "Especificaciones\n" +
      "- Equipo / Modelo: {Modelo}\n" +
      "- Informacion tecnica: {Informacion Tecnica}\n" +
      "- Requisitos especiales: {Requisitos especiales}\n" +
      "- Aditamentos: {Aditamentos}\n\n" +
      "Fecha requerida: {Fecha requerida}\n\n" +
      "Imagenes / Documentacion:\n{Capturas}\n\n" +
      "Agradezco su apoyo para continuar con el proceso de alquiler.\n\n" +
      "Saludos cordiales."
  }
];
