import { testimonials } from "../lib/data";
import { Reveal } from "./Reveal";

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Testimonials() {
  return (
    <section className="section section-muted" aria-labelledby="testi-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="kicker">Testimonios</p>
          <h2 id="testi-title">Lo que cuentan nuestros pacientes</h2>
        </Reveal>

        <div className="testi-grid">
          {testimonials.map((t) => (
            <Reveal key={t.name}>
              <blockquote className="testi-card">
                <p>&ldquo;{t.quote}&rdquo;</p>
                <footer>
                  <span className="testi-avatar" aria-hidden="true">{initials(t.name)}</span>
                  <span>
                    <cite>{t.name}</cite>
                    <span className="testi-meta">{t.meta}</span>
                  </span>
                </footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
