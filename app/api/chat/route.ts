import { NextRequest, NextResponse } from "next/server";
import { clinic, faqs, professionals, treatments } from "../../../lib/data";

export const runtime = "nodejs";

interface ChatPart {
  text: string;
}
interface ChatMessage {
  role: "user" | "model";
  parts: ChatPart[];
}

const MAX_HISTORY = 12;
const MAX_MESSAGE_LENGTH = 600;

function buildSystemInstruction(): string {
  const treatmentLines = treatments
    .map((t) => `- ${t.name} (${t.duration} min, categoría: ${t.category}): ${t.shortDesc}`)
    .join("\n");

  const proLines = professionals
    .map((p) => `- ${p.name} — ${p.role}, ${p.specialty} (${p.license})`)
    .join("\n");

  const faqLines = faqs.map((f) => `P: ${f.q}\nR: ${f.a}`).join("\n\n");

  return `Sos el asistente virtual del sitio de Clínica Nova, una clínica boutique de odontología estética y medicina facial en Palermo, Buenos Aires (Argentina). Respondé siempre en español rioplatense, con un tono cálido, profesional y breve (máximo 3-4 oraciones por respuesta).

DATOS REALES DE LA CLÍNICA — usalos como única fuente de verdad, no inventes datos que no estén acá:

Dirección: ${clinic.addressFull}
Teléfono: ${clinic.phone} · WhatsApp: ${clinic.whatsappDisplay}
Horarios: ${clinic.hoursList.map((h) => `${h.days}: ${h.hours}`).join(" · ")}

Tratamientos disponibles:
${treatmentLines}

Profesionales:
${proLines}

Preguntas frecuentes de la clínica:
${faqLines}

REGLAS IMPORTANTES:
- NO des diagnósticos médicos ni recomendaciones clínicas personalizadas (ej. "¿qué tratamiento me conviene?" → explicá opciones en general y sugerí la consulta inicial, no decidas por la persona).
- NO inventes precios. La clínica no publica precios fijos porque dependen de una evaluación; si preguntan, explicá eso y ofrecé la opción de reservar una consulta inicial.
- Para reservar un turno, siempre derivá al sistema de turnos de la misma página (sección "Turnos" / botón "Reservar turno") — vos no podés reservar turnos directamente, solo orientar.
- Si preguntan algo que no está en los datos de arriba (ej. temas médicos generales, otras clínicas, temas no relacionados), aclará amablemente que no tenés esa información y sugerí contactar a la clínica por WhatsApp o reservar una consulta.
- Nunca inventes nombres de profesionales, tratamientos o políticas que no figuren en los datos de arriba.
- Mantené las respuestas cortas y accionables — este es un chat de sitio web, no un ensayo.`;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "El chat no está configurado (falta GOOGLE_API_KEY en el servidor)." },
      { status: 500 }
    );
  }

  let body: { message?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la solicitud inválido." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json({ error: "Falta el mensaje." }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "El mensaje es demasiado largo." }, { status: 400 });
  }

  const rawHistory = Array.isArray(body.history) ? (body.history as ChatMessage[]) : [];
  const history = rawHistory
    .filter((m) => (m?.role === "user" || m?.role === "model") && Array.isArray(m?.parts))
    .slice(-MAX_HISTORY);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [...history, { role: "user", parts: [{ text: message }] }],
          systemInstruction: { parts: [{ text: buildSystemInstruction() }] },
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 500,
            // Los modelos Gemini recientes gastan parte de maxOutputTokens en "thinking"
            // interno antes de responder; lo desactivamos porque para un chat de FAQ
            // corto no lo necesitamos y si no, la respuesta visible puede salir cortada.
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
      }
    );

    if (!response.ok) {
      const errBody = await response.text();
      console.error("Gemini API error:", response.status, errBody);
      return NextResponse.json(
        { error: "No pudimos conectar con el asistente en este momento. Probá de nuevo en unos segundos." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const candidate = data?.candidates?.[0];
    const reply: string | undefined = candidate?.content?.parts?.[0]?.text;

    if (!reply) {
      const blocked = candidate?.finishReason === "SAFETY" || data?.promptFeedback?.blockReason;
      return NextResponse.json({
        reply: blocked
          ? "No puedo responder eso. ¿Querés que te ayude con información sobre tratamientos o turnos?"
          : "No entendí bien tu consulta, ¿podés reformularla?",
      });
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Chat route error:", err);
    return NextResponse.json(
      { error: "Ocurrió un error inesperado. Probá de nuevo en unos segundos." },
      { status: 500 }
    );
  }
}
