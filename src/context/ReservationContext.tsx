import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export interface ReservationInput {
  guestName: string;
  phone: string;
  guests: string;
  date: string;
  time: string;
  area: string;
  notes: string;
}

export interface ReservationRecord extends ReservationInput {
  id: string;
  code: string;
  createdAt: string;
  persistedOnServer: boolean;
}

interface ReservationContextValue {
  modalOpen: boolean;
  openReservationModal: () => void;
  closeReservationModal: () => void;
  reservations: ReservationRecord[];
  lastConfirmed: ReservationRecord | null;
  clearLastConfirmed: () => void;
  submitReservation: (input: ReservationInput) => Promise<ReservationRecord>;
  removeLocalReservation: (id: string) => void;
}

const STORAGE_KEY = 'vitaminal_reservations_v1';

const ReservationContext = createContext<ReservationContextValue | null>(null);

function loadLocalReservations(): ReservationRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ReservationRecord[]) : [];
  } catch {
    return [];
  }
}

function saveLocalReservations(items: ReservationRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 20)));
  } catch {
    // Ignore quota/storage errors
  }
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function ReservationProvider({ children }: { children: ReactNode }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [reservations, setReservations] = useState<ReservationRecord[]>(() =>
    typeof window !== 'undefined' ? loadLocalReservations() : []
  );
  const [lastConfirmed, setLastConfirmed] = useState<ReservationRecord | null>(
    null
  );

  useEffect(() => {
    saveLocalReservations(reservations);
  }, [reservations]);

  const openReservationModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeReservationModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const clearLastConfirmed = useCallback(() => {
    setLastConfirmed(null);
  }, []);

  const submitReservation = useCallback(
    async (input: ReservationInput): Promise<ReservationRecord> => {
      const guestName = input.guestName.trim();
      const phone = input.phone.trim();
      const guests = input.guests.trim();
      const date = input.date.trim();
      const time = input.time.trim();
      const area = input.area.trim() || 'Sem preferência';
      const notes = input.notes.trim();

      if (guestName.length < 2) {
        throw new Error('Por favor, indique o seu nome completo.');
      }
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 9) {
        throw new Error(
          'Por favor, indique um número de telefone ou WhatsApp válido (mín. 9 dígitos).'
        );
      }
      if (!date) {
        throw new Error('Selecione a data pretendida para a reserva.');
      }
      if (date < getTodayDateString()) {
        throw new Error('A data da reserva não pode ser anterior a hoje.');
      }
      if (!time || time < '07:30' || time > '22:30') {
        throw new Error(
          'O horário de funcionamento é das 07:30 às 22:30. Escolha uma hora dentro deste intervalo.'
        );
      }

      let serverRecord: ReservationRecord | null = null;

      try {
        const res = await fetch('/api/reservations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            guestName,
            phone,
            guests,
            date,
            time,
            area,
            notes,
          }),
        });

        const isJson = res.headers
          .get('content-type')
          ?.includes('application/json');

        if (isJson) {
          const data = (await res.json()) as {
            reservation?: {
              id: string;
              code: string;
              guestName: string;
              phone: string;
              guests: string;
              date: string;
              time: string;
              area: string;
              notes: string;
              createdAt: string;
            };
            error?: string;
          };

          if (!res.ok) {
            throw new Error(data.error || 'Não foi possível registar a reserva.');
          }

          if (data.reservation) {
            serverRecord = {
              ...data.reservation,
              persistedOnServer: true,
            };
          }
        }
      } catch (err) {
        if (err instanceof Error && !err.message.includes('Failed to fetch')) {
          // If the server explicitly rejected validation, propagate that error
          if (
            err.message.includes('Indique') ||
            err.message.includes('Selecione') ||
            err.message.includes('horário') ||
            err.message.includes('Muitos pedidos')
          ) {
            throw err;
          }
        }
      }

      const finalRecord: ReservationRecord = serverRecord || {
        id:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `res-${Date.now()}`,
        code: `VIT-${Math.floor(1000 + Math.random() * 9000)}`,
        guestName,
        phone,
        guests,
        date,
        time,
        area,
        notes,
        createdAt: new Date().toISOString(),
        persistedOnServer: false,
      };

      setReservations((prev) => [finalRecord, ...prev]);
      setLastConfirmed(finalRecord);
      return finalRecord;
    },
    []
  );

  const removeLocalReservation = useCallback((id: string) => {
    setReservations((prev) => prev.filter((item) => item.id !== id));
    setLastConfirmed((prev) => (prev?.id === id ? null : prev));
  }, []);

  return (
    <ReservationContext.Provider
      value={{
        modalOpen,
        openReservationModal,
        closeReservationModal,
        reservations,
        lastConfirmed,
        clearLastConfirmed,
        submitReservation,
        removeLocalReservation,
      }}
    >
      {children}
    </ReservationContext.Provider>
  );
}

export function useReservation(): ReservationContextValue {
  const context = useContext(ReservationContext);
  if (!context) {
    throw new Error('useReservation must be used within ReservationProvider');
  }
  return context;
}
