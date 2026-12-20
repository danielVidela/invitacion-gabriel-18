
(() => {
  "use strict";

  // =========================================
  // PRELOADER G18 — DABRE DIGITAL
  // =========================================

  const iniciarPreloader = () => {
    const preloader = document.getElementById("preloader");
    const barra = document.getElementById("preloader-progress");
    const porcentaje = document.getElementById("preloader-percent");
    const estado = document.getElementById("preloader-status");

    if (!preloader || !barra || !porcentaje || !estado) return;

    const tiempoInicio = Date.now();
    const duracionMinima = 5000;
    const fotos = [
      ...document.querySelectorAll(".photo-grid img")
    ].map(img => img.src);

    const fotosPortada = [
      "https://raw.githubusercontent.com/danielVidela/tirada-18-a-os-de-Gabi-/main/sesion/IMG_9439.JPG",
      "https://raw.githubusercontent.com/danielVidela/tirada-18-a-os-de-Gabi-/main/sesion/IMG_9499.JPG",
      "imagenes/portada/1.jpeg",
      "imagenes/portada/2.jpeg",
      "imagenes/portada/3.jpeg",
      "imagenes/portada/4.jpeg"
    ];

    const todasLasFotos = [...new Set([...fotos, ...fotosPortada])];

    const cargarImagen = src => new Promise(resolve => {
      const img = new Image();
      img.onload = resolve;
      img.onerror = resolve;
      img.src = src;
    });

    estado.textContent = "CARGANDO EXPERIENCIA...";

    let progreso = 0;

    const actualizar = valor => {
      progreso = Math.max(progreso, Math.min(100, valor));
      barra.style.width = `${progreso}%`;
      porcentaje.textContent = `${Math.round(progreso)}%`;
    };

    const carga = Promise.all(todasLasFotos.map(cargarImagen));

    const animacion = window.setInterval(() => {
      if (progreso < 90) actualizar(progreso + 2);
    }, 100);

    carga.then(async () => {
      estado.textContent = "OPTIMIZANDO EXPERIENCIA...";
      actualizar(100);

      const tiempoRestante = Math.max(
        0,
        duracionMinima - (Date.now() - tiempoInicio)
      );

      await new Promise(resolve => setTimeout(resolve, tiempoRestante));

      window.clearInterval(animacion);
      estado.textContent = "EXPERIENCIA LISTA";

      preloader.classList.add("preloader-hidden");

      window.setTimeout(() => {
        preloader.remove();
      }, 1100);
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarPreloader);
  } else {
    iniciarPreloader();
  }


  const data = window.INVITACION || {};
  const $ = (id) => document.getElementById(id);
  const appUrl = data.appUrl || "https://danielvidela.github.io/invitacion-gabriel-18/";

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /*
  ========================================
  ANIMACIÓN DE FOTOGRAFÍAS
  ========================================
  */

  const heroPhotos = [
    "https://raw.githubusercontent.com/danielVidela/tirada-18-a-os-de-Gabi-/main/sesion/IMG_9439.JPG",
    "https://raw.githubusercontent.com/danielVidela/tirada-18-a-os-de-Gabi-/main/sesion/IMG_9499.JPG",
    "imagenes/portada/1.jpeg",
    "imagenes/portada/2.jpeg",
    "imagenes/portada/3.jpeg",
    "imagenes/portada/4.jpeg"
  ];

  const firstPhoto = document.querySelector(".hero-photo");
  const nextPhoto = document.querySelector(".hero-photo-next");

  if (firstPhoto && nextPhoto && !reduceMotion) {
    // Precargar las siete fotografías
    heroPhotos.forEach((url) => {
      const img = new Image();
      img.src = url;
    });

    // Elegir una fotografía inicial al azar
    let currentIndex = Math.floor(Math.random() * heroPhotos.length);

    firstPhoto.style.backgroundImage =
      `url("${heroPhotos[currentIndex]}")`;

    // Cambiar fotografías sin repetir consecutivamente
    window.setInterval(() => {
      let nextIndex;

      do {
        nextIndex = Math.floor(Math.random() * heroPhotos.length);
      } while (nextIndex === currentIndex);

      nextPhoto.style.backgroundImage =
        `url("${heroPhotos[nextIndex]}")`;

      nextPhoto.classList.add("is-active");

      window.setTimeout(() => {
        firstPhoto.style.backgroundImage =
          `url("${heroPhotos[nextIndex]}")`;

        nextPhoto.classList.remove("is-active");

        currentIndex = nextIndex;
      }, 1600);
    }, 5500);
  }

  /*
  ========================================
  EFECTO MÁQUINA DE ESCRIBIR
  ========================================
  */

  const heroTitle = $("hero-title");

  if (heroTitle && !reduceMotion) {
    const word = "GABRIEL";
    let position = word.length;
    let deleting = true;

    const typeEffect = () => {
      if (deleting) {
        position--;
        heroTitle.textContent = word.substring(0, position);

        if (position <= 0) {
          deleting = false;
          window.setTimeout(typeEffect, 600);
          return;
        }

        window.setTimeout(typeEffect, 85);
        return;
      }

      position++;
      heroTitle.textContent = word.substring(0, position);

      if (position >= word.length) {
        deleting = true;
        window.setTimeout(typeEffect, 2000);
        return;
      }

      window.setTimeout(typeEffect, 145);
    };

    window.setTimeout(typeEffect, 2200);
  }

  /*
  ========================================
  FECHA Y CUENTA REGRESIVA
  ========================================
  */

  const parseEventDate = () => {
    if (!data.fecha) return null;

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(data.fecha).trim());
    if (!match) return null;

    return {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
      dateObj: new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3])
      )
    };
  };

  const parsedDate = parseEventDate();

  if (parsedDate && !Number.isNaN(parsedDate.dateObj.getTime())) {
    const formattedDate = new Intl.DateTimeFormat("es-AR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(parsedDate.dateObj);

    if ($("event-date")) $("event-date").textContent = formattedDate;
    if ($("countdown")) $("countdown").classList.remove("is-hidden");
    if ($("countdown-pending")) $("countdown-pending").classList.add("is-hidden");

    const updateCountdown = () => {
      const diff = parsedDate.dateObj.getTime() - Date.now();
      const countdownEl = $("countdown");
      if (!countdownEl) return;

      if (diff <= 0) {
        countdownEl.innerHTML = "<p>¡Llegó el gran día!</p>";
        return;
      }

      const values = {
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60)
      };

      Object.entries(values).forEach(([id, value]) => {
        const el = $(id);
        if (el) el.textContent = String(value).padStart(2, "0");
      });
    };

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  }

  /*
  ========================================
  INFORMACIÓN DEL EVENTO
  ========================================
  */

  if (data.horaTexto && $("event-time")) {
    $("event-time").textContent = data.horaTexto;
  }

  if (data.lugar && $("event-place")) {
    $("event-place").textContent = data.lugar;
  }

  if (data.direccion && $("event-address")) {
    $("event-address").textContent = data.direccion;
  }

  if ((data.lugar || data.direccion || data.horaTexto) && $("event-pending")) {
    $("event-pending").classList.add("is-hidden");
  }

  if (data.mapsUrl && $("maps-link")) {
    $("maps-link").href = data.mapsUrl;
    $("maps-link").classList.remove("is-hidden");
  }

  if (data.mapsEmbedUrl && $("map-frame")) {
    $("map-frame").src = data.mapsEmbedUrl.trim();

    if ($("map-frame-wrap")) {
      $("map-frame-wrap").classList.remove("is-hidden");
    }
  }

  if (data.aliasRegalo && $("gift-alias")) {
    $("gift-alias").textContent = data.aliasRegalo;

    if ($("gift-card")) $("gift-card").classList.remove("is-hidden");
    if ($("gift-pending")) $("gift-pending").classList.add("is-hidden");

    if ($("copy-alias")) {
      $("copy-alias").addEventListener("click", async () => {
        const feedback = $("copy-feedback");

        try {
          await navigator.clipboard.writeText(data.aliasRegalo);
          if (feedback) feedback.textContent = "¡Alias copiado!";
        } catch (err) {
          if (feedback) {
            feedback.textContent =
              "No se pudo copiar automáticamente. Seleccioná el alias y copialo.";
          }
        }
      });
    }
  }

  if (data.albumUrl && $("gallery-link")) {
    $("gallery-link").href = data.albumUrl;
  }

  /*
  ========================================
  GOOGLE CALENDAR & .ICS + MODAL
  ========================================
  */

  const getEventRange = () => {
    const base = parsedDate || { year: 2027, month: 2, day: 6 };
    const startDate = new Date(base.year, base.month - 1, base.day);
    const endDate = new Date(base.year, base.month - 1, base.day + 1);

    const fmt = (d) =>
      `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;

    return {
      startCompact: `${fmt(startDate)}T210000`,
      endCompact: `${fmt(endDate)}T050000`,
      startIsoLocal: `${fmt(startDate)}T210000`,
      endIsoLocal: `${fmt(endDate)}T050000`
    };
  };

  const getLocationText = () =>
    [data.lugar, data.direccion].filter(Boolean).join(" - ");

  const getEventDescription = () => [
    "¡Estás invitado a celebrar los 18 años de Gabriel!",
    data.horaTexto ? `Horario: ${data.horaTexto}` : "",
    data.mapsUrl ? `Cómo llegar: ${data.mapsUrl}` : "",
    `Tarjeta / App oficial: ${appUrl}`
  ].filter(Boolean).join("\n");

  const crearEnlaceCalendar = () => {
    const range = getEventRange();

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: "Cumpleaños de 18 de Gabriel 🎉",
      dates: `${range.startCompact}/${range.endCompact}`,
      ctz: "America/Argentina/Mendoza",
      details: getEventDescription(),
      location: getLocationText()
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const descargarIcs = () => {
    const range = getEventRange();

    const escapeIcs = (str) =>
      String(str || "")
        .replace(/\\/g, "\\\\")
        .replace(/\n/g, "\\n")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");

    const now =
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Gabriel 18//Invitacion//ES",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:gabriel-18-${range.startCompact}@danielvidela.github.io`,
      `DTSTAMP:${now}`,
      `DTSTART;TZID=America/Argentina/Mendoza:${range.startIsoLocal}`,
      `DTEND;TZID=America/Argentina/Mendoza:${range.endIsoLocal}`,
      `SUMMARY:${escapeIcs("Cumpleaños de 18 de Gabriel 🎉")}`,
      `LOCATION:${escapeIcs(getLocationText())}`,
      `DESCRIPTION:${escapeIcs(getEventDescription())}`,
      `URL:${appUrl}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:Mañana son los 18 de Gabriel",
      "TRIGGER:-P1D",
      "END:VALARM",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:En 2 horas empiezan los 18 de Gabriel",
      "TRIGGER:-PT2H",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([lines], {
      type: "text/calendar;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "cumpleanos-18-gabriel.ics";

    document.body.appendChild(a);
    a.click();
    a.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const abrirModalCalendario = () => {
    const modal = $("calendar-modal");
    if (!modal) return;

    const whenEl = $("modal-event-when");
    const whereEl = $("modal-event-where");
    const gcalEl = $("modal-gcal-link");
    const checkEl = $("modal-agenda-check");
    const closeBtn = $("modal-close-btn");

    if (whenEl) {
      whenEl.textContent =
        data.horaTexto || "Sábado 6 de febrero de 2027 · 21:00 a 05:00 hs";
    }

    if (whereEl) {
      whereEl.textContent = getLocationText() || "Quinta Fernández";
    }

    if (gcalEl) {
      const url = crearEnlaceCalendar();
      if (url) gcalEl.href = url;
    }

    if (checkEl) checkEl.checked = false;
    if (closeBtn) closeBtn.disabled = true;

    modal.classList.remove("is-hidden");
    document.body.classList.add("modal-open");
  };

  const cerrarModalCalendario = () => {
    const modal = $("calendar-modal");
    if (!modal) return;

    modal.classList.add("is-hidden");
    document.body.classList.remove("modal-open");
  };

  const modalCheck = $("modal-agenda-check");
  const modalCloseBtn = $("modal-close-btn");
  const modalIcsBtn = $("modal-ics-btn");
  const modalGcalLink = $("modal-gcal-link");

  if (modalCheck && modalCloseBtn) {
    modalCheck.addEventListener("change", () => {
      modalCloseBtn.disabled = !modalCheck.checked;
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", () => {
      if (!modalCloseBtn.disabled) cerrarModalCalendario();
    });
  }

  if (modalIcsBtn) {
    modalIcsBtn.addEventListener("click", () => {
      descargarIcs();

      if (modalCheck) modalCheck.checked = true;
      if (modalCloseBtn) modalCloseBtn.disabled = false;
    });
  }

  if (modalGcalLink) {
    modalGcalLink.addEventListener("click", () => {
      if (modalCheck) modalCheck.checked = true;
      if (modalCloseBtn) modalCloseBtn.disabled = false;
    });
  }

  /*
  ========================================
  FORMULARIO DE CONFIRMACIÓN
  ========================================
  */

  const form = $("rsvp-form");
  if (!form) return;

  const attendance = $("asistencia");
  const details = $("attendance-details");
  const quantity = $("cantidad");
  const submitButton = $("submit-rsvp");
  const feedback = $("rsvp-feedback");
  const card = $("rsvp-card") || form.closest(".rsvp-card");
  const iframe = $("submit-frame");

  let responseTimer = null;
  let esperandoRespuesta = false;
  let respuestaResuelta = false;

  const originalButtonHTML = submitButton.innerHTML;

  if (data.appsScriptUrl) {
    form.action = data.appsScriptUrl;
  }

  const validateField = (field) => {
    if (!field) return;

    const group = field.closest(".form-group");
    if (!group) return;

    const isRequired = !field.disabled && field.required;
    const isValid =
      isRequired && field.value.trim() !== "" && field.checkValidity();

    group.classList.toggle("is-valid", isValid);
  };

  const refreshValidation = () => {
    [$("nombre"), $("asistencia"), $("cantidad")].forEach(validateField);
  };

  [
    $("nombre"),
    $("asistencia"),
    $("cantidad"),
    $("telefono"),
    $("acompanantes"),
    $("observaciones")
  ].forEach((field) => {
    if (!field) return;

    field.addEventListener("input", () => validateField(field));
    field.addEventListener("change", () => validateField(field));
  });

  const updateAttendance = () => {
    const attending = attendance.value === "Si";

    details.classList.toggle("is-hidden", !attending);
    quantity.disabled = !attending;
    quantity.required = attending;

    if (!attending) {
      quantity.value = 1;
      $("acompanantes").value = "";
    }

    refreshValidation();
  };

  attendance.addEventListener("change", updateAttendance);
  updateAttendance();

  const restoreButton = () => {
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonHTML;

    if (card) card.classList.remove("is-sending");
  };

  const mostrarExito = () => {
    if (respuestaResuelta) return;

    respuestaResuelta = true;
    esperandoRespuesta = false;

    clearTimeout(responseTimer);
    restoreButton();

    if (card) card.classList.add("is-success");

    feedback.className = "rsvp-feedback success";
    feedback.replaceChildren();

    const mensaje = document.createElement("strong");
    mensaje.textContent = "¡Muchas gracias!";

    const descripcion = document.createElement("p");
    descripcion.textContent =
      "Tu respuesta fue registrada correctamente. ¡Nos vemos en los 18 de Gabriel!";

    feedback.append(mensaje, descripcion);

    const calendarUrl = crearEnlaceCalendar();

    if (calendarUrl) {
      const enlace = document.createElement("a");

      enlace.href = calendarUrl;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.className = "calendar-link";
      enlace.textContent = "📅 Agregar cumpleaños a Google Calendar";

      feedback.appendChild(enlace);
    }

    form.reset();
    updateAttendance();
    refreshValidation();

    abrirModalCalendario();
  };

  const mostrarError = (texto) => {
    if (respuestaResuelta) return;

    respuestaResuelta = true;
    esperandoRespuesta = false;

    clearTimeout(responseTimer);
    restoreButton();

    feedback.className = "rsvp-feedback error";
    feedback.textContent =
      texto || "No pudimos registrar tu respuesta. Por favor, intentá nuevamente.";
  };

  form.addEventListener("submit", (event) => {
    if (!data.appsScriptUrl) {
      event.preventDefault();

      feedback.className = "rsvp-feedback error";
      feedback.textContent =
        "El formulario todavía no está configurado. Intentá más tarde.";

      return;
    }

    if (!form.checkValidity()) {
      event.preventDefault();
      form.reportValidity();
      return;
    }

    esperandoRespuesta = true;
    respuestaResuelta = false;

    feedback.className = "rsvp-feedback";
    feedback.textContent = "";

    if (card) {
      card.classList.remove("is-success");
      card.classList.add("is-sending");
    }

    submitButton.disabled = true;
    submitButton.textContent = "ENVIANDO CONFIRMACIÓN...";

    clearTimeout(responseTimer);

    responseTimer = window.setTimeout(() => {
      mostrarError(
        "No pudimos verificar la respuesta. Revisá tu conexión e intentá nuevamente."
      );
    }, 35000);
  });

  /*
  ========================================
  RESPUESTA DE GOOGLE APPS SCRIPT
  ========================================
  */

  window.addEventListener("message", (event) => {
    console.log("MENSAJE RECIBIDO:", event.origin, event.data);

    if (!esperandoRespuesta || respuestaResuelta) return;
    if (!event.data || event.data.type !== "gabriel-rsvp") return;

    if (event.data.status === "success") {
      const ticket = event.data.ticket || null;

      if (ticket) {
        mostrarExito();

        console.log("INICIANDO GENERACIÓN DEL TICKET:", ticket);

        generarTicketIngreso(ticket).then(() => {
          console.log("PROCESO DE TICKET FINALIZADO");
        });
      } else {
        mostrarExito();
      }

      return;
    }

    mostrarError(event.data.message);
  });

  /*
  ========================================
  GENERAR TICKET DE INGRESO JPG Y QR
  ========================================
  */

  async function generarTicketIngreso(ticket) {
    let contenedorQR = null;

    try {
      if (
        typeof window.QRCode !== "function" ||
        !ticket.codigo
      ) {
        throw new Error(
          "La librería QRCode no está cargada o falta el código."
        );
      }

      const codigoQR = "GABRIEL18:" + ticket.codigo;

      contenedorQR = document.createElement("div");
      contenedorQR.style.position = "absolute";
      contenedorQR.style.left = "-9999px";

      document.body.appendChild(contenedorQR);

      new window.QRCode(contenedorQR, {
        text: codigoQR,
        width: 320,
        height: 320,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: window.QRCode.CorrectLevel.H
      });

      const imagenQR = contenedorQR.querySelector("img");
      const canvasQR = contenedorQR.querySelector("canvas");

      if (!imagenQR && !canvasQR) {
        throw new Error("No se pudo crear la imagen QR.");
      }

      let elementoQR = canvasQR;

      if (!elementoQR && imagenQR) {
        if (!imagenQR.complete || imagenQR.naturalWidth === 0) {
          await new Promise((resolve, reject) => {
            imagenQR.onload = resolve;
            imagenQR.onerror = reject;
          });
        }

        elementoQR = imagenQR;
      }

      if (!elementoQR) {
        throw new Error("El código QR no está disponible.");
      }

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("No se pudo crear el diseño del ticket.");
      }

      canvas.width = 1200;
      canvas.height = 1600;

      // Fondo
      ctx.fillStyle = "#080610";
      ctx.fillRect(0, 0, 1200, 1600);

      // Marco
      ctx.strokeStyle = "#bd8cff";
      ctx.lineWidth = 8;
      ctx.strokeRect(35, 35, 1130, 1530);

      // Encabezado
      ctx.textAlign = "center";
      ctx.fillStyle = "#00f5ff";
      ctx.font = "bold 78px Arial";
      ctx.fillText("GABRIEL 18", 600, 145);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 48px Arial";
      ctx.fillText("TICKET DE INGRESO", 600, 220);

      ctx.fillStyle = "#bd8cff";
      ctx.font = "30px Arial";
      ctx.fillText("Cumpleaños de 18 años de Gabi", 600, 280);

      // Línea
      ctx.strokeStyle = "#bd8cff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(100, 325);
      ctx.lineTo(1100, 325);
      ctx.stroke();

      // Responsable
      ctx.textAlign = "left";
      ctx.fillStyle = "#00f5ff";
      ctx.font = "bold 30px Arial";
      ctx.fillText("RESPONSABLE", 110, 395);

      ctx.fillStyle = "#ffffff";
      ctx.font = "38px Arial";
      ctx.fillText(String(ticket.responsable || ""), 110, 450);

      // Acompañantes
      ctx.fillStyle = "#00f5ff";
      ctx.font = "bold 30px Arial";
      ctx.fillText("ACOMPAÑANTES", 110, 520);

      ctx.fillStyle = "#ffffff";
      ctx.font = "30px Arial";

      const acompanantes = String(
        ticket.acompanantes || "Sin acompañantes"
      );

      const lineas = acompanantes.split(/\r?\n/);

      let y = 570;

      lineas.slice(0, 3).forEach((nombre) => {
        ctx.fillText(nombre || " ", 110, y);
        y += 42;
      });

      // Total
      ctx.fillStyle = "#00f5ff";
      ctx.font = "bold 30px Arial";
      ctx.fillText("TOTAL DE PERSONAS AUTORIZADAS", 110, 730);

      ctx.fillStyle = "#ffffff";
      ctx.font = "42px Arial";
      ctx.fillText(String(ticket.cantidad || 1), 110, 785);

      // Evento
      ctx.fillStyle = "#bd8cff";
      ctx.font = "bold 34px Arial";
      ctx.fillText("QUINTA FERNÁNDEZ", 110, 875);

      ctx.fillStyle = "#ffffff";
      ctx.font = "27px Arial";
      ctx.fillText(
        "RP50 N° 6444, M6444 Rodeo del Medio",
        110,
        925
      );
      ctx.fillText("Sábado 6 de febrero de 2027", 110, 980);
      ctx.fillText("De 21:00 a 05:00 hs", 110, 1030);

      // QR
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(420, 1070, 360, 360);
      ctx.drawImage(elementoQR, 440, 1090, 320, 320);

      // Identificación
      ctx.textAlign = "center";
      ctx.fillStyle = "#00f5ff";
      ctx.font = "bold 27px Arial";
      ctx.fillText("CÓDIGO DE INGRESO", 600, 1470);

      ctx.fillStyle = "#ffffff";
      ctx.font = "24px Arial";
      ctx.fillText(ticket.codigo, 600, 1505);

      // Descarga JPG
      const enlace = document.createElement("a");

      enlace.download =
        "Ticket-Gabriel18-" + ticket.codigo + ".jpg";

      enlace.href = canvas.toDataURL("image/jpeg", 0.95);

      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();

      // WhatsApp del invitado
      let telefono = String(ticket.telefono || "").replace(/\D/g, "");

      if (telefono.startsWith("549")) {
        // Ya tiene formato internacional.
      } else if (telefono.startsWith("54")) {
        telefono = "549" + telefono.substring(2);
      } else {
        telefono = "549" + telefono;
      }

      const mensaje =
        "¡Hola! Confirmé mi asistencia al cumpleaños Gabriel 18. " +
        "Adjunto mi Ticket de ingreso. Código: " +
        ticket.codigo +
        ". ¡Nos vemos en la fiesta!";

      const enlaceWhatsApp =
        "https://wa.me/" +
        telefono +
        "?text=" +
        encodeURIComponent(mensaje);

      // Mostrar WhatsApp dentro del modal de confirmación
      const whatsappLink = $("modal-whatsapp-link");
      const whatsappContainer = $("modal-whatsapp-container");

      if (whatsappLink && whatsappContainer) {
        whatsappLink.href = enlaceWhatsApp;
        whatsappContainer.style.display = "block";
      }

    } catch (error) {
      console.error("Error al generar el ticket:", error);

      alert(
        "La confirmación se recibió, pero no se pudo generar el ticket. Contactá al organizador."
      );
    } finally {
      if (contenedorQR) {
        contenedorQR.remove();
      }
    }
  }

  /*
  ========================================
  TELÉFONO EN CASILLAS INDIVIDUALES
  ========================================
  */

  const casillasTelefono = document.querySelectorAll(".telefono-digito");
  const telefonoCompleto = $("telefono");
  const formularioTelefono = $("rsvp-form");

  function actualizarTelefono() {
    const digitos = Array.from(casillasTelefono)
      .map((casilla) => casilla.value)
      .join("");

    if (telefonoCompleto) {
      telefonoCompleto.value =
        digitos.length === 7 ? "261" + digitos : "";
    }
  }

  casillasTelefono.forEach((casilla, indice) => {
    casilla.addEventListener("input", () => {
      casilla.value = casilla.value.replace(/\D/g, "").slice(-1);

      if (casilla.value && indice < casillasTelefono.length - 1) {
        casillasTelefono[indice + 1].focus();
      }

      actualizarTelefono();
    });

    casilla.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !casilla.value && indice > 0) {
        casillasTelefono[indice - 1].focus();
      }

      if (e.key === "ArrowLeft" && indice > 0) {
        casillasTelefono[indice - 1].focus();
      }

      if (
        e.key === "ArrowRight" &&
        indice < casillasTelefono.length - 1
      ) {
        casillasTelefono[indice + 1].focus();
      }
    });

    casilla.addEventListener("paste", (e) => {
      e.preventDefault();

      const numeros = e.clipboardData
        .getData("text")
        .replace(/\D/g, "");

      const digitos = numeros.startsWith("261")
        ? numeros.slice(3)
        : numeros;

      digitos.slice(0, 7).split("").forEach((numero, i) => {
        if (casillasTelefono[i]) {
          casillasTelefono[i].value = numero;
        }
      });

      actualizarTelefono();

      const siguiente = Math.min(digitos.length, 6);
      casillasTelefono[siguiente].focus();
    });
  });

  formularioTelefono.addEventListener("submit", (e) => {
    actualizarTelefono();

    const asistencia = $("asistencia").value;

    if (
      asistencia === "Si" &&
      (!telefonoCompleto || telefonoCompleto.value.length !== 10)
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();

      alert(
        "Completá los 7 números de tu celular después del prefijo 261."
      );
    }
  }, true);

})();
