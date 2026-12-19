(() => {
  "use strict";

  const data = window.INVITACION || {};
  const $ = (id) => document.getElementById(id);

  /*
  ========================================
  CONFIGURACIÓN GENERAL
  ========================================
  */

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

    // Precargar fotografías.
    heroPhotos.forEach((url) => {
      const img = new Image();
      img.src = url;
    });

    window.setInterval(() => {
      photoIndex = (photoIndex + 1) % heroPhotos.length;

      nextPhoto.style.backgroundImage =
        `url("${heroPhotos[photoIndex]}")`;

      nextPhoto.classList.add("is-active");

      window.setTimeout(() => {
        firstPhoto.style.backgroundImage =
          `url("${heroPhotos[photoIndex]}")`;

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

  if (data.fecha) {
    // Evitar errores de zona horaria con fechas YYYY-MM-DD.
    const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data.fecha);

    const date = dateParts
      ? new Date(
          Number(dateParts[1]),
          Number(dateParts[2]) - 1,
          Number(dateParts[3])
        )
      : new Date(data.fecha);

    if (!Number.isNaN(date.getTime())) {
      $("event-date").textContent =
        new Intl.DateTimeFormat("es-AR", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric"
        }).format(date);

      $("countdown").classList.remove("is-hidden");
      $("countdown-pending").classList.add("is-hidden");

      const updateCountdown = () => {
        const diff = date.getTime() - Date.now();

        if (diff <= 0) {
          $("countdown").innerHTML =
            "<p>¡Llegó el gran día!</p>";
          return;
        }

        const values = {
          days: Math.floor(diff / 86400000),
          hours: Math.floor((diff / 3600000) % 24),
          minutes: Math.floor((diff / 60000) % 60),
          seconds: Math.floor((diff / 1000) % 60)
        };

        Object.entries(values).forEach(([id, value]) => {
          $(id).textContent = String(value).padStart(2, "0");
        });
      };

      updateCountdown();
      window.setInterval(updateCountdown, 1000);
    }
  }

  /*
  ========================================
  INFORMACIÓN DEL EVENTO
  ========================================
  */

  if (data.horaTexto) {
    $("event-time").textContent = data.horaTexto;
  }

  if (data.lugar) {
    $("event-place").textContent = data.lugar;
  }

  if (data.direccion) {
    $("event-address").textContent = data.direccion;
  }

  if (data.lugar || data.direccion || data.horaTexto) {
    $("event-pending").classList.add("is-hidden");
  }

  /*
  ========================================
  GOOGLE MAPS
  ========================================
  */

  if (data.mapsUrl) {
    $("maps-link").href = data.mapsUrl;
    $("maps-link").classList.remove("is-hidden");
  }

  if (data.mapsEmbedUrl) {
    $("map-frame").src = data.mapsEmbedUrl;
    $("map-frame-wrap").classList.remove("is-hidden");
  }

  /*
  ========================================
  ALIAS PARA REGALOS
  ========================================
  */

  if (data.aliasRegalo) {
    $("gift-alias").textContent = data.aliasRegalo;
    $("gift-card").classList.remove("is-hidden");
    $("gift-pending").classList.add("is-hidden");

    $("copy-alias").addEventListener("click", async () => {
      const feedback = $("copy-feedback");

      try {
        await navigator.clipboard.writeText(data.aliasRegalo);
        feedback.textContent = "¡Alias copiado!";
      } catch (error) {
        feedback.textContent =
          "No se pudo copiar automáticamente. Seleccioná el alias y copialo.";
      }
    });
  }

  /*
  ========================================
  ÁLBUM DE FOTOGRAFÍAS
  ========================================
  */

  if (data.albumUrl) {
    $("gallery-link").href = data.albumUrl;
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

  const card =
    $("rsvp-card") || form.closest(".rsvp-card");

  const iframe = $("submit-frame");

  let responseTimer = null;
  let esperandoRespuesta = false;
  let respuestaResuelta = false;

  const originalButtonHTML = submitButton.innerHTML;

  if (data.appsScriptUrl) {
    form.action = data.appsScriptUrl;
  }

  /*
  ========================================
  VALIDACIÓN VISUAL
  ========================================
  */

  const validateField = (field) => {
    if (!field) return;

    const group = field.closest(".form-group");
    if (!group) return;

    const isRequired = !field.disabled && field.required;

    const isValid =
      isRequired &&
      field.value.trim() !== "" &&
      field.checkValidity();

    group.classList.toggle("is-valid", isValid);
  };

  const refreshValidation = () => {
    [
      $("nombre"),
      $("asistencia"),
      $("cantidad")
    ].forEach(validateField);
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

  /*
  ========================================
  ACOMPAÑANTES
  ========================================
  */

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

  /*
  ========================================
  RESTAURAR BOTÓN
  ========================================
  */

  const restoreButton = () => {
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonHTML;

    if (card) {
      card.classList.remove("is-sending");
    }
  };

  /*
  ========================================
  CREAR ENLACE GOOGLE CALENDAR
  ========================================
  */

  const crearEnlaceCalendar = () => {
    if (!data.fecha) return null;

    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data.fecha);

    if (!partes) return null;

    const anio = Number(partes[1]);
    const mes = Number(partes[2]);
    const dia = Number(partes[3]);

    const fechaInicio = new Date(anio, mes - 1, dia);
    const fechaFin = new Date(anio, mes - 1, dia + 1);

    const formatoFecha = (fecha) => {
      const a = fecha.getFullYear();
      const m = String(fecha.getMonth() + 1).padStart(2, "0");
      const d = String(fecha.getDate()).padStart(2, "0");

      return `${a}${m}${d}`;
    };

    const inicio = `${formatoFecha(fechaInicio)}T210000`;
    const fin = `${formatoFecha(fechaFin)}T050000`;

    const ubicacion = [
      data.lugar,
      data.direccion
    ].filter(Boolean).join(", ");

    const parametros = new URLSearchParams({
      action: "TEMPLATE",
      text: "Cumpleaños de 18 de Gabriel 🎉",
      dates: `${inicio}/${fin}`,
      ctz: "America/Argentina/Mendoza",
      details:
        "¡Estás invitado a celebrar los 18 años de Gabriel! ¡Te esperamos!",
      location: ubicacion
    });

    return (
      "https://calendar.google.com/calendar/render?" +
      parametros.toString()
    );
  };

  /*
  ========================================
  MOSTRAR RESULTADO
  ========================================
  */

  const mostrarExito = () => {
    if (respuestaResuelta) return;
    respuestaResuelta = true;
    esperandoRespuesta = false;

    clearTimeout(responseTimer);
    restoreButton();

    if (card) {
      card.classList.add("is-success");
    }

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
      enlace.textContent =
        "📅 Agregar cumpleaños a Google Calendar";

      feedback.appendChild(enlace);
    }

    form.reset();
    updateAttendance();
    refreshValidation();
  };

  const mostrarError = (texto) => {
    if (respuestaResuelta) return;
    respuestaResuelta = true;
    esperandoRespuesta = false;

    clearTimeout(responseTimer);
    restoreButton();

    feedback.className = "rsvp-feedback error";
    feedback.textContent =
      texto ||
      "No pudimos registrar tu respuesta. Por favor, intentá nuevamente.";
  };

  /*
  ========================================
  ENVIAR FORMULARIO
  ========================================
  */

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
  RESPALDO POR CARGA DEL IFRAME
  ========================================
  */

  if (iframe) {
    iframe.addEventListener("load", () => {
      if (!esperandoRespuesta || respuestaResuelta) return;

      window.setTimeout(() => {
        if (esperandoRespuesta && !respuestaResuelta) {
          mostrarExito();
        }
      }, 600);
    });
  }

  /*
  ========================================
  RESPUESTA DE GOOGLE APPS SCRIPT
  ========================================
  */

  window.addEventListener("message", (event) => {
    if (!esperandoRespuesta || respuestaResuelta) return;
    if (!event.data || event.data.type !== "gabriel-rsvp") {
      return;
    }

    if (event.data.status === "success") {
      mostrarExito();
      return;
    }

    mostrarError(event.data.message);
  });

})();