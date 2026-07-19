/**
 * Simulador de disponibilidad de turnos — 100% client-side, sin base de datos.
 * Genera horarios deterministas (mismo día + profesional + hora → mismo
 * resultado) para que la demo se sienta persistente, y los combina con
 * las reservas guardadas en localStorage durante la sesión del usuario.
 */
import { clinic, professionals, type Professional, type Treatment } from "./data";

export interface TimeSlot {
  time: string;
  free: boolean;
  proId: string | null;
}

export interface StoredBooking {
  proId: string;
  date: string;
  time: string;
}

const STORAGE_KEY = "clinicaNovaBookings";

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function sameDay(a: Date, b: Date): boolean {
  return dateKey(a) === dateKey(b);
}

export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function minutesToHHMM(mins: number): string {
  return `${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`;
}

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function getStoredBookings(): StoredBooking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredBooking[]) : [];
  } catch {
    return [];
  }
}

export function storeBooking(b: StoredBooking): void {
  if (typeof window === "undefined") return;
  try {
    const list = getStoredBookings();
    list.push(b);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // localStorage no disponible — no bloquea el flujo
  }
}

export function clearStoredBookings(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}

function isBookedByUser(proId: string, dateStr: string, time: string): boolean {
  return getStoredBookings().some((b) => b.proId === proId && b.date === dateStr && b.time === time);
}

/** Slots del día para UN profesional puntual (respeta día libre + horario de la clínica). */
export function daySlotsForProfessional(pro: Professional, dateObj: Date): TimeSlot[] {
  const bh = clinic.businessHours;
  const weekday = dateObj.getDay();
  if (!bh.openDays.includes(weekday)) return [];
  if (!pro.workingDays.includes(weekday)) return [];

  const isSaturday = weekday === 6;
  const ranges: [number, number][] = isSaturday
    ? [[hhmmToMinutes(bh.saturdayStart), hhmmToMinutes(bh.saturdayEnd)]]
    : [
        [hhmmToMinutes(bh.weekdayStart), hhmmToMinutes(bh.weekdayLunchStart)],
        [hhmmToMinutes(bh.weekdayLunchEnd), hhmmToMinutes(bh.weekdayEnd)],
      ];

  const dk = dateKey(dateObj);
  const slots: TimeSlot[] = [];
  for (const [start, end] of ranges) {
    for (let m = start; m < end; m += bh.slotMinutes) {
      const time = minutesToHHMM(m);
      const seed = hashStr(`${dk}|${pro.id}|${time}`);
      let occupied = seed % 100 < 34; // ~34% de turnos ya tomados (mock)
      if (isBookedByUser(pro.id, dk, time)) occupied = true;
      slots.push({ time, free: !occupied, proId: pro.id });
    }
  }
  return slots;
}

/** Combina disponibilidad de varios profesionales elegibles (modo "cualquiera disponible"). */
export function dayAvailability(treatment: Treatment, professionalId: string, dateObj: Date): TimeSlot[] {
  const pros = professionals.filter(
    (p) => treatment.professionalIds.includes(p.id) && (professionalId === "any" || p.id === professionalId)
  );

  const byTime = new Map<string, TimeSlot>();
  for (const pro of pros) {
    for (const s of daySlotsForProfessional(pro, dateObj)) {
      const existing = byTime.get(s.time);
      if (!existing) {
        byTime.set(s.time, { time: s.time, free: false, proId: null });
      }
      const entry = byTime.get(s.time)!;
      if (s.free && !entry.free) {
        entry.free = true;
        entry.proId = s.proId;
      }
    }
  }
  return [...byTime.values()].sort((a, b) => a.time.localeCompare(b.time));
}

export function dayHasFreeSlot(treatment: Treatment, professionalId: string, dateObj: Date): boolean {
  return dayAvailability(treatment, professionalId, dateObj).some((s) => s.free);
}

export const WEEKDAYS_SHORT = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
export const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

export function formatDateLong(dk: string): string {
  const d = new Date(`${dk}T00:00:00`);
  return `${WEEKDAYS_SHORT[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`;
}
