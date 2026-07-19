"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import {
  categories,
  clinic,
  getProfessional,
  getTreatment,
  professionals,
  treatments,
  type CategoryId,
} from "../lib/data";
import {
  MONTHS,
  dateKey,
  dayAvailability,
  dayHasFreeSlot,
  formatDateLong,
  sameDay,
  startOfDay,
  storeBooking,
} from "../lib/availability";
import { Icon, type IconName } from "./Icon";
import { Reveal } from "./Reveal";
import { useBooking } from "./BookingContext";

const STEP_NAMES = [
  "Elegí tu tratamiento",
  "Elegí tu profesional",
  "Elegí fecha y horario",
  "Confirmá tus datos",
  "¡Listo!",
];

const MAX_MONTHS_AHEAD = 2;

interface PatientForm {
  nombre: string;
  telefono: string;
  email: string;
  obraSocial: string;
}

interface ConfirmedBooking {
  treatmentName: string;
  duration: number;
  proName: string;
  date: string;
  time: string;
  patientName: string;
  patientPhone: string;
  obraSocial: string;
}

function buildGoogleCalendarUrl(b: ConfirmedBooking): string {
  const start = new Date(`${b.date}T${b.time}:00`);
  const end = new Date(start.getTime() + b.duration * 60000);
  // Argentina = UTC-3 todo el año, sin horario de verano
  const toUTCStamp = (d: Date) => {
    const utc = new Date(d.getTime() + 3 * 60 * 60000);
    const p = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    return `${utc.getFullYear()}${p(utc.getMonth() + 1)}${p(utc.getDate())}T${p(utc.getHours())}${p(utc.getMinutes())}00Z`;
  };
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Turno Clínica Nova — ${b.treatmentName}`,
    dates: `${toUTCStamp(start)}/${toUTCStamp(end)}`,
    details: `Profesional: ${b.proName}. Paciente: ${b.patientName}. Reservado desde clinicanova.com.ar`,
    location: clinic.addressFull,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function buildWhatsappUrl(b: ConfirmedBooking): string {
  const text =
    `Hola Clínica Nova! Quiero confirmar mi turno:\n` +
    `• Tratamiento: ${b.treatmentName}\n` +
    `• Profesional: ${b.proName}\n` +
    `• Fecha: ${formatDateLong(b.date)}\n` +
    `• Hora: ${b.time}\n` +
    `• Nombre: ${b.patientName}\n` +
    `• Teléfono: ${b.patientPhone}`;
  return `https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function BookingWizard() {
  const { request } = useBooking();
  const wizardRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<"todos" | CategoryId>("todos");
  const [treatmentId, setTreatmentId] = useState<string | null>(null);
  const [professionalId, setProfessionalId] = useState<string>("any");
  const [calendarMonth, setCalendarMonth] = useState(() => startOfDay(new Date()));
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [assignedProId, setAssignedProId] = useState<string | null>(null);
  const [form, setForm] = useState<PatientForm>({ nombre: "", telefono: "", email: "", obraSocial: "" });
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const today = useMemo(() => startOfDay(new Date()), []);
  const treatment = treatmentId ? getTreatment(treatmentId) : undefined;

  // Deep-link desde las tarjetas de tratamiento (sección "Tratamientos"): ajustamos el
  // estado durante el render (patrón recomendado por React para "derivar" un cambio de
  // prop/contexto) y dejamos el scroll — un efecto real sobre el DOM — en un useEffect aparte.
  const [lastHandledNonce, setLastHandledNonce] = useState<number | null>(null);
  if (request && request.nonce !== lastHandledNonce) {
    setLastHandledNonce(request.nonce);
    setTreatmentId(request.treatmentId);
    setProfessionalId("any");
    setDate(null);
    setTime(null);
    setAssignedProId(null);
    setStep(1);
  }

  useEffect(() => {
    if (!request) return;
    const el = wizardRef.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 84;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  }, [request]);

  function selectTreatment(id: string) {
    if (id !== treatmentId) {
      setTreatmentId(id);
      setProfessionalId("any");
      setDate(null);
      setTime(null);
      setAssignedProId(null);
    }
  }

  function selectProfessional(id: string) {
    if (id !== professionalId) {
      setProfessionalId(id);
      setDate(null);
      setTime(null);
      setAssignedProId(null);
    }
  }

  function selectDay(dk: string) {
    setDate(dk);
    setTime(null);
    setAssignedProId(null);
  }

  function selectSlot(t: string, proId: string | null) {
    setTime(t);
    setAssignedProId(proId);
  }

  function resetWizard() {
    setTreatmentId(null);
    setProfessionalId("any");
    setDate(null);
    setTime(null);
    setAssignedProId(null);
    setCalendarMonth(startOfDay(new Date()));
    setForm({ nombre: "", telefono: "", email: "", obraSocial: "" });
    setConfirmed(null);
    setStep(1);
  }

  function handleConfirm() {
    if (!formRef.current?.reportValidity() || !treatment || !date || !time) return;

    const finalProId = professionalId === "any" ? assignedProId : professionalId;
    const pro = finalProId ? getProfessional(finalProId) : undefined;

    const booking: ConfirmedBooking = {
      treatmentName: treatment.name,
      duration: treatment.duration,
      proName: pro ? pro.name : "Primer profesional disponible",
      date,
      time,
      patientName: form.nombre.trim(),
      patientPhone: form.telefono.trim(),
      obraSocial: form.obraSocial.trim(),
    };

    if (finalProId) storeBooking({ proId: finalProId, date, time });
    setConfirmed(booking);
    setStep(5);
  }

  const nextEnabled =
    (step === 1 && !!treatmentId) ||
    step === 2 ||
    (step === 3 && !!date && !!time) ||
    step === 4;

  function goNext() {
    if (step === 4) {
      handleConfirm();
      return;
    }
    if (step < 5) setStep((s) => s + 1);
  }

  return (
    <section className="section section-wizard" id="turnos" aria-labelledby="turnos-title">
      <div className="container container-narrow">
        <Reveal className="section-head">
          <p className="kicker">Turnos online</p>
          <h2 id="turnos-title">Reservá tu turno en cinco pasos</h2>
          <p className="section-lede">Elegí tratamiento, profesional y horario. Sin llamadas, sin esperas.</p>
        </Reveal>

        <div className="wizard" ref={wizardRef} aria-live="polite">
          <div className="wizard-progress">
            <p className="wizard-progress-label">
              Paso {step} de 5 — {STEP_NAMES[step - 1]}
            </p>
            <div className="wizard-progress-track">
              <span className="wizard-progress-fill" style={{ width: `${(step / 5) * 100}%` }} />
            </div>
            <ol className="wizard-progress-dots">
              {[1, 2, 3, 4, 5].map((n) => (
                <li key={n} className={n === step ? "is-active" : n < step ? "is-done" : undefined}>
                  <span>{n}</span>
                </li>
              ))}
            </ol>
          </div>

          {step === 1 && (
            <Step1
              category={category}
              onCategoryChange={setCategory}
              treatmentId={treatmentId}
              onSelect={selectTreatment}
            />
          )}

          {step === 2 && treatment && (
            <Step2 treatment={treatment} professionalId={professionalId} onSelect={selectProfessional} />
          )}

          {step === 3 && treatment && (
            <Step3
              treatment={treatment}
              professionalId={professionalId}
              calendarMonth={calendarMonth}
              onMonthChange={setCalendarMonth}
              today={today}
              date={date}
              time={time}
              onSelectDay={selectDay}
              onSelectSlot={selectSlot}
            />
          )}

          {step === 4 && treatment && date && (
            <Step4
              treatment={treatment}
              professionalId={professionalId}
              assignedProId={assignedProId}
              date={date}
              time={time}
              form={form}
              onFormChange={setForm}
              formRef={formRef}
            />
          )}

          {step === 5 && confirmed && (
            <Step5 booking={confirmed} onReset={resetWizard} />
          )}

          {step !== 5 && (
            <div className="wizard-nav">
              {step > 1 ? (
                <button type="button" className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>
                  <Icon name="chevron-left" size={16} />
                  Atrás
                </button>
              ) : (
                <span />
              )}
              <button type="button" className="btn btn-primary" disabled={!nextEnabled} onClick={goNext}>
                {step === 4 ? "Confirmar turno" : "Continuar"}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==================== Paso 1: tratamiento ====================

function Step1({
  category,
  onCategoryChange,
  treatmentId,
  onSelect,
}: {
  category: "todos" | CategoryId;
  onCategoryChange: (c: "todos" | CategoryId) => void;
  treatmentId: string | null;
  onSelect: (id: string) => void;
}) {
  const list = treatments.filter((t) => category === "todos" || t.category === category);
  return (
    <div>
      <div className="wizard-tabs">
        {(["todos", "odontologia", "estetica"] as const).map((c) => (
          <button
            key={c}
            type="button"
            className={`wizard-tab${category === c ? " is-active" : ""}`}
            onClick={() => onCategoryChange(c)}
          >
            {c === "todos" ? "Todos" : categories[c].label}
          </button>
        ))}
      </div>
      <div className="wizard-treat-grid">
        {list.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`wizard-treat-card${treatmentId === t.id ? " is-selected" : ""}`}
            onClick={() => onSelect(t.id)}
          >
            <span className="wt-icon">
              <Icon name={t.icon as IconName} size={20} />
            </span>
            <span className="wt-body">
              <h4>{t.name}</h4>
              <span className="wt-meta">
                <Icon name="clock" size={12} />
                {t.duration} min
              </span>
            </span>
            <span className="wt-check">
              <Icon name="check" size={13} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ==================== Paso 2: profesional ====================

function Step2({
  treatment,
  professionalId,
  onSelect,
}: {
  treatment: NonNullable<ReturnType<typeof getTreatment>>;
  professionalId: string;
  onSelect: (id: string) => void;
}) {
  const eligible = professionals.filter((p) => treatment.professionalIds.includes(p.id));
  return (
    <div>
      <p className="wizard-step-help">
        Podés elegir un profesional específico o dejar que te asignemos el primero disponible.
      </p>
      <div className="wizard-pro-grid">
        <button
          type="button"
          className={`wizard-pro-card${professionalId === "any" ? " is-selected" : ""}`}
          onClick={() => onSelect("any")}
        >
          <span className="wp-avatar" style={{ background: "linear-gradient(135deg, var(--sage), var(--slate))" }}>
            <Icon name="shield" size={18} />
          </span>
          <span className="wp-body">
            <h4>Cualquiera disponible</h4>
            <span className="wp-meta">Te asignamos el primer profesional libre en tu horario</span>
          </span>
          <span className="wp-check">
            <Icon name="check" size={13} />
          </span>
        </button>

        {eligible.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`wizard-pro-card${professionalId === p.id ? " is-selected" : ""}`}
            onClick={() => onSelect(p.id)}
          >
            <span className={`wp-avatar team-avatar-${p.accent}`}>
              <Image src={p.photo} alt="" fill sizes="44px" />
            </span>
            <span className="wp-body">
              <h4>{p.name}</h4>
              <span className="wp-meta">{p.specialty}</span>
            </span>
            <span className="wp-check">
              <Icon name="check" size={13} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ==================== Paso 3: calendario + horarios ====================

function Step3({
  treatment,
  professionalId,
  calendarMonth,
  onMonthChange,
  today,
  date,
  time,
  onSelectDay,
  onSelectSlot,
}: {
  treatment: NonNullable<ReturnType<typeof getTreatment>>;
  professionalId: string;
  calendarMonth: Date;
  onMonthChange: (d: Date) => void;
  today: Date;
  date: string | null;
  time: string | null;
  onSelectDay: (dk: string) => void;
  onSelectSlot: (time: string, proId: string | null) => void;
}) {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + MAX_MONTHS_AHEAD, 1);

  const cells: ReactNode[] = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(<span key={`empty-${i}`} className="cal-day is-empty" />);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    const dk = dateKey(d);
    let disabled = d < today;
    if (!disabled) disabled = !dayHasFreeSlot(treatment, professionalId, d);
    const classes = ["cal-day", disabled ? "is-disabled" : "has-slots"];
    if (sameDay(d, today)) classes.push("is-today");
    if (date === dk) classes.push("is-selected");
    cells.push(
      <button
        key={dk}
        type="button"
        className={classes.join(" ")}
        disabled={disabled}
        aria-label={`${day} de ${MONTHS[month]}`}
        onClick={() => onSelectDay(dk)}
      >
        {day}
      </button>
    );
  }

  const slots = date ? dayAvailability(treatment, professionalId, new Date(`${date}T00:00:00`)) : [];
  const selectedDateObj = date ? new Date(`${date}T00:00:00`) : null;

  return (
    <div>
      <div className="wizard-cal">
        <div className="wizard-cal-head">
          <button
            type="button"
            className="wizard-cal-nav"
            aria-label="Mes anterior"
            disabled={calendarMonth <= minMonth}
            onClick={() => onMonthChange(new Date(year, month - 1, 1))}
          >
            <Icon name="chevron-left" size={18} />
          </button>
          <p className="wizard-cal-label">
            {MONTHS[month]} de {year}
          </p>
          <button
            type="button"
            className="wizard-cal-nav"
            aria-label="Mes siguiente"
            disabled={calendarMonth >= maxMonth}
            onClick={() => onMonthChange(new Date(year, month + 1, 1))}
          >
            <Icon name="chevron-right" size={18} />
          </button>
        </div>
        <div className="wizard-cal-weekdays">
          {["D", "L", "M", "M", "J", "V", "S"].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
        <div className="wizard-cal-grid">{cells}</div>
      </div>

      {date && slots.length > 0 && (
        <div className="wizard-slots">
          <p className="wizard-slots-label">
            Horarios disponibles — {selectedDateObj!.getDate()} de {MONTHS[selectedDateObj!.getMonth()]}
          </p>
          <div className="wizard-slots-grid">
            {slots.map((s) => (
              <button
                key={s.time}
                type="button"
                className={`slot-btn${!s.free ? " is-booked" : ""}${time === s.time ? " is-selected" : ""}`}
                disabled={!s.free}
                onClick={() => onSelectSlot(s.time, s.proId)}
              >
                {s.time}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== Paso 4: resumen + formulario ====================

function Step4({
  treatment,
  professionalId,
  assignedProId,
  date,
  time,
  form,
  onFormChange,
  formRef,
}: {
  treatment: NonNullable<ReturnType<typeof getTreatment>>;
  professionalId: string;
  assignedProId: string | null;
  date: string;
  time: string | null;
  form: PatientForm;
  onFormChange: (f: PatientForm) => void;
  formRef: RefObject<HTMLFormElement | null>;
}) {
  const pro = professionalId === "any" ? (assignedProId ? getProfessional(assignedProId) : undefined) : getProfessional(professionalId);
  const proLabel = pro ? pro.name : "Primer profesional disponible";

  const rows: [IconName, string, string][] = [
    ["tooth", "Tratamiento", `${treatment.name} · ${treatment.duration} min`],
    ["shield", "Profesional", proLabel],
    ["calendar", "Fecha", formatDateLong(date)],
    ["clock", "Horario", time || "—"],
  ];

  return (
    <div>
      <div className="wizard-summary">
        {rows.map((r) => (
          <div className="wizard-summary-row" key={r[1]}>
            <Icon name={r[0]} size={18} />
            <span>
              <span className="label">{r[1]}</span>
              <br />
              <span className="value">{r[2]}</span>
            </span>
          </div>
        ))}
      </div>

      <form className="wizard-form" ref={formRef} noValidate>
        <div className="field">
          <input
            type="text"
            id="pf-nombre"
            placeholder=" "
            required
            autoComplete="name"
            value={form.nombre}
            onChange={(e) => onFormChange({ ...form, nombre: e.target.value })}
          />
          <label htmlFor="pf-nombre">Nombre y apellido *</label>
        </div>
        <div className="field">
          <input
            type="tel"
            id="pf-telefono"
            placeholder=" "
            required
            autoComplete="tel"
            inputMode="tel"
            value={form.telefono}
            onChange={(e) => onFormChange({ ...form, telefono: e.target.value })}
          />
          <label htmlFor="pf-telefono">Teléfono *</label>
        </div>
        <div className="field">
          <input
            type="email"
            id="pf-email"
            placeholder=" "
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => onFormChange({ ...form, email: e.target.value })}
          />
          <label htmlFor="pf-email">Email *</label>
        </div>
        <div className="field">
          <input
            type="text"
            id="pf-obra-social"
            placeholder=" "
            autoComplete="off"
            value={form.obraSocial}
            onChange={(e) => onFormChange({ ...form, obraSocial: e.target.value })}
          />
          <label htmlFor="pf-obra-social">Obra social (opcional)</label>
        </div>
      </form>
    </div>
  );
}

// ==================== Paso 5: éxito ====================

function Step5({ booking, onReset }: { booking: ConfirmedBooking; onReset: () => void }) {
  const firstName = booking.patientName.split(/\s+/)[0] || "";
  return (
    <div className="wizard-success">
      <span className="wizard-success-icon" aria-hidden="true">
        <Icon name="check" size={30} />
      </span>
      <h3>¡Turno confirmado!</h3>
      <p>
        {firstName ? `${firstName}, te` : "Te"} enviamos la confirmación a tu email. Guardá los datos de tu turno:
      </p>
      <div className="wizard-success-card">
        <div className="row"><span>Paciente</span><span>{booking.patientName}</span></div>
        <div className="row"><span>Tratamiento</span><span>{booking.treatmentName}</span></div>
        <div className="row"><span>Profesional</span><span>{booking.proName}</span></div>
        <div className="row"><span>Fecha</span><span>{formatDateLong(booking.date)}</span></div>
        <div className="row"><span>Hora</span><span>{booking.time}</span></div>
        {booking.obraSocial && <div className="row"><span>Obra social</span><span>{booking.obraSocial}</span></div>}
      </div>
      <div className="wizard-success-actions">
        <a href={buildGoogleCalendarUrl(booking)} className="btn btn-ghost" target="_blank" rel="noopener">
          <Icon name="calendar" size={16} />
          Agregar a Google&nbsp;Calendar
        </a>
        <a href={buildWhatsappUrl(booking)} className="btn btn-whatsapp" target="_blank" rel="noopener">
          <Icon name="whatsapp" size={16} />
          Enviar por WhatsApp
        </a>
      </div>
      <button type="button" className="wizard-reset" onClick={onReset}>
        Reservar otro turno
      </button>
    </div>
  );
}
