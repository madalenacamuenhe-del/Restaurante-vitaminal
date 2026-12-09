import { MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { buildWhatsappUrl, RESTAURANT_INFO } from '../data/vitaminalData';
import { ReservationForm } from './ReservationForm';
import { Reveal } from './Reveal';

export function ReservationSection() {
  return (
    <section
      id="reservas"
      className="scroll-mt-20 border-b border-black/15 py-16 text-white sm:py-24"
      style={{
        background:
          'linear-gradient(135deg, var(--brand-primary-dark) 0%, var(--brand-primary) 100%)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Direct WhatsApp CTA */}
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-bold tracking-wider text-[var(--brand-highlight)] uppercase">
              Reservas Diretas
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              Reserve a sua mesa ou encomenda de catering.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85">
              Quer prefira uma mesa na esplanada, um lugar na sala interior para
              o leitão de sábado ou encomendar salgadinhos e tábuas para o seu
              evento, registe a sua reserva ao lado ou fale diretamente pelo
              número oficial{' '}
              <span className="font-bold text-white tabular-nums">
                {RESTAURANT_INFO.phoneDisplay}
              </span>
              .
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <motion.a
                href={buildWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-[var(--brand-accent)] px-6 py-3.5 text-base font-bold text-white shadow-md transition-colors duration-150 hover:bg-[var(--brand-accent-hover)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>Reservar pelo WhatsApp</span>
              </motion.a>
            </div>

            <p className="mt-4 text-xs text-white/75">
              Atendimento diário das {RESTAURANT_INFO.hoursShort} · Sem taxas de
              reserva
            </p>
          </Reveal>

          {/* Right Column: Validated & Persisted Reservation Form */}
          <Reveal className="lg:col-span-7" delay={0.1}>
            <ReservationForm variant="dark" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
