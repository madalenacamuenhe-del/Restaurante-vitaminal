import { Clock, ExternalLink, Instagram, Lock, MapPin, Phone } from 'lucide-react';
import { useGallery } from '../context/GalleryContext';
import { useManager } from '../context/ManagerContext';
import { useReservation } from '../context/ReservationContext';
import { RESTAURANT_INFO } from '../data/vitaminalData';
import { scrollToSection } from '../utils/scroll';
import { Reveal, StaggerGroup, StaggerItem } from './Reveal';
import { VitaminalLogo } from './VitaminalLogo';

export function ContactFooter() {
  const { isManager, setAuthModalOpen, setPanelOpen } = useManager();
  const { openGallerySectionAndViewer } = useGallery();
  const { openReservationModal } = useReservation();

  return (
    <>
      <section
        id="contactos"
        className="scroll-mt-20 border-b border-[#542C39]/12 py-16 sm:py-24"
        style={{ backgroundColor: 'var(--brand-tint-accent)' }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-bold tracking-wider text-[var(--brand-accent)] uppercase">
              Contactos &amp; Localização
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--brand-primary-dark)] sm:text-4xl [text-wrap:balance]">
              Visite o Vitaminal no Prédio do Jinga, em frente à ANFRA.
            </h2>
            <p className="mt-3 text-base text-[#433037]">
              Aberto todos os dias na Avenida Comandante Hoji-ya-Henda, no
              coração pedonal do Lubango.
            </p>
          </Reveal>

          <StaggerGroup
            staggerDelay={0.07}
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {/* Address Card */}
            <StaggerItem>
              <div className="flex h-full flex-col justify-between rounded-2xl border border-[#542C39]/12 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-md">
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-white">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#231419]">
                    Morada
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#433037]">
                    {RESTAURANT_INFO.address}
                  </p>
                  <p className="mt-1 text-xs text-[#6F5961]">
                    {RESTAURANT_INFO.addressDetail}
                  </p>
                </div>

                <a
                  href={RESTAURANT_INFO.googleMapsShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-dark)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
                >
                  <span>Abrir no Google Maps</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </StaggerItem>

            {/* Phone & Instagram Card */}
            <StaggerItem>
              <div className="flex h-full flex-col justify-between rounded-2xl border border-[#542C39]/12 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-md">
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--brand-accent)] text-white">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#231419]">
                    Telefone &amp; Redes Sociais
                  </h3>
                  <a
                    href={RESTAURANT_INFO.phoneHref}
                    className="mt-2 inline-block text-base font-bold text-[#231419] tabular-nums hover:text-[var(--brand-accent)]"
                  >
                    {RESTAURANT_INFO.phoneDisplay}
                  </a>
                  <p className="mt-1 text-xs text-[#6F5961]">
                    Chamadas e reservas diretas pelo WhatsApp
                  </p>
                </div>

                <a
                  href={RESTAURANT_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border-2 border-[var(--brand-accent)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--brand-accent)] transition-colors hover:bg-[var(--brand-tint-accent)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                  <span>Visitar Instagram ({RESTAURANT_INFO.instagramHandle})</span>
                </a>
              </div>
            </StaggerItem>

            {/* Hours Card */}
            <StaggerItem>
              <div className="flex h-full flex-col justify-between rounded-2xl border border-[#542C39]/12 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-md">
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--brand-highlight)] text-[#231419]">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#231419]">
                    Horário de Funcionamento
                  </h3>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-2 border-b border-[#542C39]/10 pb-2">
                      <dt className="text-[#4E3A41]">Segunda a Sexta</dt>
                      <dd className="font-bold text-[var(--brand-primary-dark)] tabular-nums">
                        07:30 – 22:30
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-b border-[#542C39]/10 pb-2">
                      <dt className="text-[#4E3A41]">Sábado (Leitão)</dt>
                      <dd className="font-bold text-[var(--brand-primary-dark)] tabular-nums">
                        07:30 – 22:30
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#4E3A41]">Domingo</dt>
                      <dd className="font-bold text-[var(--brand-primary-dark)] tabular-nums">
                        07:30 – 22:30
                      </dd>
                    </div>
                  </dl>
                </div>

                <p className="mt-6 text-xs text-[#6F5961]">
                  Pequeno-almoço desde as 07:30 · Almoços, lanches e jantares
                </p>
              </div>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-[#FDFBF9] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <VitaminalLogo variant="dark" size="sm" />
            <p className="mt-2 text-xs text-[#6F5961]">
              {RESTAURANT_INFO.legalAltName} · {RESTAURANT_INFO.address}
            </p>
          </div>

          <nav
            aria-label="Links do rodapé"
            className="flex flex-wrap items-center gap-6 text-xs font-semibold text-[#4E3A41]"
          >
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('inicio');
              }}
              className="hover:text-[var(--brand-primary)]"
            >
              Início
            </a>
            <a
              href="#sobre"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sobre');
              }}
              className="hover:text-[var(--brand-primary)]"
            >
              Sobre
            </a>
            <a
              href="#menu"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('menu');
              }}
              className="hover:text-[var(--brand-primary)]"
            >
              Menu
            </a>
            <a
              href="#galeria"
              onClick={(e) => {
                e.preventDefault();
                openGallerySectionAndViewer(0);
              }}
              className="hover:text-[var(--brand-primary)]"
            >
              Galeria
            </a>
            <button
              type="button"
              onClick={openReservationModal}
              className="hover:text-[var(--brand-primary)]"
            >
              Reservas
            </button>
            <a
              href="#contactos"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('contactos');
              }}
              className="hover:text-[var(--brand-primary)]"
            >
              Contactos
            </a>
            <button
              type="button"
              onClick={() =>
                isManager ? setPanelOpen(true) : setAuthModalOpen(true)
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-accent)]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isManager ? 'Gerir Fotos' : 'Área do Gerente'}</span>
            </button>
          </nav>

          <p className="text-xs text-[#6F5961]">
            © {new Date().getFullYear()} Vitaminal · Lubango, Angola
          </p>
        </div>
      </footer>
    </>
  );
}
