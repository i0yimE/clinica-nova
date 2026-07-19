/**
 * Clínica Nova — datos mock del sitio.
 * Todo el contenido de tratamientos, profesionales, disponibilidad horaria,
 * testimonios y preguntas frecuentes vive acá para poder editarlo sin tocar
 * el resto del código. No hay base de datos real: el sistema de turnos
 * simula la disponibilidad a partir de las reglas de "workingDays" / "hours"
 * de cada profesional (ver lib/availability.ts).
 */

export type CategoryId = "odontologia" | "estetica";

export interface Category {
  id: CategoryId;
  label: string;
  blurb: string;
}

export type IconKey =
  | "tooth"
  | "tooth-shine"
  | "smile"
  | "braces"
  | "root"
  | "face"
  | "droplet"
  | "leaf"
  | "wave";

export interface Treatment {
  id: string;
  category: CategoryId;
  name: string;
  shortDesc: string;
  duration: number;
  icon: IconKey;
  professionalIds: string[];
}

export interface Professional {
  id: string;
  name: string;
  role: string;
  specialty: string;
  license: string;
  initials: string;
  photo: string;
  accent: 1 | 2 | 3 | 4 | 5;
  bio: string;
  /** 0=domingo … 6=sábado */
  workingDays: number[];
  treatmentIds: string[];
}

export interface BeforeAfterEntry {
  id: string;
  treatment: string;
  professional: string;
  note: string;
}

export interface Testimonial {
  name: string;
  meta: string;
  quote: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface BusinessHours {
  weekdayStart: string;
  weekdayLunchStart: string;
  weekdayLunchEnd: string;
  weekdayEnd: string;
  saturdayStart: string;
  saturdayEnd: string;
  slotMinutes: number;
  /** 0=domingo … 6=sábado — clínica cerrada domingos */
  openDays: number[];
}

export const clinic = {
  name: "Clínica Nova",
  shortName: "Nova",
  tagline: "Odontología estética y medicina facial en un mismo lugar",
  address: "Av. Santa Fe 3450, Palermo, CABA",
  addressFull: "Av. Santa Fe 3450, piso 2º, Palermo, Ciudad Autónoma de Buenos Aires",
  phone: "+54 11 4821-5566",
  phoneHref: "+541148215566",
  whatsapp: "5491138245566",
  whatsappDisplay: "+54 9 11 3824-5566",
  email: "turnos@clinicanova.com.ar",
  instagram: "@clinicanova.ar",
  instagramUrl: "https://instagram.com/clinicanova.ar",
  facebookUrl: "https://facebook.com/clinicanova.ar",
  mapEmbedUrl: "https://www.google.com/maps?q=Av.+Santa+Fe+3450,+Palermo,+CABA,+Argentina&output=embed",
  mapLinkUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Santa+Fe+3450+Palermo+CABA+Argentina",
  hoursList: [
    { days: "Lunes a viernes", hours: "9:00 a 13:00 y 14:00 a 19:30" },
    { days: "Sábados", hours: "9:00 a 13:00" },
    { days: "Domingos", hours: "Cerrado" },
  ],
  businessHours: {
    weekdayStart: "09:00",
    weekdayLunchStart: "13:00",
    weekdayLunchEnd: "14:00",
    weekdayEnd: "19:30",
    saturdayStart: "09:00",
    saturdayEnd: "13:00",
    slotMinutes: 30,
    openDays: [1, 2, 3, 4, 5, 6],
  } satisfies BusinessHours,
};

export const categories: Record<CategoryId, Category> = {
  odontologia: {
    id: "odontologia",
    label: "Odontología",
    blurb: "Salud y estética dental, de la prevención al diseño de sonrisa.",
  },
  estetica: {
    id: "estetica",
    label: "Estética facial",
    blurb: "Tratamientos no invasivos para cuidar la piel y realzar rasgos naturales.",
  },
};

export const treatments: Treatment[] = [
  {
    id: "limpieza-dental",
    category: "odontologia",
    name: "Limpieza dental profesional",
    shortDesc: "Remoción de placa y sarro, pulido y revisión general con flúor.",
    duration: 30,
    icon: "tooth",
    professionalIds: ["valentina", "lucia"],
  },
  {
    id: "blanqueamiento",
    category: "odontologia",
    name: "Blanqueamiento dental LED",
    shortDesc: "Aclarado de hasta 6 tonos en una sola sesión con gel activado por luz LED.",
    duration: 60,
    icon: "tooth-shine",
    professionalIds: ["valentina"],
  },
  {
    id: "carillas-consulta",
    category: "odontologia",
    name: "Carillas de porcelana · consulta y diseño",
    shortDesc: "Evaluación, moldes digitales y diseño de sonrisa personalizado.",
    duration: 45,
    icon: "smile",
    professionalIds: ["valentina"],
  },
  {
    id: "ortodoncia-consulta",
    category: "odontologia",
    name: "Ortodoncia · consulta inicial",
    shortDesc: "Diagnóstico completo y plan de tratamiento con brackets estéticos o alineadores.",
    duration: 45,
    icon: "braces",
    professionalIds: ["tomas"],
  },
  {
    id: "ortodoncia-control",
    category: "odontologia",
    name: "Ortodoncia · control mensual",
    shortDesc: "Ajuste de brackets o cambio de alineadores, con revisión del avance.",
    duration: 30,
    icon: "braces",
    professionalIds: ["tomas"],
  },
  {
    id: "endodoncia",
    category: "odontologia",
    name: "Endodoncia (tratamiento de conducto)",
    shortDesc: "Tratamiento de conducto con anestesia local y técnica rotatoria.",
    duration: 90,
    icon: "root",
    professionalIds: ["lucia"],
  },
  {
    id: "limpieza-facial",
    category: "estetica",
    name: "Limpieza facial profunda",
    shortDesc: "Doble limpieza, exfoliación, extracción y máscara según tipo de piel.",
    duration: 60,
    icon: "face",
    professionalIds: ["camila", "nicolas"],
  },
  {
    id: "acido-hialuronico",
    category: "estetica",
    name: "Ácido hialurónico · armonización",
    shortDesc: "Relleno de labios, pómulos o surcos con ácido hialurónico reabsorbible.",
    duration: 45,
    icon: "droplet",
    professionalIds: ["camila", "nicolas"],
  },
  {
    id: "toxina-botulinica",
    category: "estetica",
    name: "Toxina botulínica",
    shortDesc: "Suavizado de líneas de expresión en frente, entrecejo y patas de gallo.",
    duration: 30,
    icon: "droplet",
    professionalIds: ["camila", "nicolas"],
  },
  {
    id: "peeling-facial",
    category: "estetica",
    name: "Peeling facial",
    shortDesc: "Renovación celular con ácidos para mejorar textura y luminosidad.",
    duration: 40,
    icon: "leaf",
    professionalIds: ["nicolas"],
  },
  {
    id: "radiofrecuencia",
    category: "estetica",
    name: "Radiofrecuencia facial",
    shortDesc: "Estimulación de colágeno para dar firmeza a la piel, sin cirugía.",
    duration: 45,
    icon: "wave",
    professionalIds: ["camila"],
  },
];

export const professionals: Professional[] = [
  {
    id: "valentina",
    name: "Dra. Valentina Ríos",
    role: "Odontóloga",
    specialty: "Estética dental y diseño de sonrisa",
    license: "MN 45.210",
    initials: "VR",
    photo: "/img/team-1.jpg",
    accent: 1,
    bio: "Odontóloga (UBA) especializada en estética dental. Hace más de diez años combina técnica y mirada estética para lograr resultados naturales.",
    workingDays: [1, 2, 3, 4, 5],
    treatmentIds: ["limpieza-dental", "blanqueamiento", "carillas-consulta"],
  },
  {
    id: "tomas",
    name: "Dr. Tomás Aguerre",
    role: "Odontólogo",
    specialty: "Ortodoncia",
    license: "MN 51.087",
    initials: "TA",
    photo: "/img/team-2.jpg",
    accent: 2,
    bio: "Odontólogo (UBA) especializado en ortodoncia con alineadores invisibles y brackets estéticos. Acompaña cada tratamiento con controles mensuales cercanos.",
    workingDays: [2, 3, 4, 5, 6],
    treatmentIds: ["ortodoncia-consulta", "ortodoncia-control"],
  },
  {
    id: "camila",
    name: "Dra. Camila Sosa",
    role: "Médica esteticista",
    specialty: "Medicina estética facial",
    license: "MN 62.934",
    initials: "CS",
    photo: "/img/team-3.jpg",
    accent: 3,
    bio: "Médica (UBA) especialista en medicina estética facial. Prioriza resultados sutiles, con técnicas mínimamente invasivas y materiales certificados.",
    workingDays: [1, 2, 4, 5, 6],
    treatmentIds: ["limpieza-facial", "acido-hialuronico", "toxina-botulinica", "radiofrecuencia"],
  },
  {
    id: "lucia",
    name: "Dra. Lucía Fernández",
    role: "Odontóloga",
    specialty: "Odontología general y endodoncia",
    license: "MN 48.762",
    initials: "LF",
    photo: "/img/team-4.jpg",
    accent: 4,
    bio: "Odontóloga general (Universidad de Morón) con formación en endodoncia. Le interesa especialmente la atención de pacientes con miedo al dentista.",
    workingDays: [1, 2, 3, 4, 5],
    treatmentIds: ["limpieza-dental", "endodoncia"],
  },
  {
    id: "nicolas",
    name: "Dr. Nicolás Beltrán",
    role: "Médico dermatólogo",
    specialty: "Rejuvenecimiento facial no invasivo",
    license: "MN 55.401",
    initials: "NB",
    photo: "/img/team-5.jpg",
    accent: 5,
    bio: "Médico dermatólogo (UBA) enfocado en rejuvenecimiento facial no invasivo. Combina peelings, bioestimuladores y radiofrecuencia según cada tipo de piel.",
    workingDays: [1, 3, 4, 5, 6],
    treatmentIds: ["limpieza-facial", "acido-hialuronico", "toxina-botulinica", "peeling-facial"],
  },
];

// Antes/después — placeholders ilustrativos con fines de portfolio.
// Nota: en un sitio real estas imágenes se publican únicamente con
// consentimiento informado y firmado del paciente.
export const beforeAfter: BeforeAfterEntry[] = [
  { id: "ba-1", treatment: "Blanqueamiento dental", professional: "Dra. Valentina Ríos", note: "2 sesiones · resultado a las 2 semanas" },
  { id: "ba-2", treatment: "Ácido hialurónico en labios", professional: "Dra. Camila Sosa", note: "1 sesión · resultado inmediato" },
  { id: "ba-3", treatment: "Ortodoncia con alineadores", professional: "Dr. Tomás Aguerre", note: "14 meses de tratamiento" },
  { id: "ba-4", treatment: "Armonización facial", professional: "Dr. Nicolás Beltrán", note: "3 sesiones · resultado a los 30 días" },
];

export const testimonials: Testimonial[] = [
  {
    name: "Julieta M.",
    meta: "34 años · Blanqueamiento dental",
    quote: "Fui por una limpieza y terminé haciendo el blanqueamiento. El resultado se nota pero queda súper natural, nadie me preguntó si me hice algo.",
  },
  {
    name: "Franco L.",
    meta: "27 años · Ortodoncia con alineadores",
    quote: "Empecé el tratamiento hace cuatro meses y ya veo el cambio. El Dr. Aguerre te explica cada paso y los controles son rápidos.",
  },
  {
    name: "Rocío P.",
    meta: "41 años · Ácido hialurónico",
    quote: "Me lo hice por primera vez y tenía mil dudas. La Dra. Sosa me explicó cada paso antes de empezar y el resultado quedó muy natural.",
  },
  {
    name: "Martín D.",
    meta: "38 años · Turno online",
    quote: "Reservé el turno desde el celular en dos minutos, sin llamar a nadie ni esperar a que me atiendan. Un golazo para alguien que no tiene tiempo.",
  },
];

export const faqs: Faq[] = [
  {
    q: "¿Los tratamientos tienen cobertura de obra social o prepaga?",
    a: "Clínica Nova atiende de forma particular, sin convenios directos con obras sociales o prepagas. Sí emitimos factura y el resumen del tratamiento realizado para que puedas presentarlo y gestionar el reintegro según tu cobertura.",
  },
  {
    q: "¿Qué incluye la primera consulta?",
    a: "Una evaluación clínica completa, radiografía si hace falta (odontología) o análisis de piel (estética facial), y un plan de tratamiento personalizado con presupuesto, sin cargo adicional.",
  },
  {
    q: "¿Qué tengo que traer a mi turno?",
    a: "DNI, estudios previos si los tenés (radiografías, análisis), y el listado de medicación que estés tomando. Para tratamientos estéticos faciales, te recomendamos llegar sin maquillaje.",
  },
  {
    q: "¿Cuál es la política de cancelación?",
    a: "Podés reprogramar o cancelar tu turno hasta 24 horas antes sin cargo, desde el mismo link de confirmación que te enviamos. Cancelaciones con menos aviso o ausencias sin avisar generan un cargo administrativo equivalente al 50% del valor de la consulta.",
  },
  {
    q: "¿Los tratamientos estéticos duelen?",
    a: "La mayoría son mínimamente invasivos y se realizan con anestesia tópica cuando es necesario. Es normal sentir una molestia leve durante la aplicación, que se resuelve en minutos.",
  },
  {
    q: "¿Cada cuánto conviene hacerse una limpieza dental?",
    a: "En general recomendamos una limpieza cada 6 meses, aunque en pacientes con ortodoncia o mayor propensión al sarro puede convenir cada 3 o 4 meses. Te lo indicamos en la primera consulta.",
  },
  {
    q: "¿Atienden a pacientes menores de edad?",
    a: "Atendemos desde los 12 años en adelante. Para tratamientos odontológicos, los menores deben venir acompañados por un adulto responsable.",
  },
];

export interface PhotoCredit {
  id: string;
  title: string;
  creator: string;
  creatorUrl: string;
  license: string;
  licenseVersion: string;
  licenseUrl: string;
  sourceUrl: string;
  source: string;
}

// Fotos de stock del equipo — licencias Creative Commons.
export const photoCredits: PhotoCredit[] = [
  {
    id: "team-1",
    title: "Woman Business",
    creator: "Kristin Hardwick",
    creatorUrl: "https://www.kristinhardwick.com",
    license: "CC0",
    licenseVersion: "1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://stocksnap.io/photo/woman-business-WL2CO0KNZD",
    source: "stocksnap",
  },
  {
    id: "team-2",
    title: "Smiling businessman",
    creator: "citirecruitment",
    creatorUrl: "https://www.flickr.com/photos/125303894@N06",
    license: "CC BY",
    licenseVersion: "2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    sourceUrl: "https://www.flickr.com/photos/125303894@N06/14202199100",
    source: "flickr",
  },
  {
    id: "team-3",
    title: "Business Woman",
    creator: "Direct Media",
    creatorUrl: "https://stocksnap.io/author/145556",
    license: "CC0",
    licenseVersion: "1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://stocksnap.io/photo/business-woman-FPQIEQBMPA",
    source: "stocksnap",
  },
  {
    id: "team-4",
    title: "Business Woman",
    creator: "Direct Media",
    creatorUrl: "https://stocksnap.io/author/145556",
    license: "CC0",
    licenseVersion: "1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://stocksnap.io/photo/business-woman-S81ZPXJZUU",
    source: "stocksnap",
  },
  {
    id: "team-5",
    title: "Senior Business",
    creator: "Direct Media",
    creatorUrl: "https://stocksnap.io/author/145556",
    license: "CC0",
    licenseVersion: "1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://stocksnap.io/photo/senior-business-UTEZRDTKPP",
    source: "stocksnap",
  },
];

export function getTreatment(id: string): Treatment | undefined {
  return treatments.find((t) => t.id === id);
}

export function getProfessional(id: string): Professional | undefined {
  return professionals.find((p) => p.id === id);
}
