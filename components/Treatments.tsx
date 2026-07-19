"use client";

import { categories, treatments, type Treatment } from "../lib/data";
import { Icon, type IconName } from "./Icon";
import { Reveal } from "./Reveal";
import { useBooking } from "./BookingContext";
import { useTilt } from "../hooks/useTilt";

function TreatmentCard({ treatment }: { treatment: Treatment }) {
  const { requestBooking } = useBooking();
  const ref = useTilt<HTMLDivElement>();

  return (
    <article className="treat-card" ref={ref}>
      <span className="treat-icon">
        <Icon name={treatment.icon as IconName} size={26} />
      </span>
      <h4>{treatment.name}</h4>
      <p>{treatment.shortDesc}</p>
      <div className="treat-meta">
        <span className="treat-duration">
          <Icon name="clock" size={14} />
          {treatment.duration} min
        </span>
        <button type="button" className="treat-book" onClick={() => requestBooking(treatment.id)}>
          Reservar →
        </button>
      </div>
    </article>
  );
}

export function Treatments() {
  const odontologia = treatments.filter((t) => t.category === "odontologia");
  const estetica = treatments.filter((t) => t.category === "estetica");

  return (
    <section className="section" id="tratamientos" aria-labelledby="tratamientos-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="kicker">Tratamientos</p>
          <h2 id="tratamientos-title">Dos especialidades, un mismo cuidado</h2>
          <p className="section-lede">
            Elegí tu tratamiento acá o directamente desde el paso 1 del sistema de turnos.
          </p>
        </Reveal>

        <Reveal className="treat-group">
          <div className="treat-group-head">
            <h3>{categories.odontologia.label}</h3>
            <p>{categories.odontologia.blurb}</p>
          </div>
          <div className="treat-grid">
            {odontologia.map((t) => (
              <TreatmentCard key={t.id} treatment={t} />
            ))}
          </div>
        </Reveal>

        <Reveal className="treat-group">
          <div className="treat-group-head">
            <h3>{categories.estetica.label}</h3>
            <p>{categories.estetica.blurb}</p>
          </div>
          <div className="treat-grid">
            {estetica.map((t) => (
              <TreatmentCard key={t.id} treatment={t} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
