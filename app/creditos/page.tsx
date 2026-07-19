import type { Metadata } from "next";
import Link from "next/link";
import { photoCredits } from "../../lib/data";

export const metadata: Metadata = {
  title: "Créditos fotográficos · Clínica Nova",
  robots: { index: false },
};

export default function CreditosPage() {
  return (
    <main className="container credits-main">
      <Link className="credits-back" href="/">← Volver al sitio</Link>
      <p className="kicker">Transparencia</p>
      <h1>Créditos fotográficos</h1>
      <p className="section-lede">
        Las fotos del equipo son imágenes de stock bajo licencias Creative Commons, usadas para
        ilustrar este proyecto de portfolio. No corresponden a personas reales vinculadas a
        &ldquo;Clínica Nova&rdquo;.
      </p>
      <ul className="credits-list">
        {photoCredits.map((c) => (
          <li key={c.id}>
            <strong>{c.title}</strong>
            por{" "}
            <a href={c.creatorUrl} target="_blank" rel="noopener">{c.creator}</a>
            {" · "}{c.source}{" · "}
            <a href={c.licenseUrl} target="_blank" rel="noopener">{c.license} {c.licenseVersion}</a>
            {" · "}
            <a href={c.sourceUrl} target="_blank" rel="noopener">Ver original ↗</a>
          </li>
        ))}
      </ul>
    </main>
  );
}
