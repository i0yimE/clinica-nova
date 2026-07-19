# Clínica Nova

Sitio de portfolio para una clínica boutique ficticia de odontología estética y medicina
facial en Palermo, Buenos Aires. Next.js (App Router) + TypeScript, con un sistema de turnos
online simulado 100% en el cliente y un asistente de chat con IA para responder dudas de
pacientes.

> Proyecto ficticio: "Clínica Nova" no existe. Todo el contenido (tratamientos, profesionales,
> testimonios, disponibilidad) es de ejemplo.

## Stack

- **Next.js 16** (App Router) + React 19 + TypeScript
- CSS plano con variables (`app/globals.css`) — sin Tailwind ni CSS-in-JS
- Sin base de datos: los datos viven tipados en [`lib/data.ts`](lib/data.ts)
- El simulador de turnos (`lib/availability.ts`) calcula disponibilidad de forma determinista
  (misma fecha + profesional + hora → mismo resultado) y persiste las reservas de la sesión en
  `localStorage`
- Asistente de chat (`app/api/chat/route.ts`) vía la API de Gemini, grounded en los datos reales
  de la clínica (tratamientos, horarios, FAQ)

## Desarrollo local

```bash
npm install
cp .env.local.example .env.local   # completá GOOGLE_API_KEY (ver abajo)
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

## Configurar el chat (Gemini)

El asistente de chat necesita una API key de Google AI Studio:

1. Conseguí una key gratis en [aistudio.google.com/apikey](https://aistudio.google.com/apikey).
2. Localmente: pegala en `.env.local` como `GOOGLE_API_KEY=...` (ese archivo nunca se sube a git).
3. En producción (Vercel): Project Settings → Environment Variables → agregá `GOOGLE_API_KEY`
   con el mismo valor.

Sin la key configurada, el resto del sitio funciona igual — el chat simplemente muestra un
mensaje explicando que no está disponible, en vez de romper la página.

## Estructura

```
app/
  page.tsx              página principal (compone todas las secciones)
  layout.tsx             fuentes (Fraunces + Inter), metadata
  globals.css             design system completo
  api/chat/route.ts      proxy server-side a Gemini (nunca expone la key al cliente)
  creditos/page.tsx      atribución de las fotos de stock del equipo
components/              Nav, Hero, Treatments, Team, BeforeAfter, Testimonials, Faq,
                          Footer, BookingWizard (el sistema de turnos), ChatWidget
lib/data.ts              tratamientos, profesionales, horarios, FAQ, testimonios — editar acá
lib/availability.ts      lógica del simulador de disponibilidad
public/img/               fotos del equipo (stock, CC — ver /creditos)
_legacy-static-site/      versión anterior 100% estática (HTML/CSS/JS, sin backend, para
                          Hostinger) — se conserva como referencia, no forma parte de esta app
```

## Deploy

Pensado para [Vercel](https://vercel.com/new): importá el repo, agregá la variable de entorno
`GOOGLE_API_KEY`, y listo — `next build` corre automáticamente en cada deploy.

```bash
npm run build   # verifica el build de producción localmente
npm run lint
```

## Editar contenido

Tratamientos, profesionales, horarios de atención, testimonios y FAQ están todos en
[`lib/data.ts`](lib/data.ts) — es el único archivo que hace falta tocar para actualizar el
contenido del sitio (el sistema de turnos y el chat se actualizan solos porque leen de ahí).
