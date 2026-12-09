import { useEffect } from 'react';
import { CalendarCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useReservation } from '../context/ReservationContext';
import { ReservationForm } from './ReservationForm';

export function ReservationModal() {
  const { modalOpen, closeReservationModal } = useReservation();

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeReservationModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, closeReservationModal]);

  return (
    <AnimatePresence>
      {modalOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Reservar Mesa no Vitaminal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={closeReservationModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#542C39]/15 bg-[#FDFBF9] p-5 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-white">
                  <CalendarCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wider text-[var(--brand-accent)] uppercase">
                    Vitaminal · Lubango
                  </p>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#231419]">
                    Reservar Mesa
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={closeReservationModal}
                aria-label="Fechar janela de reserva"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#4E3A41] transition-colors hover:bg-[var(--brand-tint-primary)] hover:text-[#231419]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <ReservationForm variant="light" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
