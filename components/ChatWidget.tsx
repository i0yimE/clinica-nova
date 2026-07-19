"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

interface ChatPart {
  text: string;
}
interface ChatMessage {
  role: "user" | "model";
  parts: ChatPart[];
}
interface DisplayMessage {
  id: number;
  role: "user" | "model";
  text: string;
}

const GREETING =
  "¡Hola! Soy el asistente de Clínica Nova. Puedo contarte sobre nuestros tratamientos, horarios y cómo reservar un turno. ¿En qué te ayudo?";

const SUGGESTIONS = [
  "¿Qué tratamientos tienen?",
  "¿Cómo reservo un turno?",
  "¿Atienden obra social?",
  "¿Cuánto dura una limpieza dental?",
];

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return idCounter;
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<DisplayMessage[]>([{ id: nextId(), role: "model", text: GREETING }]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError(null);
    setInput("");
    setMessages((prev) => [...prev, { id: nextId(), role: "user", text: trimmed }]);
    setSending(true);

    const history: ChatMessage[] = messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "No pudimos responder tu consulta. Probá de nuevo.");
        setSending(false);
        return;
      }

      setMessages((prev) => [...prev, { id: nextId(), role: "model", text: data.reply }]);
    } catch {
      setError("No pudimos conectar con el asistente. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="chat-fab"
        aria-label={open ? "Cerrar chat" : "Abrir chat con el asistente"}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name={open ? "close" : "bot"} size={24} />
      </button>

      {open && (
        <div className="chat-panel" role="dialog" aria-label="Chat con el asistente de Clínica Nova">
          <div className="chat-panel-head">
            <div className="chat-panel-head-title">
              <Icon name="bot" size={22} />
              <span>
                <strong>Asistente Nova</strong>
                <span>Preguntas sobre tratamientos y turnos</span>
              </span>
            </div>
            <button type="button" className="chat-close" aria-label="Cerrar chat" onClick={() => setOpen(false)}>
              <Icon name="close" size={16} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((m) => (
              <div key={m.id} className={`chat-msg ${m.role === "user" ? "chat-msg-user" : "chat-msg-bot"}`}>
                {m.text}
              </div>
            ))}
            {sending && (
              <div className="chat-msg chat-msg-bot">
                <span className="chat-msg-typing">
                  <span /><span /><span />
                </span>
              </div>
            )}
            {error && <div className="chat-msg chat-msg-bot">{error}</div>}
            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 1 && (
            <div className="chat-suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="chat-suggestion" onClick={() => sendMessage(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="Escribí tu consulta…"
              value={input}
              maxLength={600}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Mensaje para el asistente"
            />
            <button type="submit" className="chat-send" disabled={!input.trim() || sending} aria-label="Enviar mensaje">
              <Icon name="send" size={17} />
            </button>
          </form>
          <p className="chat-disclaimer">
            Respuestas generadas por IA. No reemplazan una consulta médica profesional.
          </p>
        </div>
      )}
    </>
  );
}
