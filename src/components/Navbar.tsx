import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { useGallery } from '../context/GalleryContext';
import { useReservation } from '../context/ReservationContext';
import { scrollToSection } from '../utils/scroll';
import { VitaminalLogo } from './VitaminalLogo';

const NAV_LINKS = [
  { id: 'inicio', label: 'Início' },
  { id: 'sobre', label: 'Sobre' },
  { id: 'menu', label: 'Menu' },
  { id: 'galeria', label: 'Galeria' },
  { id: 'contactos', label: 'Contactos' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openReservationModal } = useReservation();
  const { openGallerySectionAndViewer } = useGallery();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  const handleNavClick = (sectionId: string, isMobile = false) => {
    if (isMobile) {
      setMobileOpen(false);
    }

    const trigger = () => {
      if (sectionId === 'galeria') {
        openGallerySectionAndViewer(0);
      } else {
        scrollToSection(sectionId);
      }
    };

    if (isMobile) {
      window.setTimeout(trigger, 140);
    } else {
      trigger();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#542C39]/12 bg-[#FDFBF9]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single Brand Wordmark */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('inicio');
          }}
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]"
          aria-label="Vitaminal — Ir para o início"
        >
          <VitaminalLogo variant="dark" size="sm" />
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.id);
              }}
              className="whitespace-nowrap shrink-0 text-sm font-semibold text-[#231419] transition-colors duration-150 hover:text-[var(--brand-primary)] hover:underline hover:decoration-[var(--brand-accent)] hover:decoration-2 hover:underline-offset-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            type="button"
            onClick={openReservationModal}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-[var(--brand-primary-dark)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            Reservar Mesa
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#542C39]/20 text-[var(--brand-primary-dark)] transition-colors hover:bg-[var(--brand-tint-primary)] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-[var(--brand-accent)]"
      />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Navegação móvel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#542C39]/12 bg-[#FDFBF9] md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.id, true);
                  }}
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-semibold text-[#231419] transition-colors hover:bg-[var(--brand-tint-primary)] hover:text-[var(--brand-primary)]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openReservationModal();
                }}
                className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[var(--brand-accent)] px-4 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[var(--brand-accent-hover)]"
              >
                Reservar Mesa
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
