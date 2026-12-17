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

    $("preview-asunto").textContent = asunto;
    $("preview-to").textContent = to + (cc ? " | CC: " + cc : "");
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

  /* ------------------------------------------------------------ arranque */
  function iniciar() {
    pintarSelector();
    $("btn-atras").addEventListener("click", function () { mostrarPaso("selector"); });
    $("btn-atras2").addEventListener("click", function () { mostrarPaso("formulario"); });
    $("btn-preview").addEventListener("click", irAPreview);
    $("btn-insertar").addEventListener("click", insertarEnOutlook);
  }

  if (typeof Office !== "undefined" && Office.onReady) {
    Office.onReady(function () { iniciar(); });
  } else {
    document.addEventListener("DOMContentLoaded", iniciar);
  }
})();
