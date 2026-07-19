/**
 * Clínica Nova — main.js
 * IIFE de entrada. Toda la interacción del sitio, incluido el simulador
 * de turnos paso a paso, vive acá. No hay backend: la disponibilidad se
 * calcula en el navegador a partir de las reglas de js/data.js.
 */
(function () {
  "use strict";

  var DATA = window.__CLINICA__ || {};
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  var WEEKDAYS_SHORT = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  var MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function dateKey(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function sameDay(a, b) { return dateKey(a) === dateKey(b); }
  function startOfDay(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function minutesToHHMM(mins) { return pad2(Math.floor(mins / 60)) + ":" + pad2(mins % 60); }
  function hhmmToMinutes(hhmm) { var p = hhmm.split(":"); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); }

  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; }
    return Math.abs(h);
  }

  // ------------------------------------------------------------
  // Reservas ya confirmadas en esta sesión / navegador (localStorage)
  // ------------------------------------------------------------
  var STORAGE_KEY = "clinicaNovaBookings";
  function getStoredBookings() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  }
  function storeBooking(b) {
    try {
      var list = getStoredBookings();
      list.push(b);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) { /* localStorage no disponible — no bloquea el flujo */ }
  }
  function isBookedByUser(proId, dateStr, time) {
    return getStoredBookings().some(function (b) {
      return b.proId === proId && b.date === dateStr && b.time === time;
    });
  }

  // ------------------------------------------------------------
  // Disponibilidad: slots del día para un profesional puntual
  // ------------------------------------------------------------
  function daySlotsForProfessional(pro, dateObj) {
    var bh = DATA.clinic.businessHours;
    var weekday = dateObj.getDay();
    if (bh.openDays.indexOf(weekday) === -1) return [];
    if (pro.workingDays.indexOf(weekday) === -1) return [];

    var isSaturday = weekday === 6;
    var ranges = isSaturday
      ? [[hhmmToMinutes(bh.saturdayStart), hhmmToMinutes(bh.saturdayEnd)]]
      : [[hhmmToMinutes(bh.weekdayStart), hhmmToMinutes(bh.weekdayLunchStart)],
         [hhmmToMinutes(bh.weekdayLunchEnd), hhmmToMinutes(bh.weekdayEnd)]];

    var slots = [];
    var dk = dateKey(dateObj);
    ranges.forEach(function (r) {
      for (var m = r[0]; m < r[1]; m += bh.slotMinutes) {
        var time = minutesToHHMM(m);
        var seed = hashStr(dk + "|" + pro.id + "|" + time);
        var occupied = (seed % 100) < 34; // ~34% de turnos ya tomados (mock)
        if (isBookedByUser(pro.id, dk, time)) occupied = true;
        slots.push({ time: time, free: !occupied, proId: pro.id });
      }
    });
    return slots;
  }

  // Combina disponibilidad de varios profesionales elegibles (modo "cualquiera")
  function dayAvailability(treatment, professionalId, dateObj) {
    var pros = DATA.professionals.filter(function (p) {
      return treatment.professionalIds.indexOf(p.id) !== -1 &&
        (professionalId === "any" || p.id === professionalId);
    });
    var byTime = {};
    pros.forEach(function (pro) {
      daySlotsForProfessional(pro, dateObj).forEach(function (s) {
        if (!byTime[s.time]) byTime[s.time] = { time: s.time, free: false, proId: null };
        if (s.free && !byTime[s.time].free) { byTime[s.time].free = true; byTime[s.time].proId = s.proId; }
      });
    });
    return Object.keys(byTime).sort().map(function (t) { return byTime[t]; });
  }

  function dayHasFreeSlot(treatment, professionalId, dateObj) {
    return dayAvailability(treatment, professionalId, dateObj).some(function (s) { return s.free; });
  }

  // ------------------------------------------------------------
  // Nav
  // ------------------------------------------------------------
  function initNav() {
    var nav = $(".nav");
    if (!nav) return;
    var onScroll = function () {
      if (scrollY > 40) nav.classList.add("is-scrolled");
      else nav.classList.remove("is-scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var toggle = $("[data-nav-toggle]");
    var mobileNav = $("[data-mobile-nav]");
    if (!toggle || !mobileNav) return;
    function closeMenu() {
      mobileNav.classList.remove("is-open");
      mobileNav.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
    }
    function openMenu() {
      mobileNav.classList.add("is-open");
      mobileNav.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
    }
    toggle.addEventListener("click", function () {
      var isOpen = mobileNav.classList.contains("is-open");
      if (isOpen) closeMenu(); else openMenu();
    });
    $$(".mobile-nav-link, .mobile-nav-cta", mobileNav).forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  // ------------------------------------------------------------
  // Reveals
  // ------------------------------------------------------------
  function initReveals() {
    var els = $$("[data-reveal]");
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-revealed");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    els.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      $$("[data-reveal]:not(.is-revealed)").forEach(function (el) {
        if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-revealed");
      });
    }, 6000);
  }

  // ------------------------------------------------------------
  // Tilt (sutil, solo con mouse fino)
  // ------------------------------------------------------------
  function initTilt() {
    if (!fineHover) return;
    $$("[data-tilt]").forEach(function (card) {
      var MAX = 5, tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      card.classList.add("has-tilt");
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tx = -py * MAX; ty = px * MAX;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      card.addEventListener("mouseleave", function () {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      function loop() {
        cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
        card.style.setProperty("--rx", cx.toFixed(2) + "deg");
        card.style.setProperty("--ry", cy.toFixed(2) + "deg");
        raf = (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) ? requestAnimationFrame(loop) : null;
      }
    });
  }

  // ------------------------------------------------------------
  // Magnetic (sutil, solo CTA principal)
  // ------------------------------------------------------------
  function initMagnetic() {
    if (!fineHover) return;
    $$("[data-magnetic]").forEach(function (el) {
      var strength = parseFloat(el.dataset.magneticStrength || "0.25");
      var inner = document.createElement("span");
      inner.className = "magnetic-inner";
      while (el.firstChild) inner.appendChild(el.firstChild);
      el.appendChild(inner);
      el.classList.add("has-magnetic");
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        tx = ((e.clientX - r.left) - r.width / 2) * strength;
        ty = ((e.clientY - r.top) - r.height / 2) * strength;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      el.addEventListener("mouseleave", function () {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      function loop() {
        cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
        inner.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
        raf = (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) ? requestAnimationFrame(loop) : null;
      }
    });
  }

  // ------------------------------------------------------------
  // Count-up de estadísticas del hero
  // ------------------------------------------------------------
  function initCountUp() {
    $$("[data-count-to]").forEach(function (el) {
      var target = parseFloat(el.dataset.countTo);
      var trigger = function () {
        if (window.gsap) {
          var obj = { v: 0 };
          gsap.to(obj, {
            v: target, duration: 1.5, ease: "power2.out",
            onUpdate: function () { el.textContent = Math.round(obj.v).toLocaleString("es-AR"); }
          });
        } else {
          el.textContent = target.toLocaleString("es-AR");
        }
      };
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { trigger(); io.unobserve(e.target); } });
      }, { threshold: 0.4 });
      io.observe(el);
    });
  }

  // ------------------------------------------------------------
  // Antes / Después — slider comparador
  // ------------------------------------------------------------
  function initBeforeAfter() {
    $$("[data-ba]").forEach(function (slider) {
      var range = $(".ba-range", slider);
      if (!range) return;
      function setPos(pct) {
        pct = Math.max(0, Math.min(100, pct));
        slider.style.setProperty("--pos", pct + "%");
        range.value = pct;
        slider.setAttribute("aria-valuenow", Math.round(pct));
      }
      function fromClientX(clientX) {
        var r = slider.getBoundingClientRect();
        setPos(((clientX - r.left) / r.width) * 100);
      }
      range.addEventListener("input", function () { setPos(parseFloat(range.value)); });

      var dragging = false;
      slider.addEventListener("pointerdown", function (e) {
        dragging = true;
        try { slider.setPointerCapture(e.pointerId); } catch (err) {}
        fromClientX(e.clientX);
      });
      slider.addEventListener("pointermove", function (e) { if (dragging) fromClientX(e.clientX); });
      slider.addEventListener("pointerup", function () { dragging = false; });
      slider.addEventListener("pointercancel", function () { dragging = false; });
      slider.addEventListener("keydown", function (e) {
        var pct = parseFloat(range.value);
        if (e.key === "ArrowLeft") { setPos(pct - 5); e.preventDefault(); }
        if (e.key === "ArrowRight") { setPos(pct + 5); e.preventDefault(); }
      });
    });
  }

  // ------------------------------------------------------------
  // Footer — año actual
  // ------------------------------------------------------------
  function initFooterYear() {
    var el = $("[data-current-year]");
    if (el) el.textContent = new Date().getFullYear();
  }

  // ==============================================================
  // WIZARD DE TURNOS
  // ==============================================================
  var ICONS = {
    tooth: "icon-tooth", "tooth-shine": "icon-sparkle", smile: "icon-sparkle",
    braces: "icon-braces", root: "icon-root", face: "icon-face",
    droplet: "icon-droplet", leaf: "icon-leaf", wave: "icon-wave"
  };
  var STEP_NAMES = [
    "Elegí tu tratamiento", "Elegí tu profesional",
    "Elegí fecha y horario", "Confirmá tus datos", "¡Listo!"
  ];

  function initWizard() {
    var root = $("[data-wizard]");
    if (!root || !DATA.treatments) return;

    var state = {
      step: 1,
      category: "todos",
      treatmentId: null,
      professionalId: "any",
      calendarMonth: startOfDay(new Date()),
      date: null,        // "YYYY-MM-DD"
      time: null,
      assignedProId: null
    };

    var today = startOfDay(new Date());
    var maxMonthsAhead = 2;

    var els = {
      stepCurrent: $("[data-wizard-step-current]", root),
      stepName: $("[data-wizard-step-name]", root),
      progressFill: $("[data-wizard-progress-fill]", root),
      dots: $$("[data-dot]", root),
      catTabs: $$("[data-cat]", root),
      treatGrid: $("[data-wizard-treatments]", root),
      proGrid: $("[data-wizard-professionals]", root),
      calLabel: $("[data-wizard-cal-label]", root),
      calGrid: $("[data-wizard-cal-grid]", root),
      calPrev: $("[data-wizard-cal-prev]", root),
      calNext: $("[data-wizard-cal-next]", root),
      slotsWrap: $("[data-wizard-slots-wrap]", root),
      slotsLabel: $("[data-wizard-slots-label]", root),
      slotsGrid: $("[data-wizard-slots]", root),
      summary: $("[data-wizard-summary]", root),
      form: $("[data-wizard-form]", root),
      successCard: $("[data-wizard-success-card]", root),
      icsLink: $("[data-wizard-ics]", root),
      waLink: $("[data-wizard-whatsapp]", root),
      resetBtn: $("[data-wizard-reset]", root),
      backBtn: $("[data-wizard-back]", root),
      nextBtn: $("[data-wizard-next]", root)
    };

    function getTreatment() {
      return DATA.treatments.find(function (t) { return t.id === state.treatmentId; }) || null;
    }
    function getProfessional(id) {
      return DATA.professionals.find(function (p) { return p.id === id; }) || null;
    }

    // -------------------- Paso 1: tratamiento --------------------
    function renderTreatments() {
      var list = DATA.treatments.filter(function (t) {
        return state.category === "todos" || t.category === state.category;
      });
      els.treatGrid.innerHTML = list.map(function (t) {
        var selected = t.id === state.treatmentId;
        return (
          '<button type="button" class="wizard-treat-card' + (selected ? " is-selected" : "") + '" data-treat-id="' + t.id + '">' +
            '<span class="wt-icon"><svg width="20" height="20" aria-hidden="true"><use href="#' + (ICONS[t.icon] || "icon-tooth") + '"></use></svg></span>' +
            '<span class="wt-body"><h4>' + escHTML(t.name) + "</h4>" +
              '<span class="wt-meta"><svg width="12" height="12" aria-hidden="true"><use href="#icon-clock"></use></svg>' + t.duration + " min</span>" +
            "</span>" +
            '<span class="wt-check"><svg width="13" height="13" aria-hidden="true"><use href="#icon-check"></use></svg></span>' +
          "</button>"
        );
      }).join("");

      $$("[data-treat-id]", els.treatGrid).forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.dataset.treatId;
          if (id !== state.treatmentId) {
            state.treatmentId = id;
            state.professionalId = "any";
            state.date = null; state.time = null; state.assignedProId = null;
          }
          renderTreatments();
          updateNextState();
        });
      });
    }

    els.catTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        els.catTabs.forEach(function (t) { t.classList.remove("is-active"); });
        tab.classList.add("is-active");
        state.category = tab.dataset.cat;
        renderTreatments();
      });
    });

    // -------------------- Paso 2: profesional --------------------
    function renderProfessionals() {
      var treatment = getTreatment();
      if (!treatment) { els.proGrid.innerHTML = ""; return; }
      var pros = DATA.professionals.filter(function (p) {
        return treatment.professionalIds.indexOf(p.id) !== -1;
      });

      var anySelected = state.professionalId === "any";
      var html = '<button type="button" class="wizard-pro-card' + (anySelected ? " is-selected" : "") + '" data-pro-id="any">' +
        '<span class="wp-avatar" style="background:linear-gradient(135deg, var(--sage), var(--slate))"><svg width="18" height="18" aria-hidden="true"><use href="#icon-shield"></use></svg></span>' +
        '<span class="wp-body"><h4>Cualquiera disponible</h4><span class="wp-meta">Te asignamos el primer profesional libre en tu horario</span></span>' +
        '<span class="wp-check"><svg width="13" height="13" aria-hidden="true"><use href="#icon-check"></use></svg></span>' +
      "</button>";

      html += pros.map(function (p) {
        var selected = p.id === state.professionalId;
        return (
          '<button type="button" class="wizard-pro-card' + (selected ? " is-selected" : "") + '" data-pro-id="' + p.id + '">' +
            '<span class="wp-avatar team-avatar-' + p.accent + '">' +
              (p.photo ? '<img src="' + escHTML(p.photo) + '" alt="" loading="lazy" decoding="async">' : escHTML(p.initials)) +
            "</span>" +
            '<span class="wp-body"><h4>' + escHTML(p.name) + '</h4><span class="wp-meta">' + escHTML(p.specialty) + "</span></span>" +
            '<span class="wp-check"><svg width="13" height="13" aria-hidden="true"><use href="#icon-check"></use></svg></span>' +
          "</button>"
        );
      }).join("");

      els.proGrid.innerHTML = html;
      $$("[data-pro-id]", els.proGrid).forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.dataset.proId;
          if (id !== state.professionalId) {
            state.professionalId = id;
            state.date = null; state.time = null; state.assignedProId = null;
          }
          renderProfessionals();
          updateNextState();
        });
      });
    }

    // -------------------- Paso 3: calendario + horarios --------------------
    function renderCalendar() {
      var treatment = getTreatment();
      var year = state.calendarMonth.getFullYear();
      var month = state.calendarMonth.getMonth();
      els.calLabel.textContent = MONTHS[month] + " de " + year;

      var firstOfMonth = new Date(year, month, 1);
      var startWeekday = firstOfMonth.getDay();
      var daysInMonth = new Date(year, month + 1, 0).getDate();

      var maxMonth = new Date(today.getFullYear(), today.getMonth() + maxMonthsAhead, 1);
      var minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      els.calPrev.disabled = state.calendarMonth <= minMonth;
      els.calNext.disabled = state.calendarMonth >= maxMonth;

      var cells = [];
      for (var i = 0; i < startWeekday; i++) cells.push('<span class="cal-day is-empty"></span>');

      for (var day = 1; day <= daysInMonth; day++) {
        var d = new Date(year, month, day);
        var dk = dateKey(d);
        var classes = ["cal-day"];
        var disabled = d < today;
        if (!disabled && treatment) {
          if (!dayHasFreeSlot(treatment, state.professionalId, d)) disabled = true;
        }
        if (disabled) classes.push("is-disabled");
        else classes.push("has-slots");
        if (sameDay(d, today)) classes.push("is-today");
        if (state.date === dk) classes.push("is-selected");
        cells.push(
          '<button type="button" class="' + classes.join(" ") + '" data-day="' + dk + '"' +
          (disabled ? " disabled" : "") + " aria-label=\"" + day + " de " + MONTHS[month] + "\">" + day + "</button>"
        );
      }
      els.calGrid.innerHTML = cells.join("");

      $$(".cal-day[data-day]", els.calGrid).forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.date = btn.dataset.day;
          state.time = null; state.assignedProId = null;
          renderCalendar();
          renderSlots();
          updateNextState();
        });
      });
    }

    function renderSlots() {
      var treatment = getTreatment();
      if (!treatment || !state.date) { els.slotsWrap.hidden = true; return; }
      var d = new Date(state.date + "T00:00:00");
      var slots = dayAvailability(treatment, state.professionalId, d);
      if (!slots.length) { els.slotsWrap.hidden = true; return; }

      els.slotsWrap.hidden = false;
      els.slotsLabel.textContent = "Horarios disponibles — " + d.getDate() + " de " + MONTHS[d.getMonth()];
      els.slotsGrid.innerHTML = slots.map(function (s) {
        var cls = ["slot-btn"];
        if (!s.free) cls.push("is-booked");
        if (state.time === s.time) cls.push("is-selected");
        return '<button type="button" class="' + cls.join(" ") + '" data-time="' + s.time + '" data-pro="' + (s.proId || "") + '"' +
          (!s.free ? " disabled" : "") + ">" + s.time + "</button>";
      }).join("");

      $$(".slot-btn:not(.is-booked)", els.slotsGrid).forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.time = btn.dataset.time;
          state.assignedProId = btn.dataset.pro || null;
          renderSlots();
          updateNextState();
        });
      });
    }

    els.calPrev.addEventListener("click", function () {
      state.calendarMonth = new Date(state.calendarMonth.getFullYear(), state.calendarMonth.getMonth() - 1, 1);
      renderCalendar();
    });
    els.calNext.addEventListener("click", function () {
      state.calendarMonth = new Date(state.calendarMonth.getFullYear(), state.calendarMonth.getMonth() + 1, 1);
      renderCalendar();
    });

    // -------------------- Paso 4: resumen + formulario --------------------
    function formatDateLong(dk) {
      var d = new Date(dk + "T00:00:00");
      return WEEKDAYS_SHORT[d.getDay()] + " " + d.getDate() + " de " + MONTHS[d.getMonth()] + " de " + d.getFullYear();
    }

    function renderSummary() {
      var treatment = getTreatment();
      if (!treatment) return;
      var proForDisplay = state.professionalId === "any"
        ? (getProfessional(state.assignedProId) || null)
        : getProfessional(state.professionalId);
      var proLabel = proForDisplay ? proForDisplay.name : "Primer profesional disponible";

      var rows = [
        ["icon-tooth", "Tratamiento", treatment.name + " · " + treatment.duration + " min"],
        ["icon-shield", "Profesional", proLabel],
        ["icon-calendar", "Fecha", state.date ? formatDateLong(state.date) : "—"],
        ["icon-clock", "Horario", state.time || "—"]
      ];
      els.summary.innerHTML = rows.map(function (r) {
        return '<div class="wizard-summary-row"><svg width="18" height="18" aria-hidden="true"><use href="#' + r[0] + '"></use></svg>' +
          '<span><span class="label">' + r[1] + '</span><br><span class="value">' + escHTML(r[2]) + "</span></span></div>";
      }).join("");
    }

    // -------------------- Paso 5: éxito --------------------
    function buildGoogleCalendarUrl(booking) {
      var start = new Date(booking.date + "T" + booking.time + ":00");
      var end = new Date(start.getTime() + booking.duration * 60000);
      // Argentina = UTC-3 todo el año, sin horario de verano
      function toUTCStamp(d) {
        var utc = new Date(d.getTime() + 3 * 60 * 60000);
        return utc.getFullYear() + pad2(utc.getMonth() + 1) + pad2(utc.getDate()) + "T" + pad2(utc.getHours()) + pad2(utc.getMinutes()) + "00Z";
      }
      var params = new URLSearchParams({
        action: "TEMPLATE",
        text: "Turno Clínica Nova — " + booking.treatmentName,
        dates: toUTCStamp(start) + "/" + toUTCStamp(end),
        details: "Profesional: " + booking.proName + ". Paciente: " + booking.patientName + ". Reservado desde clinicanova.com.ar",
        location: DATA.clinic.addressFull
      });
      return "https://calendar.google.com/calendar/render?" + params.toString();
    }

    function buildWhatsappUrl(booking) {
      var text = "Hola Clínica Nova! Quiero confirmar mi turno:\n" +
        "• Tratamiento: " + booking.treatmentName + "\n" +
        "• Profesional: " + booking.proName + "\n" +
        "• Fecha: " + formatDateLong(booking.date) + "\n" +
        "• Hora: " + booking.time + "\n" +
        "• Nombre: " + booking.patientName + "\n" +
        "• Teléfono: " + booking.patientPhone;
      return "https://wa.me/" + DATA.clinic.whatsapp + "?text=" + encodeURIComponent(text);
    }

    function confirmBooking() {
      var treatment = getTreatment();
      var finalProId = state.professionalId === "any" ? state.assignedProId : state.professionalId;
      var pro = getProfessional(finalProId);
      var fd = new FormData(els.form);

      var booking = {
        treatmentName: treatment.name,
        duration: treatment.duration,
        proId: finalProId,
        proName: pro ? pro.name : "Primer profesional disponible",
        date: state.date,
        time: state.time,
        patientName: (fd.get("nombre") || "").toString().trim(),
        patientPhone: (fd.get("telefono") || "").toString().trim(),
        patientEmail: (fd.get("email") || "").toString().trim(),
        obraSocial: (fd.get("obraSocial") || "").toString().trim()
      };

      if (finalProId) storeBooking({ proId: finalProId, date: state.date, time: state.time });

      var firstName = booking.patientName.split(/\s+/)[0] || "";
      els.successCard.innerHTML =
        '<div class="row"><span>Paciente</span><span>' + escHTML(booking.patientName) + "</span></div>" +
        '<div class="row"><span>Tratamiento</span><span>' + escHTML(booking.treatmentName) + "</span></div>" +
        '<div class="row"><span>Profesional</span><span>' + escHTML(booking.proName) + "</span></div>" +
        '<div class="row"><span>Fecha</span><span>' + escHTML(formatDateLong(booking.date)) + "</span></div>" +
        '<div class="row"><span>Hora</span><span>' + escHTML(booking.time) + "</span></div>" +
        (booking.obraSocial ? '<div class="row"><span>Obra social</span><span>' + escHTML(booking.obraSocial) + "</span></div>" : "");

      $(".wizard-success > p", root).textContent = firstName
        ? firstName + ", te enviamos la confirmación a tu email. Guardá los datos de tu turno:"
        : "Te enviamos la confirmación a tu email. Guardá los datos de tu turno:";

      els.icsLink.href = buildGoogleCalendarUrl(booking);
      els.icsLink.target = "_blank";
      els.icsLink.rel = "noopener";
      els.icsLink.removeAttribute("download");

      els.waLink.href = buildWhatsappUrl(booking);
    }

    els.resetBtn.addEventListener("click", function () {
      state.treatmentId = null;
      state.professionalId = "any";
      state.date = null; state.time = null; state.assignedProId = null;
      state.calendarMonth = startOfDay(new Date());
      els.form.reset();
      renderTreatments();
      goToStep(1);
    });

    // -------------------- Navegación entre pasos --------------------
    function updateNextState() {
      var enabled = false;
      if (state.step === 1) enabled = !!state.treatmentId;
      else if (state.step === 2) enabled = true;
      else if (state.step === 3) enabled = !!(state.date && state.time);
      else if (state.step === 4) enabled = true;
      els.nextBtn.disabled = !enabled;
    }

    function goToStep(n) {
      state.step = n;
      root.dataset.currentStep = String(n);
      $$(".wizard-step", root).forEach(function (s) {
        s.classList.toggle("is-active", parseInt(s.dataset.step, 10) === n);
      });

      els.stepCurrent.textContent = n;
      els.stepName.textContent = STEP_NAMES[n - 1];
      els.progressFill.style.width = (n / 5 * 100) + "%";
      els.dots.forEach(function (dot) {
        var idx = parseInt(dot.dataset.dot, 10);
        dot.classList.toggle("is-active", idx === n);
        dot.classList.toggle("is-done", idx < n);
      });

      els.backBtn.hidden = n === 1 || n === 5;
      els.nextBtn.hidden = n === 5;
      els.nextBtn.textContent = n === 4 ? "Confirmar turno" : "Continuar";

      if (n === 2) renderProfessionals();
      if (n === 3) { renderCalendar(); renderSlots(); }
      if (n === 4) renderSummary();

      updateNextState();
    }

    els.backBtn.addEventListener("click", function () {
      if (state.step > 1) goToStep(state.step - 1);
    });

    els.nextBtn.addEventListener("click", function () {
      if (els.nextBtn.disabled) return;
      if (state.step === 4) {
        if (!els.form.reportValidity()) return;
        confirmBooking();
        goToStep(5);
        return;
      }
      if (state.step < 5) goToStep(state.step + 1);
    });

    // -------------------- Deep-link desde tarjetas de tratamiento --------------------
    $$("[data-book-treatment]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.dataset.bookTreatment;
        state.treatmentId = id;
        state.professionalId = "any";
        state.date = null; state.time = null; state.assignedProId = null;
        renderTreatments();
        goToStep(1);
        var turnos = $("#turnos");
        if (turnos) {
          var y = turnos.getBoundingClientRect().top + scrollY - 84;
          window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
        }
      });
    });

    renderTreatments();
    goToStep(1);
  }

  // ------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------
  function boot() {
    safe(initNav, "initNav");
    safe(initReveals, "initReveals");
    safe(initTilt, "initTilt");
    safe(initMagnetic, "initMagnetic");
    safe(initCountUp, "initCountUp");
    safe(initBeforeAfter, "initBeforeAfter");
    safe(initFooterYear, "initFooterYear");
    safe(initWizard, "initWizard");

    if (window.gsap && window.ScrollTrigger) {
      try { gsap.registerPlugin(ScrollTrigger); } catch (e) {}
    }
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
