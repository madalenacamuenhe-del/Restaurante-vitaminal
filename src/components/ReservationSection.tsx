import { FormEvent, useState } from 'react';
import { Calendar, Clock, MessageCircle, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { buildWhatsappUrl, RESTAURANT_INFO } from '../data/vitaminalData';
import { Reveal } from './Reveal';

export function ReservationSection() {
  const [guestName, setGuestName] = useState('');
  const [guests, setGuests] = useState('2 pessoas');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');

  const buildCustomMessage = () => {
    const parts: string[] = [
      'Olá! Gostaria de fazer uma reserva no restaurante Vitaminal. Podem ajudar-me?',
    ];

    const details: string[] = [];
    if (guestName.trim()) details.push(`Nome: ${guestName.trim()}`);
    if (guests) details.push(`Pessoas: ${guests}`);
    if (preferredDate) details.push(`Data: ${preferredDate}`);
    if (preferredTime) details.push(`Hora: ${preferredTime}`);

    if (details.length > 0) {
      parts.push(`\nDetalhes pretendidos:\n${details.join(' · ')}`);
    }

    return parts.join('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const url = buildWhatsappUrl(buildCustomMessage());
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="reservas"
      className="border-b border-black/15 py-16 text-white sm:py-24"
      style={{
        background:
          'linear-gradient(135deg, var(--brand-primary-dark) 0%, var(--brand-primary) 100%)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Direct WhatsApp CTA */}
          <Reveal className="lg:col-span-6">
            <p className="text-xs font-bold tracking-wider text-[var(--brand-highlight)] uppercase">
              Reservas Diretas
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              Reserve a sua mesa ou encomenda de catering pelo WhatsApp.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85">
              Quer prefira uma mesa na esplanada, um lugar na sala interior para
              o leitão de sábado ou encomendar salgadinhos e tábuas para o seu
              evento, a nossa equipa responde diretamente pelo número oficial{' '}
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

          {/* Right Column: Optional Quick Pre-Fill Card */}
          <Reveal className="lg:col-span-6" delay={0.1}>
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-white/20 bg-black/25 p-6 shadow-xl backdrop-blur-xs sm:p-8"
            >
              <h3 className="font-display text-xl font-bold text-white">
                Personalizar pedido de reserva (opcional)
              </h3>
              <p className="mt-1 text-sm text-white/80">
                Preencha os campos abaixo se desejar enviar data e horário já
                incluídos na mensagem.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="reservation-name"
                    className="block text-xs font-semibold text-white/90"
                  >
                    O seu nome
                  </label>
                  <input
                    id="reservation-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Ex.: Maria João"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/25 bg-black/30 px-3.5 py-2 text-sm text-white placeholder:text-white/45 focus:border-[var(--brand-highlight)] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reservation-guests"
                    className="flex items-center gap-1.5 text-xs font-semibold text-white/90"
                  >
                    <Users
                      className="h-3.5 w-3.5 text-[var(--brand-highlight)]"
                      aria-hidden="true"
                    />
                    <span>Número de pessoas</span>
                  </label>
                  <select
                    id="reservation-guests"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/25 bg-[#2B121B] px-3.5 py-2 text-sm text-white focus:border-[var(--brand-highlight)] focus:outline-none"
                  >
                    <option value="1 pessoa">1 pessoa</option>
                    <option value="2 pessoas">2 pessoas</option>
                    <option value="3 pessoas">3 pessoas</option>
                    <option value="4 pessoas">4 pessoas</option>
                    <option value="5 a 6 pessoas">5 a 6 pessoas</option>
                    <option value="Grupo (7+ pessoas)">Grupo (7+ pessoas)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reservation-date"
                    className="flex items-center gap-1.5 text-xs font-semibold text-white/90"
                  >
                    <Calendar
                      className="h-3.5 w-3.5 text-[var(--brand-highlight)]"
                      aria-hidden="true"
                    />
                    <span>Data pretendida</span>
                  </label>
                  <input
                    id="reservation-date"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/25 bg-black/30 px-3.5 py-2 text-sm text-white focus:border-[var(--brand-highlight)] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="reservation-time"
                    className="flex items-center gap-1.5 text-xs font-semibold text-white/90"
                  >
                    <Clock
                      className="h-3.5 w-3.5 text-[var(--brand-highlight)]"
                      aria-hidden="true"
                    />
                    <span>Hora aproximada (07:30 – 22:30)</span>
                  </label>
                  <input
                    id="reservation-time"
                    type="time"
                    min="07:30"
                    max="22:30"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/25 bg-black/30 px-3.5 py-2 text-sm text-white focus:border-[var(--brand-highlight)] focus:outline-none"
                  />
                </div>
              </div>

              <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-[var(--brand-primary-dark)] transition-colors duration-150 hover:bg-[var(--brand-tint-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MessageCircle
                  className="h-4 w-4 text-[var(--brand-accent)]"
                  aria-hidden="true"
                />
                <span>Enviar Pedido pelo WhatsApp</span>
              </motion.button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
