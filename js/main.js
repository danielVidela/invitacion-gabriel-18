(() => {
  "use strict";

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
    "https://raw.githubusercontent.com/danielVidela/tirada-18-a-os-de-Gabi-/main/sesion/IMG_9430.JPG",
    "https://raw.githubusercontent.com/danielVidela/tirada-18-a-os-de-Gabi-/main/sesion/IMG_9499.JPG"
  ];

  const firstPhoto = document.querySelector(".hero-photo");
  const nextPhoto = document.querySelector(".hero-photo-next");

  if (firstPhoto && nextPhoto && !reduceMotion) {
    let photoIndex = 0;

    heroPhotos.forEach((url) => {
      const img = new Image();
      img.src = url;
    });

    window.setInterval(() => {
      photoIndex = (photoIndex + 1) % heroPhotos.length;

      nextPhoto.style.backgroundImage = `url("${heroPhotos[photoIndex]}")`;
      nextPhoto.classList.add("is-active");

      window.setTimeout(() => {
        firstPhoto.style.backgroundImage = `url("${heroPhotos[photoIndex]}")`;
        nextPhoto.classList.remove("is-active");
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
      dateObj: new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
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

  if (data.horaTexto && $("event-time")) $("event-time").textContent = data.horaTexto;
  if (data.lugar && $("event-place")) $("event-place").textContent = data.lugar;
  if (data.direccion && $("event-address")) $("event-address").textContent = data.direccion;

  if ((data.lugar || data.direccion || data.horaTexto) && $("event-pending")) {
    $("event-pending").classList.add("is-hidden");
  }

  if (data.mapsUrl && $("maps-link")) {
    $("maps-link").href = data.mapsUrl;
    $("maps-link").classList.remove("is-hidden");
  }

  if (data.mapsEmbedUrl && $("map-frame")) {
    $("map-frame").src = data.mapsEmbedUrl.trim();
    if ($("map-frame-wrap")) $("map-frame-wrap").classList.remove("is-hidden");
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
            feedback.textContent = "No se pudo copiar automáticamente. Seleccioná el alias y copialo.";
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
  GOOGLE CALENDAR & .ICS + MODAL INVASIVO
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

    const now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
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

    const blob = new Blob([lines], { type: "text/calendar;charset=utf-8" });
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
      whenEl.textContent = data.horaTexto || "Sábado 6 de febrero de 2027 · 21:00 a 05:00 hs";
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
    const isValid = isRequired && field.value.trim() !== "" && field.checkValidity();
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

  if (iframe) {
    iframe.addEventListener("load", () => {
      if (!esperandoRespuesta || respuestaResuelta) return;
      window.setTimeout(() => {
        if (esperandoRespuesta && !respuestaResuelta) mostrarExito();
      }, 600);
    });
  }

  window.addEventListener("message", (event) => {
    if (!esperandoRespuesta || respuestaResuelta) return;
    if (!event.data || event.data.type !== "gabriel-rsvp") return;

    if (event.data.status === "success") {
      mostrarExito();
      return;
    }

    mostrarError(event.data.message);
  });
})();