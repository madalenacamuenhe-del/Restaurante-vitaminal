import { ChangeEvent, useRef, useState } from 'react';
import {
  ArrowDownRight,
  CalendarCheck,
  Loader2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useManager } from '../context/ManagerContext';
import { useReservation } from '../context/ReservationContext';
import { OFFICIAL_ASSETS, RESTAURANT_INFO } from '../data/vitaminalData';
import { scrollToSection } from '../utils/scroll';
import { ManagerPhotoAction } from './ManagerPhotoAction';
import { SafeImage } from './SafeImage';
import { VitaminalLogo } from './VitaminalLogo';

const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatVideoTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function Hero() {
  const { getPhotoUrl, isManager } = useManager();
  const { openReservationModal } = useReservation();
  const heroImageUrl = getPhotoUrl('hero', OFFICIAL_ASSETS.loungeCounter);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [videoError, setVideoError] = useState(false);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      setVideoError(false);
      video.muted = isMuted;
      try {
        await video.play();
      } catch {
        // Fallback if browser policy blocks unmuted playback on gesture
        video.muted = true;
        setIsMuted(true);
        try {
          await video.play();
        } catch {
          setVideoError(true);
        }
      }
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleSeek = (event: ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const nextTime = Number(event.target.value);
    if (Number.isFinite(nextTime)) {
      video.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (video.requestFullscreen) {
      void video.requestFullscreen().catch(() => {
        // Ignore if blocked by container
      });
    }
  };

  const retryVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    setVideoError(false);
    setIsBuffering(true);
    video.load();
    void video.play().catch(() => {
      setIsBuffering(false);
    });
  };

  return (
    <section
      id="inicio"
      className="scroll-mt-20 border-b border-[#542C39]/12 pt-8 pb-12 sm:pt-12 sm:pb-16"
      style={{
        background:
          'linear-gradient(180deg, var(--brand-tint-primary) 0%, var(--brand-tint-accent) 42%, #FDFBF9 100%)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Official Logo, Brand Story & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: HERO_EASE }}
            className="flex flex-col justify-between lg:col-span-6 lg:py-3"
          >
            <div>
              <div className="mb-6 flex flex-wrap items-center gap-3.5 text-xs font-semibold tracking-wide text-[var(--brand-primary)]">
                <VitaminalLogo variant="dark" size="lg" showWordmark={false} />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[var(--brand-primary-dark)]">
                    Lubango, Huíla
                  </span>
                  <span aria-hidden="true" className="text-[var(--brand-accent)]">
                    ·
                  </span>
                  <span>Prédio do Jinga</span>
                  <span aria-hidden="true" className="text-[var(--brand-accent)]">
                    ·
                  </span>
                  <span>Em frente à ANFRA</span>
                </div>
                {isManager && (
                  <ManagerPhotoAction slotId="logo" label="Logótipo" compact />
                )}
              </div>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.65rem)] leading-[1.06] font-bold tracking-tight text-[var(--brand-primary-dark)] [text-wrap:balance]">
                Vitaminal: tradição, sabor fresco e hospitalidade no centro do
                Lubango.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#433037] sm:text-lg">
                Conhecido como <strong>Vitamina L · Restaurante &amp; Snack</strong>
                , o nosso espaço na Avenida Comandante Hoji-ya-Henda recebe-o
                desde as primeiras horas com café Delta, rissóis graúdos, pão e
                pastelaria de fabrico próprio, pratos de forno, leitão aos
                sábados e cerveja N&apos;Gola de pressão em caneca congelada.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <motion.a
                href="#menu"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('menu');
                }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--brand-accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[var(--brand-accent-hover)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary-dark)]"
              >
                <span>Ver Menu</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </motion.a>

              <motion.button
                type="button"
                onClick={openReservationModal}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border-2 border-[var(--brand-primary)] bg-white px-6 py-3 text-sm font-semibold text-[var(--brand-primary)] transition-colors duration-150 hover:bg-[var(--brand-tint-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
              >
                <CalendarCheck
                  className="h-4 w-4 text-[var(--brand-accent)]"
                  aria-hidden="true"
                />
                <span>Reservar Mesa</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Right Column: Official Video Tour + Real Interior & Dish Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: HERO_EASE }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-12 lg:col-span-6"
          >
            {/* Official Vertical Tour Video (Faststart Baseline H.264 + AAC-LC) */}
            <div className="relative aspect-[9/16] max-h-[480px] w-full overflow-hidden rounded-2xl border border-[#542C39]/15 bg-[var(--brand-primary-dark)] shadow-lg sm:col-span-6 sm:max-h-none">
              <video
                ref={videoRef}
                poster={OFFICIAL_ASSETS.videoPoster}
                playsInline
                preload="auto"
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration;
                  if (Number.isFinite(dur)) setDuration(dur);
                }}
                onTimeUpdate={(e) => {
                  setCurrentTime(e.currentTarget.currentTime);
                }}
                onPlay={() => {
                  setIsPlaying(true);
                  setIsBuffering(false);
                }}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  setIsPlaying(false);
                  setIsBuffering(false);
                }}
                onWaiting={() => setIsBuffering(true)}
                onPlaying={() => {
                  setIsBuffering(false);
                  setIsPlaying(true);
                }}
                onCanPlay={() => setIsBuffering(false)}
                onStalled={() => {
                  setIsBuffering(true);
                }}
                onError={() => {
                  setIsBuffering(false);
                  setIsPlaying(false);
                  setVideoError(true);
                }}
                onClick={() => void togglePlay()}
                className="h-full w-full cursor-pointer object-cover"
                aria-label="Vídeo oficial de apresentação do restaurante Vitaminal no Lubango"
              >
                <source src={OFFICIAL_ASSETS.tourVideo} type="video/mp4" />
                <source src={OFFICIAL_ASSETS.tourVideoFallback} type="video/mp4" />
              </video>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
              />

              {/* Center Buffering / Retry Overlay */}
              {isBuffering && !videoError && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                  <Loader2
                    className="h-9 w-9 animate-spin text-white"
                    aria-hidden="true"
                  />
                </div>
              )}

              {videoError && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/75 p-5 text-center text-white">
                  <p className="text-xs font-medium">
                    O vídeo sofreu uma interrupção de ligação.
                  </p>
                  <button
                    type="button"
                    onClick={retryVideo}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Recarregar vídeo</span>
                  </button>
                </div>
              )}

              {/* Bottom Controls + Seekbar */}
              <div className="absolute right-3 bottom-3 left-3 z-10 space-y-2">
                {duration > 0 && (
                  <div className="flex items-center gap-2 text-[11px] font-medium text-white/95 tabular-nums">
                    <span>{formatVideoTime(currentTime)}</span>
                    <input
                      type="range"
                      min={0}
                      max={duration}
                      step={0.25}
                      value={currentTime}
                      onChange={handleSeek}
                      aria-label="Progresso do vídeo"
                      className="h-1.5 flex-1 cursor-pointer accent-[var(--brand-highlight)]"
                    />
                    <span>{formatVideoTime(duration)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void togglePlay()}
                    aria-label={
                      isPlaying
                        ? 'Pausar vídeo do Vitaminal'
                        : 'Reproduzir vídeo do Vitaminal'
                    }
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--brand-primary)]/95 px-3 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur-xs transition-transform hover:scale-[1.02] hover:bg-[var(--brand-primary-dark)]"
                  >
                    {isPlaying ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play
                        className="h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      />
                    )}
                    <span>{isPlaying ? 'Pausar' : 'Ver Tour'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={
                        isMuted ? 'Ativar som do vídeo' : 'Silenciar vídeo'
                      }
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/80"
                    >
                      {isMuted ? (
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleFullscreen}
                      aria-label="Ecrã inteiro"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/80"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Secondary Stacked Real Photos */}
            <div className="flex flex-col gap-4 sm:col-span-6">
              <div className="group relative min-h-[215px] flex-1 overflow-hidden rounded-2xl border border-[#542C39]/12 bg-[var(--brand-tint-primary)] shadow-md">
                <SafeImage
                  src={heroImageUrl}
                  fallbackSrc={OFFICIAL_ASSETS.loungeCounter}
                  alt="Salão e balcão do restaurante Vitaminal com poltronas em tom vinho"
                  fallbackLabel="Vitaminal — Salão Principal"
                  priority
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute top-3 right-3 z-10">
                  <ManagerPhotoAction
                    slotId="hero"
                    label="Fotografia Principal"
                    compact
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
                />
                <p className="absolute right-4 bottom-3 left-4 text-xs font-semibold text-white">
                  Salão &amp; Balcão · Poltronas vinho e divisórias em madeira
                </p>
              </div>

              <div className="group relative min-h-[195px] overflow-hidden rounded-2xl border border-[#542C39]/12 bg-[var(--brand-tint-accent)] shadow-md">
                <SafeImage
                  src={OFFICIAL_ASSETS.leitaoSabado}
                  alt="Prato de leitão crocante servido com arroz de feijão, batata chips, salada e laranja"
                  fallbackLabel="Leitão de Sábado"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
                />
                <p className="absolute right-4 bottom-3 left-4 text-xs font-semibold text-white">
                  Especialidade de Sábado · Leitão crocante e suculento
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Information Strip */}
        <motion.dl
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22, ease: HERO_EASE }}
          className="mt-10 grid grid-cols-2 gap-6 border-t border-[#542C39]/12 pt-8 lg:grid-cols-4"
        >
          <div>
            <dt className="text-xs font-semibold text-[var(--brand-primary)]">
              Horário Diário
            </dt>
            <dd className="mt-1 font-display text-lg font-bold text-[#231419] tabular-nums">
              {RESTAURANT_INFO.hoursShort}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold text-[var(--brand-primary)]">
              Localização
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#231419] sm:text-base">
              Prédio do Jinga · Av. Hoji-ya-Henda
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold text-[var(--brand-primary)]">
              {RESTAURANT_INFO.ratingSource}
            </dt>
            <dd className="mt-1 font-display text-lg font-bold text-[var(--brand-accent)] tabular-nums">
              {RESTAURANT_INFO.ratingScore}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold text-[var(--brand-primary)]">
              Espaço &amp; Serviço
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#231419] sm:text-base">
              Sala climatizada &amp; Esplanada
            </dd>
          </div>
        </motion.dl>
      </div>
    </section>
  );
}
