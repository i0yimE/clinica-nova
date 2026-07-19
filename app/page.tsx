import { BeforeAfter } from "../components/BeforeAfter";
import { BookingProvider } from "../components/BookingContext";
import { BookingWizard } from "../components/BookingWizard";
import { ChatWidget } from "../components/ChatWidget";
import { Faq } from "../components/Faq";
import { Footer } from "../components/Footer";
import { Hero } from "../components/Hero";
import { Icon } from "../components/Icon";
import { Nav } from "../components/Nav";
import { Team } from "../components/Team";
import { Testimonials } from "../components/Testimonials";
import { Treatments } from "../components/Treatments";

export default function Home() {
  return (
    <BookingProvider>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>

      <Nav />

      <main id="contenido">
        <Hero />
        <Treatments />
        <Team />
        <BeforeAfter />
        <Testimonials />
        <Faq />
        <BookingWizard />
      </main>

      <Footer />

      <a href="#turnos" className="fab-cta" aria-label="Reservar turno">
        <Icon name="calendar" size={22} />
      </a>

      <ChatWidget />
    </BookingProvider>
  );
}
