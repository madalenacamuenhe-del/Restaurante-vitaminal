import { useCallback, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  ExternalLink,
  Images,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GalleryFilterKey, useGallery } from '../context/GalleryContext';
import { useManager } from '../context/ManagerContext';
import {
  GALLERY_PHOTOS,
  GalleryPhoto,
  OFFICIAL_ASSETS,
  RESTAURANT_INFO,
} from '../data/vitaminalData';
import { ManagerPhotoAction } from './ManagerPhotoAction';
import { Reveal, StaggerGroup, StaggerItem } from './Reveal';
import { SafeImage } from './SafeImage';

const GALLERY_FILTERS: { key: GalleryFilterKey; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'espaco', label: 'Espaço & Esplanada' },
  { key: 'equipa', label: 'Equipa & Cozinha' },
  { key: 'sabores', label: 'Pratos & Bar' },
];

function matchesFilter(photo: GalleryPhoto, filter: GalleryFilterKey): boolean {
  if (filter === 'todas') return true;
  if (filter === 'espaco') {
    return ['Interior', 'Esplanada', 'Ambiente'].includes(photo.category);
  }
  if (filter === 'equipa') {
    return ['Equipa', 'Cozinha'].includes(photo.category);
  }
  return ['Gastronomia', 'Pastelaria', 'Bar'].includes(photo.category);
}

export function AboutGallery() {
  const { getPhotoUrl, isCustomPhoto } = useManager();
  const {
    lightboxIndex,
    filterKey,
    setFilterKey,
    openGalleryAt,
    closeGallery,
    setLightboxIndex,
  } = useGallery();

  const aboutImageUrl = getPhotoUrl('about', OFFICIAL_ASSETS.terraceWindow);
  const aboutCustom = isCustomPhoto('about');

  const resolvedGallery: (GalleryPhoto & {
    resolvedSrc: string;
    custom: boolean;
    slotId: string;
    originalIndex: number;
  })[] = GALLERY_PHOTOS.map((photo, originalIndex) => {
    const slotId = `gallery:${photo.id}`;
    const custom = isCustomPhoto(slotId);
    return {
      ...photo,
      slotId,
      custom,
      originalIndex,
      resolvedSrc: getPhotoUrl(slotId, photo.src),
      objectPosition: custom ? 'object-center' : photo.objectPosition,
    };
  });

  const visibleGallery = resolvedGallery.filter((photo) =>
    matchesFilter(photo, filterKey)
  );

  const selectedPhoto =
    lightboxIndex !== null ? resolvedGallery[lightboxIndex] ?? null : null;

  const goPrev = useCallback(() => {
    setLightboxIndex(
      lightboxIndex === null
        ? null
        : (lightboxIndex - 1 + resolvedGallery.length) % resolvedGallery.length
    );
  }, [lightboxIndex, resolvedGallery.length, setLightboxIndex]);

  const goNext = useCallback(() => {
    setLightboxIndex(
      lightboxIndex === null ? null : (lightboxIndex + 1) % resolvedGallery.length
    );
  }, [lightboxIndex, resolvedGallery.length, setLightboxIndex]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeGallery();
      } else if (event.key === 'ArrowLeft') {
        goPrev();
      } else if (event.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, closeGallery, goPrev, goNext]);

  return (
    <section
      id="sobre"
      className="scroll-mt-20 border-b border-[#542C39]/12 py-16 sm:py-24"
      style={{ backgroundColor: 'var(--brand-tint-primary)' }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Story Split */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5" y={22}>
            <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="group relative min-h-[280px] flex-1 overflow-hidden rounded-2xl border border-[#542C39]/12 bg-white shadow-sm">
                <SafeImage
                  src={aboutImageUrl}
                  fallbackSrc={OFFICIAL_ASSETS.terraceWindow}
                  alt="Esplanada exterior do restaurante Vitaminal voltada para o centro pedonal do Lubango"
                  fallbackLabel="Esplanada Vitaminal"
                  className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${aboutCustom ? 'object-center' : 'object-center'}`}
                />
                <div className="absolute top-3 right-3 z-10">
                  <ManagerPhotoAction slotId="about" label="Sobre o Restaurante" />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
                />
                <p className="absolute right-4 bottom-3 left-4 text-xs font-semibold text-white">
                  Esplanada no centro pedonal · Em frente à ANFRA
                </p>
              </div>

              <div className="group relative min-h-[200px] overflow-hidden rounded-2xl border border-[#542C39]/12 bg-white shadow-sm">
                <SafeImage
                  src={OFFICIAL_ASSETS.kitchenTeam}
                  alt="Equipa de cozinha do Vitaminal devidamente equipada e a servir pratos frescos"
                  fallbackLabel="Equipa Vitaminal"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
                />
                <p className="absolute right-4 bottom-3 left-4 text-xs font-semibold text-white">
                  A Nossa Equipa · Cozinha cuidada e serviço próximo
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal className="flex flex-col justify-center lg:col-span-7" delay={0.08}>
            <p className="text-xs font-bold tracking-wider text-[var(--brand-accent)] uppercase">
              Sobre o Restaurante
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--brand-primary-dark)] sm:text-4xl [text-wrap:balance]">
              Uma casa com história no coração do Lubango.
            </h2>

            <div className="mt-5 space-y-4 text-base leading-relaxed text-[#433037]">
              <p>
                Situado na Avenida Comandante Hoji-ya-Henda, no{' '}
                <strong>Prédio do Jinga, em frente à ANFRA</strong>, o{' '}
                <strong>Vitaminal</strong> ({RESTAURANT_INFO.legalAltName}) faz
                parte da história do centro do Lubango — presente desde os
                tempos em que os automóveis ainda circulavam nesta rua hoje
                pedonal.
              </p>
              <p>
                No interior, encontra uma sala climatizada e intimista com
                divisórias em madeira, poltronas em tom vinho e quadros com
                paisagens icónicas da Huíla, como a Serra da Leba e a Senhora do
                Monte. Lá fora, a esplanada acompanha o ritmo tranquilo da
                cidade do pequeno-almoço com café Delta ao jantar.
              </p>
              <p>
                Da fornada própria de pão e bolos diários aos famosos rissóis
                graúdos, pratos tradicionais como o leitão crocante de sábado e
                o bar com cerveja N&apos;Gola de pressão em caneca congelada,
                tudo é preparado na hora pela nossa equipa.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#542C39]/12 pt-6 text-sm font-medium text-[var(--brand-primary-dark)]">
              {RESTAURANT_INFO.amenities.map((amenity, index) => (
                <span key={amenity} className="inline-flex items-center gap-5">
                  <span>{amenity}</span>
                  {index < RESTAURANT_INFO.amenities.length - 1 && (
                    <span aria-hidden="true" className="text-[var(--brand-accent)]">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>

            <div className="mt-6">
              <a
                href={RESTAURANT_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--brand-accent)] transition-colors hover:text-[var(--brand-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]"
              >
                <span>
                  Acompanhar novidades no Instagram ({RESTAURANT_INFO.instagramHandle})
                </span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>

        {/* Photo Gallery */}
        <div
          id="galeria"
          className="mt-16 scroll-mt-24 border-t border-[#542C39]/12 pt-12"
        >
          <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-display text-2xl font-bold tracking-tight text-[var(--brand-primary-dark)]">
                Galeria Real do Espaço, Equipa &amp; Pratos
              </h3>
              <p className="mt-1 text-sm text-[#433037]">
                Fotografias reais do Vitaminal no Lubango. Clique em qualquer
                imagem para abrir e navegar pelo visualizador.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openGalleryAt(0)}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--brand-primary-dark)] whitespace-nowrap shrink-0"
            >
              <Images className="h-4 w-4" aria-hidden="true" />
              <span>Abrir Visualizador ({resolvedGallery.length} fotos)</span>
            </button>
          </Reveal>

          {/* Gallery Category Filters */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {GALLERY_FILTERS.map((f) => {
              const active = filterKey === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilterKey(f.key)}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                      : 'bg-white text-[#433037] border border-[#542C39]/15 hover:bg-[var(--brand-tint-accent)]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <StaggerGroup
            staggerDelay={0.05}
            className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {visibleGallery.map((photo) => (
              <StaggerItem key={photo.id}>
                <div className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#542C39]/12 bg-white shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/5">
                    <button
                      type="button"
                      onClick={() => openGalleryAt(photo.originalIndex)}
                      aria-label={`Ampliar ${photo.caption}`}
                      className="h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
                    >
                      <SafeImage
                        src={photo.resolvedSrc}
                        fallbackSrc={photo.src}
                        alt={photo.alt}
                        fallbackLabel={photo.category}
                        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05] ${photo.objectPosition || 'object-center'}`}
                      />
                      <span className="absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-primary-dark)]/85 text-white opacity-90 transition-all duration-200 group-hover:scale-105 group-hover:opacity-100">
                        <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </button>

                    <div className="absolute top-2 right-2 z-10">
                      <ManagerPhotoAction
                        slotId={photo.slotId}
                        label={photo.category}
                        compact
                      />
                    </div>
                  </div>
                  <div className="p-3.5">
                    <p className="text-xs font-bold text-[var(--brand-accent)]">
                      {photo.category}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[#433037]">
                      {photo.caption}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>

      {/* Animated Lightbox Modal with Thumbnails */}
      <AnimatePresence>
        {selectedPhoto && lightboxIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs sm:p-5"
            onClick={closeGallery}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-[#FDFBF9] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={closeGallery}
                aria-label="Fechar fotografia"
                className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--brand-primary-dark)]/90 text-white transition-colors hover:bg-[var(--brand-primary-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="relative aspect-[16/10] w-full bg-[var(--brand-primary-dark)]">
                <SafeImage
                  src={selectedPhoto.resolvedSrc}
                  fallbackSrc={selectedPhoto.src}
                  alt={selectedPhoto.alt}
                  fallbackLabel={selectedPhoto.caption}
                  className={`h-full w-full object-contain ${selectedPhoto.objectPosition || 'object-center'}`}
                />

                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Fotografia anterior"
                  className="absolute top-1/2 left-3 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Próxima fotografia"
                  className="absolute top-1/2 right-3 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="border-b border-[#542C39]/10 px-5 py-3.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--brand-accent)]">
                      {selectedPhoto.category} · {lightboxIndex + 1} /{' '}
                      {resolvedGallery.length}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-medium text-[#231419]">
                      {selectedPhoto.caption}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeGallery}
                    className="rounded-lg border border-[#542C39]/20 px-3.5 py-2 text-xs font-semibold text-[var(--brand-primary-dark)] hover:bg-[var(--brand-tint-primary)] whitespace-nowrap shrink-0"
                  >
                    Fechar
                  </button>
                </div>
              </div>

              {/* Clickable Thumbnail Strip */}
              <div className="flex items-center gap-2 overflow-x-auto bg-white px-5 py-3">
                {resolvedGallery.map((thumb, idx) => {
                  const isCurrent = idx === lightboxIndex;
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Ver ${thumb.category}: ${thumb.caption}`}
                      className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        isCurrent
                          ? 'border-[var(--brand-accent)] scale-105 shadow-xs'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={thumb.resolvedSrc}
                        fallbackSrc={thumb.src}
                        alt={thumb.alt}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
