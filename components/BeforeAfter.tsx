"use client";

import { useRef, useState, type CSSProperties } from "react";
import { beforeAfter } from "../lib/data";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";

function BeforeAfterSlider({ tone, label }: { tone: number; label: string }) {
  const [pos, setPos] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  function setFromClientX(clientX: number) {
    const el = sliderRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const pct = ((clientX - r.left) / r.width) * 100;
    setPos(Math.max(0, Math.min(100, pct)));
  }

  return (
    <div
      className="ba-slider"
      ref={sliderRef}
      tabIndex={0}
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      style={{ "--pos": `${pos}%` } as CSSProperties}
      onPointerDown={(e) => {
        dragging.current = true;
        (e.target as Element).setPointerCapture(e.pointerId);
        setFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging.current) setFromClientX(e.clientX);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          setPos((p) => Math.max(0, p - 5));
          e.preventDefault();
        }
        if (e.key === "ArrowRight") {
          setPos((p) => Math.min(100, p + 5));
          e.preventDefault();
        }
      }}
    >
      <div className={`ba-panel ba-before ba-tone-${tone}`}>
        <span className="ba-tag">Antes</span>
      </div>
      <div className={`ba-panel ba-tone-${tone}-after`}>
        <span className="ba-tag">Después</span>
      </div>
      <div className="ba-handle" aria-hidden="true">
        <Icon name="chevron-left" size={16} />
        <Icon name="chevron-right" size={16} />
      </div>
    </div>
  );
}

export function BeforeAfter() {
  return (
    <section className="section" id="antes-despues" aria-labelledby="ba-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="kicker">Antes / Después</p>
          <h2 id="ba-title">Resultados reales, con consentimiento</h2>
          <p className="section-lede">
            Deslizá cada imagen para comparar. <strong>Nota:</strong> estas comparaciones son
            ilustrativas (proyecto de portfolio) — en un caso real, las fotos se publican
            únicamente con consentimiento informado y firmado del paciente.
          </p>
        </Reveal>

        <div className="ba-grid">
          {beforeAfter.map((entry, i) => (
            <Reveal key={entry.id}>
              <figure className="ba-card">
                <BeforeAfterSlider tone={i + 1} label={`Comparar antes y después de ${entry.treatment}`} />
                <figcaption>
                  <strong>{entry.treatment}</strong>
                  <span>{entry.professional} · {entry.note}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
