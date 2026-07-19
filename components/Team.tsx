"use client";

import Image from "next/image";
import { professionals, type Professional } from "../lib/data";
import { Reveal } from "./Reveal";
import { useTilt } from "../hooks/useTilt";

function TeamCard({ pro }: { pro: Professional }) {
  const ref = useTilt<HTMLDivElement>();
  return (
    <article className="team-card" ref={ref}>
      <span className={`team-avatar team-avatar-${pro.accent}`}>
        <Image src={pro.photo} alt="" fill sizes="84px" />
      </span>
      <h3 className="team-name">{pro.name}</h3>
      <p className="team-role">{pro.role} · {pro.specialty}</p>
      <p className="team-license">{pro.license}</p>
      <p className="team-bio">{pro.bio}</p>
    </article>
  );
}

export function Team() {
  return (
    <section className="section section-muted" id="equipo" aria-labelledby="equipo-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="kicker">Equipo</p>
          <h2 id="equipo-title">Profesionales matriculados</h2>
          <p className="section-lede">
            Cada tratamiento está a cargo de un especialista con matrícula habilitante vigente.
          </p>
        </Reveal>

        <div className="team-grid">
          {professionals.map((pro) => (
            <Reveal key={pro.id}>
              <TeamCard pro={pro} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
