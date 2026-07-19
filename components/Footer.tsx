import Link from "next/link";
import { clinic } from "../lib/data";
import { Icon } from "./Icon";

export function Footer() {
  return (
    <footer className="footer" id="contacto">
      <div className="container footer-grid">
        <div className="footer-col footer-brand">
          <a className="nav-logo" href="#inicio" aria-label="Clínica Nova — inicio">
            <span className="nav-logo-mark" aria-hidden="true">N</span>
            <span className="nav-logo-text">Clínica <em>Nova</em></span>
          </a>
          <p>Odontología estética y medicina facial no invasiva, en un mismo lugar.</p>
          <div className="footer-social">
            <a href={clinic.instagramUrl} target="_blank" rel="noopener" aria-label="Instagram de Clínica Nova">
              <Icon name="instagram" size={18} />
            </a>
            <a href={clinic.facebookUrl} target="_blank" rel="noopener" aria-label="Facebook de Clínica Nova">
              <Icon name="facebook" size={18} />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h3>Contacto</h3>
          <ul className="footer-contact">
            <li>
              <Icon name="pin" size={16} />
              <span>Av. Santa Fe 3450, piso 2º<br />Palermo, CABA</span>
            </li>
            <li>
              <Icon name="phone" size={16} />
              <a href={`tel:${clinic.phoneHref}`}>{clinic.phone}</a>
            </li>
            <li>
              <Icon name="whatsapp" size={16} />
              <a href={`https://wa.me/${clinic.whatsapp}`} target="_blank" rel="noopener">
                {clinic.whatsappDisplay}
              </a>
            </li>
            <li>
              <Icon name="mail" size={16} />
              <a href={`mailto:${clinic.email}`}>{clinic.email}</a>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Horarios</h3>
          <ul className="footer-hours">
            {clinic.hoursList.map((h) => (
              <li key={h.days}>
                <span>{h.days}</span>
                <span>{h.hours}</span>
              </li>
            ))}
          </ul>
          <a href="#turnos" className="btn btn-primary btn-sm footer-cta">Reservar turno</a>
        </div>

        <div className="footer-col footer-map">
          <h3>Cómo llegar</h3>
          <div className="footer-map-embed">
            <iframe
              src={clinic.mapEmbedUrl}
              title="Mapa de ubicación de Clínica Nova en Av. Santa Fe 3450, Palermo"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          © {new Date().getFullYear()} Clínica Nova. Sitio de portfolio — proyecto ficticio, no
          representa una clínica real. Fotos del equipo bajo licencia Creative Commons —{" "}
          <Link href="/creditos">créditos fotográficos →</Link>
        </p>
      </div>
    </footer>
  );
}
