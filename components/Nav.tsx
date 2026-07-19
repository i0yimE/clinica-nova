"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

const LINKS = [
  { href: "#inicio", label: "Inicio" },
  { href: "#tratamientos", label: "Tratamientos" },
  { href: "#equipo", label: "Equipo" },
  { href: "#antes-despues", label: "Antes / Después" },
  { href: "#turnos", label: "Turnos" },
  { href: "#contacto", label: "Contacto" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`nav${scrolled ? " is-scrolled" : ""}`}>
      <div className="container nav-inner">
        <a className="nav-logo" href="#inicio" aria-label="Clínica Nova — inicio">
          <span className="nav-logo-mark" aria-hidden="true">N</span>
          <span className="nav-logo-text">Clínica <em>Nova</em></span>
        </a>

        <nav className="nav-links" aria-label="Navegación principal">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="nav-link">{l.label}</a>
          ))}
        </nav>

        <div className="nav-actions">
          <a href="#turnos" className="btn btn-primary btn-sm nav-cta">Reservar turno</a>
          <button
            type="button"
            className="nav-burger"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>

      <div className={`mobile-nav${open ? " is-open" : ""}`} id="mobile-nav" aria-hidden={!open}>
        <nav aria-label="Navegación móvil">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="mobile-nav-link" onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#turnos" className="btn btn-primary mobile-nav-cta" onClick={() => setOpen(false)}>
          Reservar turno
        </a>
      </div>
    </header>
  );
}
