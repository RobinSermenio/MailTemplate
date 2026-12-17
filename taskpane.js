/*
 * TEGRA Mail Templates - logica del panel de tareas
 * Office.js / Outlook add-in
 */

(function () {
  "use strict";

  var plantillaActual = null;
  var valores = {};
  var correoHTML = "";

  /* ---------------------------------------------------------- utilidades */
  function $(id) { return document.getElementById(id); }

  function escribe(id, valor) {
    var el = $(id);
    if (!el) return;
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") el.value = valor;
    else el.textContent = valor;
  }

  function mostrarPaso(nombre) {
    var pasos = document.querySelectorAll(".paso");
    for (var i = 0; i < pasos.length; i++) pasos[i].classList.remove("activo");
    $("paso-" + nombre).classList.add("activo");
    limpiarMensajes();
  }

  function limpiarMensajes() {
    ["msg-selector", "msg-form", "msg-preview"].forEach(function (id) {
      var el = $(id);
      if (el) { el.textContent = ""; el.className = "msg"; }
    });
  }

  function mensaje(id, texto, tipo) {
    var el = $(id);
    el.textContent = texto;
    el.className = "msg " + (tipo || "");
  }

  function escaparHTML(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* Reemplaza {Campo} por su valor; deja el marcador si esta vacio. */
  function sustituir(plantilla, datos) {
    return plantilla.replace(/\{([^}]+)\}/g, function (todo, nombre) {
      var v = datos[nombre];
      return (v !== undefined && v !== null && String(v).trim() !== "")
        ? String(v) : todo;
    });
  }

  function obtenerPlantillas() {
    return PLANTILLAS.filter(function (p) {
      return p.estado === "Activa";
    });
  }

  function buscarPlantilla(id) {
    for (var i = 0; i < PLANTILLAS.length; i++) {
      if (PLANTILLAS[i].id === id) return PLANTILLAS[i];
    }
    return null;
  }

  /* Campos que aplican a esta plantilla, en el orden de CAMPOS. */
  function camposAplicables(plantilla) {
    return CAMPOS.filter(function (c) {
      return plantilla.campos[c.nombre] !== "No aplica";
    });
  }

  /* ---------------------------------------------------- paso 1: selector */
  function pintarSelector() {
    var cont = $("lista-plantillas");
    cont.innerHTML = "";
    var activas = obtenerPlantillas();

    if (activas.length === 0) {
      mensaje("msg-selector", "No hay plantillas activas.", "err");
      return;
    }

    activas.forEach(function (p) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tarjeta-plantilla";
      btn.setAttribute("data-id", p.id);
      btn.innerHTML =
        '<div class="tarjeta-id">' + escaparHTML(p.id) + "</div>" +
        '<div class="tarjeta-desc">' + escaparHTML(p.descripcion) + "</div>";
      btn.addEventListener("click", function () { abrirFormulario(p.id); });
      cont.appendChild(btn);
    });
  }

  /* -------------------------------------------------- paso 2: formulario */
  function abrirFormulario(id) {
    plantillaActual = buscarPlantilla(id);
    if (!plantillaActual) return;

    valores = {};
    $("form-id").textContent = plantillaActual.id;
    $("form-desc").textContent = plantillaActual.descripcion;

    var form = $("form-campos");
    form.innerHTML = "";

    camposAplicables(plantillaActual).forEach(function (campo) {
      var regla = plantillaActual.campos[campo.nombre];
      var obligatorio = regla === "Obligatorio";

      var div = document.createElement("div");
      div.className = "campo";
      div.setAttribute("data-campo", campo.nombre);

      var label = document.createElement("label");
      label.setAttribute("for", "inp-" + campo.nombre);
      label.innerHTML = escaparHTML(campo.etiqueta) +
        (obligatorio ? '<span class="req">*</span>' : "");

      var ayuda = document.createElement("span");
      ayuda.className = "ayuda";
      ayuda.textContent = campo.ayuda +
        (obligatorio ? "" : " (opcional)");

      label.appendChild(ayuda);
      div.appendChild(label);

      if (campo.tipo === "archivos") {
        var panel = document.createElement("div");
        panel.className = "panel-archivos";
        panel.innerHTML =
          '<p class="texto-archivos">Adjunte las capturas o documentos al correo ' +
          'despues de insertarlo en Outlook.</p>' +
          '<button type="button" class="btn btn-secundario" id="btn-adjuntar">' +
          'Adjuntar en Outlook</button>' +
          '<p class="msg" id="msg-adjuntar"></p>';
        div.appendChild(panel);
        form.appendChild(div);
        return;
      }

      var input;
      if (campo.tipo === "texto-largo") {
        input = document.createElement("textarea");
        input.rows = 3;
      } else if (campo.tipo === "fecha") {
        input = document.createElement("input");
        input.type = "date";
      } else {
        input = document.createElement("input");
        input.type = "text";
      }
      input.id = "inp-" + campo.nombre;
      input.setAttribute("data-campo", campo.nombre);
      input.addEventListener("input", function () {
        valores[campo.nombre] = input.value;
        div.classList.remove("invalido");
        var err = div.querySelector(".error-campo");
        if (err) err.remove();
      });

      div.appendChild(input);
      form.appendChild(div);
    });

    mostrarPaso("formulario");
    var primero = form.querySelector("input, textarea");
    if (primero) primero.focus();
  }

  /* Valida obligatorios; pinta los errores y devuelve true si todo ok. */
  function validarFormulario() {
    var ok = true;
    var faltantes = [];

    camposAplicables(plantillaActual).forEach(function (campo) {
      var div = document.querySelector('[data-campo="' + campo.nombre + '"][class="campo"]')
             || document.querySelector('.campo[data-campo="' + campo.nombre + '"]');
      if (!div) return;
      if (campo.tipo === "archivos") return;   /* se adjuntan en Outlook, no se validan aqui */

      var input = document.getElementById("inp-" + campo.nombre);
      var valor = input ? input.value.trim() : "";
      var obligatorio = plantillaActual.campos[campo.nombre] === "Obligatorio";

      div.classList.remove("invalido");
      var previo = div.querySelector(".error-campo");
      if (previo) previo.remove();

      if (obligatorio && valor === "") {
        ok = false;
        faltantes.push(campo.etiqueta);
        div.classList.add("invalido");
        var e = document.createElement("span");
        e.className = "error-campo";
        e.textContent = "Este campo es obligatorio.";
        div.appendChild(e);
      }
    });

    if (!ok) {
      mensaje("msg-form", "Complete los campos obligatorios: " + faltantes.join(", ") + ".", "err");
    }
    return ok;
  }

  /* Recoge los valores actuales de todos los campos aplicables. */
  function recogerValores() {
    var datos = {};
    camposAplicables(plantillaActual).forEach(function (campo) {
      if (campo.tipo === "archivos") {
        datos[campo.nombre] = "Adjunto en el correo";
        return;
      }
      var input = document.getElementById("inp-" + campo.nombre);
      var v = input ? input.value.trim() : "";
      datos[campo.nombre] = v;
    });
    return datos;
  }

  /* ---------------------------------------------------- paso 3: preview */
  function irAPreview() {
    if (!validarFormulario()) return;

    valores = recogerValores();

    var asunto = sustituir(plantillaActual.asunto, valores);
    var cuerpo = sustituir(plantillaActual.cuerpo, valores);
    var to = sustituir(plantillaActual.to, valores);
    var cc = sustituir(plantillaActual.cc, valores);

    escribe("preview-asunto", asunto);
    escribe("preview-to", to);
    escribe("preview-cc", cc);

    /* El bloque CC solo se muestra si la plantilla define alguno. */
    var bloqueCC = $("bloque-cc");
    if (bloqueCC) bloqueCC.style.display = cc ? "block" : "none";
    $("preview-cuerpo").textContent = cuerpo;

    /* HTML del correo: parrafos y vinetas simples */
    correoHTML = construirHTML(cuerpo);

    /* Guardamos el valor resuelto para el momento de insertar */
    plantillaActual._asuntoResuelto = asunto;
    plantillaActual._toResuelto = to;
    plantillaActual._ccResuelto = cc;

    mostrarPaso("preview");
  }

  function construirHTML(texto) {
    var lineas = texto.split("\n");
    var html = "";
    var enLista = false;

    lineas.forEach(function (linea) {
      var l = linea.replace(/\s+$/, "");
      var esVineta = /^-\s+/.test(l);

      if (esVineta) {
        if (!enLista) { html += "<ul>"; enLista = true; }
        html += "<li>" + escaparHTML(l.replace(/^-\s+/, "")) + "</li>";
      } else {
        if (enLista) { html += "</ul>"; enLista = false; }
        if (l === "") {
          html += "<br>";
        } else {
          html += "<p style='margin:0 0 8px 0'>" + escaparHTML(l) + "</p>";
        }
      }
    });

    if (enLista) html += "</ul>";
    return html;
  }

  /* ------------------------------------------------ insertar en Outlook */
  function insertarEnOutlook() {
    var btn = $("btn-insertar");
    btn.disabled = true;

    /* El usuario puede haber editado el asunto y los destinatarios. */
    var campoAsunto = $("preview-asunto");
    var asuntoFinal = campoAsunto ? campoAsunto.value : plantillaActual._asuntoResuelto;
    if (!asuntoFinal || asuntoFinal.trim() === "") {
      mensaje("msg-preview", "El asunto no puede quedar vacio.", "err");
      btn.disabled = false;
      return;
    }
    plantillaActual._asuntoResuelto = asuntoFinal.trim();

    var campoTo = $("preview-to");
    var campoCc = $("preview-cc");
    plantillaActual._toResuelto = campoTo ? campoTo.value.trim() : plantillaActual._toResuelto;
    plantillaActual._ccResuelto = campoCc ? campoCc.value.trim() : plantillaActual._ccResuelto;

    if (typeof Office === "undefined" || !Office.context || !Office.context.mailbox) {
      /* Fuera de Outlook: modo prueba. */
      mensaje("msg-preview",
        "Estas viendo el complemento fuera de Outlook. Dentro de Outlook el correo se insertaria automaticamente.",
        "info");
      btn.disabled = false;
      return;
    }

    Office.context.mailbox.item.subject.setAsync(
      plantillaActual._asuntoResuelto,
      function (resAsunto) {
        if (resAsunto.status !== Office.AsyncResultStatus.Succeeded) {
          mensaje("msg-preview", "No se pudo escribir el asunto: " + resAsunto.error.message, "err");
          btn.disabled = false;
          return;
        }

        Office.context.mailbox.item.body.setAsync(
          correoHTML,
          { coercionType: Office.CoercionType.Html },
          function (resCuerpo) {
            if (resCuerpo.status !== Office.AsyncResultStatus.Succeeded) {
              mensaje("msg-preview", "No se pudo escribir el cuerpo: " + resCuerpo.error.message, "err");
              btn.disabled = false;
              return;
            }
            mensaje("msg-preview", "Correo insertado. Revise los destinatarios y pulse Enviar.", "ok");
            btn.disabled = false;
          }
        );
      }
    );
  }

  /* ------------------------------------------------ adjuntar archivos */
  /* Office.js no permite adjuntar archivos desde el panel de tareas: no existe
     una API para ello. Lo que si se puede es dejar el recordatorio en el cuerpo
     y abrir la ventana de redaccion lista para adjuntar. */
  function adjuntarEnOutlook() {
    var msg = $("msg-adjuntar");

    function aviso(texto, tipo) {
      if (msg) { msg.textContent = texto; msg.className = "msg " + (tipo || ""); }
    }

    if (typeof Office === "undefined" || !Office.context || !Office.context.mailbox) {
      aviso("Fuera de Outlook no se pueden adjuntar archivos.", "info");
      return;
    }

    aviso("Use el boton Adjuntar archivo de la cinta de Outlook para anadir las capturas.", "ok");
  }

  /* --------------------------------------------- copiar destinatarios */
  function copiarDestinatarios() {
    var to = $("preview-to").value.trim();
    var cc = $("preview-cc") ? $("preview-cc").value.trim() : "";
    var texto = to + (cc ? "; " + cc : "");

    if (!texto) {
      mensaje("msg-preview", "No hay destinatarios que copiar.", "err");
      return;
    }

    function confirmar() {
      mensaje("msg-preview",
        "Destinatarios copiados. Peguelos en el campo Para del correo.", "ok");
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(confirmar, function () {
        copiarConTextarea(texto, confirmar);
      });
    } else {
      copiarConTextarea(texto, confirmar);
    }
  }

  /* Metodo alternativo para entornos donde el portapapeles no esta disponible. */
  function copiarConTextarea(texto, alTerminar) {
    var ta = document.createElement("textarea");
    ta.value = texto;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      alTerminar();
    } catch (e) {
      mensaje("msg-preview",
        "No se pudo copiar automaticamente. Seleccione y copie el texto a mano.", "err");
    }
    document.body.removeChild(ta);
  }

  /* ------------------------------------------------------------ arranque */
  function iniciar() {
    pintarSelector();
    $("btn-atras").addEventListener("click", function () { mostrarPaso("selector"); });
    $("btn-atras2").addEventListener("click", function () { mostrarPaso("formulario"); });
    $("btn-preview").addEventListener("click", irAPreview);
    $("btn-insertar").addEventListener("click", insertarEnOutlook);
    $("btn-copiar-to").addEventListener("click", copiarDestinatarios);

    /* El boton de adjuntar se crea con el formulario, asi que se engancha
       con delegacion: sigue funcionando en cada plantilla. */
    document.addEventListener("click", function (ev) {
      if (ev.target && ev.target.id === "btn-adjuntar") adjuntarEnOutlook();
    });
  }

  if (typeof Office !== "undefined" && Office.onReady) {
    Office.onReady(function () { iniciar(); });
  } else {
    document.addEventListener("DOMContentLoaded", iniciar);
  }
})();
