import { faqs } from "../lib/data";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";

export function Faq() {
  return (
    <section className="section" aria-labelledby="faq-title">
      <div className="container container-narrow">
        <Reveal className="section-head">
          <p className="kicker">Preguntas frecuentes</p>
          <h2 id="faq-title">Antes de reservar tu turno</h2>
        </Reveal>

        <Reveal className="faq-list">
          {faqs.map((f) => (
            <details key={f.q} className="faq-item">
              <summary>
                {f.q}
                <Icon name="chevron-down" size={18} className="faq-caret" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
