"use client";

import { Reveal } from "./Reveal";
import { useCountUp } from "../hooks/useCountUp";

function Stat({ target, suffix, label }: { target: number; suffix?: string; label: string }) {
  const { ref, value } = useCountUp(target);
  return (
    <div className="hero-stat">
      <dt className="sr-only">{label}</dt>
      <dd ref={ref}>
        {value.toLocaleString("es-AR")}
        {suffix}
      </dd>
      <span className="hero-stat-label">{label}</span>
    </div>
  );
}

export function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="hero-mesh" aria-hidden="true" />
      <div className="hero-grain" aria-hidden="true" />
      <div className="container hero-inner">
        <Reveal>
          <p className="kicker">Clínica boutique · Palermo, Buenos Aires</p>
        </Reveal>
        <Reveal>
          <h1 className="hero-title">
            Odontología con mirada estética.
            <br />
            <em>Estética facial con criterio médico.</em>
          </h1>
        </Reveal>
        <Reveal>
          <p className="hero-sub">
            Un mismo equipo de profesionales matriculados cuida tu sonrisa y tu piel, con turnos
            online en segundos y sin esperas en sala de espera.
          </p>
        </Reveal>
        <Reveal>
          <div className="hero-cta">
            <a href="#turnos" className="btn btn-primary btn-lg">Reservar turno</a>
            <a href="#tratamientos" className="btn btn-ghost btn-lg">Ver tratamientos</a>
          </div>
        </Reveal>
        <Reveal>
          <dl className="hero-stats">
            <Stat target={12} suffix="+" label="años de trayectoria" />
            <Stat target={5} label="profesionales matriculados" />
            <Stat target={3400} suffix="+" label="pacientes atendidos" />
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
