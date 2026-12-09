import { FormEvent, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  getTodayDateString,
  ReservationRecord,
  useReservation,
} from '../context/ReservationContext';
import { buildWhatsappUrl } from '../data/vitaminalData';

interface ReservationFormProps {
  variant?: 'dark' | 'light';
  onConfirmed?: (record: ReservationRecord) => void;
}

export function ReservationForm({
  variant = 'dark',
  onConfirmed,
}: ReservationFormProps) {
  const {
    reservations,
    lastConfirmed,
    clearLastConfirmed,
    submitReservation,
    removeLocalReservation,
  } = useReservation();

  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState('2 pessoas');
  const [date, setDate] = useState(getTodayDateString());
  const [time, setTime] = useState('13:00');
  const [area, setArea] = useState('Sem preferência');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] =
    useState<ReservationRecord | null>(null);

  const activeReceipt = submittedRecord || lastConfirmed;
  const isDark = variant === 'dark';

  const labelClass = isDark ? 'text-white/90' : 'text-[#231419]';
  const mutedClass = isDark ? 'text-white/75' : 'text-[#4E3A41]';
  const inputClass = isDark
    ? 'mt-1.5 min-h-[44px] w-full rounded-lg border border-white/25 bg-black/30 px-3.5 py-2 text-sm text-white placeholder:text-white/45 focus:border-[var(--brand-highlight)] focus:outline-none'
    : 'mt-1.5 min-h-[44px] w-full rounded-lg border border-[#542C39]/25 bg-white px-3.5 py-2 text-sm text-[#231419] placeholder:text-[#6F5961] focus:border-[var(--brand-accent)] focus:outline-none';
  const selectBgClass = isDark ? 'bg-[#2B121B]' : 'bg-white';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const created = await submitReservation({
        guestName,
        phone,
        guests,
        date,
        time,
        area,
        notes,
      });
      setSubmittedRecord(created);
      onConfirmed?.(created);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a reserva. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetReceipt = () => {
    setSubmittedRecord(null);
    clearLastConfirmed();
    setError(null);
  };

  if (activeReceipt) {
    const whatsappConfirmText = [
      `Olá! Acabei de registar uma reserva no site do Vitaminal (Ref.: ${activeReceipt.code}).`,
      `Nome: ${activeReceipt.guestName}`,
      `Telefone: ${activeReceipt.phone}`,
      `Pessoas: ${activeReceipt.guests}`,
      `Data: ${activeReceipt.date} às ${activeReceipt.time}`,
      `Espaço: ${activeReceipt.area}`,
      activeReceipt.notes ? `Obs.: ${activeReceipt.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return (
      <div
        className={`rounded-2xl border p-6 sm:p-8 ${
          isDark
            ? 'border-white/20 bg-black/30 text-white backdrop-blur-xs'
            : 'border-[#542C39]/15 bg-[#FDFBF9] text-[#231419]'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p
              className={`text-xs font-bold tracking-wider uppercase ${
                isDark ? 'text-emerald-300' : 'text-emerald-700'
              }`}
            >
              Reserva Registada · Ref. {activeReceipt.code}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold">
              Pedido confirmado para {activeReceipt.guestName}
            </h3>
            <p className={`mt-1 text-sm ${mutedClass}`}>
              A sua reserva ficou guardada com a referência{' '}
              <strong className={isDark ? 'text-white' : 'text-[#231419]'}>
                {activeReceipt.code}
              </strong>
              . Para atendimento imediato, envie também esta confirmação pelo
              WhatsApp oficial.
            </p>
          </div>
        </div>

        <dl
          className={`mt-5 grid grid-cols-2 gap-3 rounded-xl border p-4 text-sm ${
            isDark
              ? 'border-white/15 bg-white/5'
              : 'border-[#542C39]/12 bg-white'
          }`}
        >
          <div>
            <dt className={`text-xs ${mutedClass}`}>Data &amp; Hora</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">
              {activeReceipt.date} · {activeReceipt.time}
            </dd>
          </div>
          <div>
            <dt className={`text-xs ${mutedClass}`}>Pessoas</dt>
            <dd className="mt-0.5 font-semibold">{activeReceipt.guests}</dd>
          </div>
          <div>
            <dt className={`text-xs ${mutedClass}`}>Telefone</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">
              {activeReceipt.phone}
            </dd>
          </div>
          <div>
            <dt className={`text-xs ${mutedClass}`}>Zona</dt>
            <dd className="mt-0.5 font-semibold">{activeReceipt.area}</dd>
          </div>
          {activeReceipt.notes && (
            <div className="col-span-2">
              <dt className={`text-xs ${mutedClass}`}>Observações</dt>
              <dd className="mt-0.5 text-xs">{activeReceipt.notes}</dd>
            </div>
          )}
        </dl>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a
            href={buildWhatsappUrl(whatsappConfirmText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--brand-accent)] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--brand-accent-hover)]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Confirmar no WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleResetReceipt}
            className={`inline-flex min-h-[46px] items-center justify-center rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
              isDark
                ? 'border-white/25 text-white hover:bg-white/10'
                : 'border-[#542C39]/25 text-[#231419] hover:bg-[var(--brand-tint-primary)]'
            }`}
          >
            Fazer nova reserva
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border p-6 sm:p-8 ${
        isDark
          ? 'border-white/20 bg-black/25 shadow-xl backdrop-blur-xs'
          : 'border-[#542C39]/12 bg-[#FDFBF9]'
      }`}
    >
      <h3
        className={`font-display text-xl font-bold ${
          isDark ? 'text-white' : 'text-[#231419]'
        }`}
      >
        Dados da Reserva
      </h3>
      <p className={`mt-1 text-sm ${mutedClass}`}>
        Preencha os campos obrigatórios para registar e guardar a sua mesa no
        Vitaminal.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`res-name-${variant}`}
              className={`flex items-center gap-1.5 text-xs font-semibold ${labelClass}`}
            >
              <User
                className="h-3.5 w-3.5 text-[var(--brand-highlight)]"
                aria-hidden="true"
              />
              <span>Nome completo *</span>
            </label>
            <input
              id={`res-name-${variant}`}
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Ex.: Maria João"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor={`res-phone-${variant}`}
              className={`flex items-center gap-1.5 text-xs font-semibold ${labelClass}`}
            >
              <Phone
                className="h-3.5 w-3.5 text-[var(--brand-highlight)]"
                aria-hidden="true"
              />
              <span>Telefone / WhatsApp *</span>
            </label>
            <input
              id={`res-phone-${variant}`}
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ex.: +244 923 000 000"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor={`res-guests-${variant}`}
              className={`flex items-center gap-1.5 text-xs font-semibold ${labelClass}`}
            >
              <Users
                className="h-3.5 w-3.5 text-[var(--brand-highlight)]"
                aria-hidden="true"
              />
              <span>Número de pessoas *</span>
            </label>
            <select
              id={`res-guests-${variant}`}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className={`${inputClass} ${selectBgClass}`}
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
              htmlFor={`res-area-${variant}`}
              className={`flex items-center gap-1.5 text-xs font-semibold ${labelClass}`}
            >
              <MapPin
                className="h-3.5 w-3.5 text-[var(--brand-highlight)]"
                aria-hidden="true"
              />
              <span>Preferência de espaço</span>
            </label>
            <select
              id={`res-area-${variant}`}
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className={`${inputClass} ${selectBgClass}`}
            >
              <option value="Sem preferência">Sem preferência</option>
              <option value="Sala climatizada">Sala climatizada</option>
              <option value="Esplanada">Esplanada</option>
            </select>
          </div>

          <div>
            <label
              htmlFor={`res-date-${variant}`}
              className={`flex items-center gap-1.5 text-xs font-semibold ${labelClass}`}
            >
              <Calendar
                className="h-3.5 w-3.5 text-[var(--brand-highlight)]"
                aria-hidden="true"
              />
              <span>Data pretendida *</span>
            </label>
            <input
              id={`res-date-${variant}`}
              type="date"
              required
              min={getTodayDateString()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor={`res-time-${variant}`}
              className={`flex items-center gap-1.5 text-xs font-semibold ${labelClass}`}
            >
              <Clock
                className="h-3.5 w-3.5 text-[var(--brand-highlight)]"
                aria-hidden="true"
              />
              <span>Hora (07:30 – 22:30) *</span>
            </label>
            <input
              id={`res-time-${variant}`}
              type="time"
              required
              min="07:30"
              max="22:30"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor={`res-notes-${variant}`}
              className={`block text-xs font-semibold ${labelClass}`}
            >
              Observações (opcional)
            </label>
            <input
              id={`res-notes-${variant}`}
              type="text"
              maxLength={200}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Leitão de sábado, mesa tranquila, celebração..."
              className={inputClass}
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900"
          >
            {error}
          </p>
        )}

        <motion.button
          type="submit"
          disabled={submitting}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.16 }}
          className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold shadow-sm transition-colors duration-150 disabled:opacity-65 ${
            isDark
              ? 'bg-white text-[var(--brand-primary-dark)] hover:bg-[var(--brand-tint-accent)]'
              : 'bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]'
          }`}
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className={`h-4 w-4 ${isDark ? 'text-[var(--brand-accent)]' : 'text-white'}`}
              aria-hidden="true"
            />
          )}
          <span>
            {submitting ? 'A registar reserva...' : 'Confirmar Reserva de Mesa'}
          </span>
        </motion.button>
      </form>

      {reservations.length > 0 && (
        <div
          className={`mt-5 border-t pt-4 ${
            isDark ? 'border-white/15' : 'border-[#542C39]/12'
          }`}
        >
          <p className={`text-xs font-semibold ${mutedClass}`}>
            As suas reservas guardadas ({reservations.length})
          </p>
          <ul className="mt-2 space-y-2">
            {reservations.slice(0, 2).map((item) => (
              <li
                key={item.id}
                className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs ${
                  isDark ? 'bg-white/10 text-white' : 'bg-white text-[#231419] border border-[#542C39]/10'
                }`}
              >
                <span className="truncate">
                  <strong>{item.code}</strong> · {item.date} {item.time} ({item.guests})
                </span>
                <button
                  type="button"
                  onClick={() => removeLocalReservation(item.id)}
                  aria-label={`Remover reserva ${item.code}`}
                  className="shrink-0 opacity-75 hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
