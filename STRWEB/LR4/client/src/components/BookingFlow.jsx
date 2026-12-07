import { useEffect, useRef, useState } from 'react';
import { ticketsApi, showtimesApi } from '../api';
import SeatSelector from './SeatSelector';
import { useAuth } from '../context/AuthContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { formatPrice, formatDateTimeLocal } from '../utils/format';
import { BOOKING_STATE_KEY } from '../utils/constants';

// Длительность демонстрационного бронирования до автоматического освобождения
const RELEASE_AFTER_SECONDS = 120;

/**
 * BookingFlow — полный процесс покупки билетов.
 * - Promise-цепочка: выбор места → бронирование → оплата → отправка билета (async/await).
 * - setTimeout: автоматическое освобождение забронированных билетов при неоплате.
 * - localStorage: сохранение состояния таймера бронирования между перезагрузками.
 */
function BookingFlow({ showtime, onTicketBook = () => {} }) {
  const { isAuthenticated } = useAuth();

  const [hall, setHall] = useState(null);
  const [occupied, setOccupied] = useState([]);
  const [selected, setSelected] = useState([]);
  const [step, setStep] = useState(1);
  const [finalTickets, setFinalTickets] = useState(null);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Состояние брони сохраняется в localStorage (переживает перезагрузку страницы)
  const [reservation, setReservation] = useLocalStorage(BOOKING_STATE_KEY, null);
  const releasingRef = useRef(false);

  const reloadSeats = async () => {
    try {
      const res = await showtimesApi.seats(showtime._id);
      setHall(res.data.hall);
      setOccupied(res.data.occupied);
    } catch (err) {
      setError(err?.response?.data?.message || 'Не удалось загрузить схему зала');
    }
  };

  // Загрузка схемы зала
  useEffect(() => {
    reloadSeats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showtime._id]);

  // Возобновление таймера из localStorage, если бронь ещё актуальна
  useEffect(() => {
    if (!reservation || reservation.showtimeId !== showtime._id) {
      setSecondsLeft(0);
      return;
    }
    const remaining = Math.max(0, Math.round((new Date(reservation.deadline).getTime() - Date.now()) / 1000));
    setSecondsLeft(remaining);
    if (remaining <= 0) {
      releaseReservation('Ответное бронирование истекло. Места освобождены.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reservation, showtime._id]);

  // setTimeout: автоматическое освобождение мест по истечении срока брони
  useEffect(() => {
    if (!reservation || reservation.showtimeId !== showtime._id) return;

    const ms = Math.max(0, new Date(reservation.deadline).getTime() - Date.now());
    const timer = setTimeout(() => {
      releaseReservation('Бронь автоматически снята по таймеру (setTimeout): оплата не поступила вовремя.');
    }, ms);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reservation, showtime._id]);

  // setInterval: только для обновления счётчика на экране
  useEffect(() => {
    if (!reservation || reservation.showtimeId !== showtime._id) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        const next = Math.max(0, prev - 1);
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [reservation, showtime._id]);

  const releaseReservation = async (message) => {
    if (releasingRef.current) return;
    releasingRef.current = true;
    try {
      const ids = reservation?.ticketIds || [];
      await Promise.all(ids.map((id) => ticketsApi.release(id).catch(() => null)));
      setInfo(message);
    } catch {
      /* ignore */
    } finally {
      setReservation(null);
      setSelected([]);
      setStep(1);
      releasingRef.current = false;
      await reloadSeats();
    }
  };

  // Обработчик onSeatSelect
  const handleSeatSelect = (seat) => {
    setSelected((prev) => {
      const exists = prev.some((s) => s.row === seat.row && s.seat === seat.seat);
      if (exists) return prev.filter((s) => !(s.row === seat.row && s.seat === seat.seat));
      return [...prev, seat];
    });
  };

  // Симуляция оплаты (асинхронный шаг Promise-цепочки)
  const simulatePayment = () =>
    new Promise((resolve) => setTimeout(() => resolve({ paid: true }), 1400));

  // Promise-цепочка: выбор места → бронирование → оплата → отправка билета
  const runPurchaseChain = async () => {
    setError(null);
    setInfo(null);

    if (!isAuthenticated) {
      setError('Для покупки билетов войдите в систему.');
      return;
    }
    // Шаг 1 — выбор места
    if (selected.length === 0) {
      setError('Выберите хотя бы одно место в зале.');
      return;
    }

    setStep(1);
    try {
      // Шаг 2 — бронирование
      const reserved = await ticketsApi.reserve({ showtime: showtime._id, seats: selected });
      const deadline = new Date(Date.now() + RELEASE_AFTER_SECONDS * 1000).toISOString();
      setReservation({
        showtimeId: showtime._id,
        ticketIds: reserved.data.map((t) => t._id),
        deadline,
      });
      setSecondsLeft(RELEASE_AFTER_SECONDS);
      await reloadSeats();
      setStep(2);

      // Шаг 3 — оплата (симуляция)
      await simulatePayment();
      setStep(3);

      // Шаг 4 — отправка билета (подтверждение оплаты)
      const paid = await ticketsApi.pay(reserved.data.map((t) => t._id));
      setReservation(null);
      setFinalTickets(paid.data);
      setStep(4);
      onTicketBook(paid.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Ошибка при бронировании');
      setStep(1);
    }
  };

  // Отдельная демонстрация setTimeout: только бронь (без оплаты) → автоосвобождение
  const reserveOnly = async () => {
    setError(null);
    setInfo(null);
    if (!isAuthenticated) {
      setError('Для бронирования войдите в систему.');
      return;
    }
    if (selected.length === 0) {
      setError('Выберите места для бронирования.');
      return;
    }
    try {
      const reserved = await ticketsApi.reserve({ showtime: showtime._id, seats: selected });
      const deadline = new Date(Date.now() + RELEASE_AFTER_SECONDS * 1000).toISOString();
      setReservation({ showtimeId: showtime._id, ticketIds: reserved.data.map((t) => t._id), deadline });
      setSecondsLeft(RELEASE_AFTER_SECONDS);
      setStep(2);
      await reloadSeats();
    } catch (err) {
      setError(err?.response?.data?.message || 'Не удалось забронировать');
    }
  };

  const totalPrice = selected.length * (showtime.ticketPrice || 0);
  const vipRows = hall?.name?.toLowerCase().includes('vip') ? [1, 2] : [];

  // Итоговые билеты
  if (finalTickets) {
    return (
      <div className="panel" style={{ animation: 'fadeUp 0.5s ease' }}>
        <h3 className="panel__title">🎫 Билеты отправлены!</h3>
        <p className="panel__hint">
          Покупка завершена. Ваши электронные билеты ({formatDateTimeLocal(showtime.startTime)}):
        </p>
        <div className="showtime-list" style={{ marginBottom: '1rem' }}>
          {finalTickets.map((ticket) => (
            <div className="showtime-item" key={ticket._id}>
              <div className="showtime-item__movie">
                <strong>{ticket.showtime?.movie?.titleRu}</strong>
                <span className="muted">Ряд {ticket.row}, место {ticket.seat} · {ticket.showtime?.hall?.name}</span>
              </div>
              <span className="badge badge--green">Оплачено</span>
              <span className="badge badge--gold">{formatPrice(ticket.showtime?.ticketPrice)}</span>
            </div>
          ))}
        </div>
        <button type="button" className="btn btn--primary" onClick={onTicketBook ? () => onTicketBook(finalTickets) : undefined}>
          Готово
        </button>
      </div>
    );
  }

  return (
    <div className="booking-layout">
      <div>
        <SeatSelector
          rowsCount={hall?.rowsCount || 8}
          seatsPerRow={hall?.seatsPerRow || 10}
          occupied={occupied}
          selected={selected}
          vipRows={vipRows}
          onSeatSelect={handleSeatSelect}
        />
      </div>

      <aside className="card summary-card">
        <h3>Оформление билета</h3>

        <div className="stepper">
          <StepperItem num={1} label="Места" state={step === 1 ? 'active' : step > 1 ? 'done' : ''} />
          <StepperItem num={2} label="Бронь" state={step === 2 ? 'active' : step > 2 ? 'done' : ''} />
          <StepperItem num={3} label="Оплата" state={step === 3 ? 'active' : step > 3 ? 'done' : ''} />
          <StepperItem num={4} label="Билет" state={step === 4 ? 'active' : step > 4 ? 'done' : ''} />
        </div>

        <div className="summary-row">
          <span className="summary-row__label">Фильм</span>
          <span className="summary-row__value">{showtime.movie?.titleRu}</span>
        </div>
        <div className="summary-row">
          <span className="summary-row__label">Зал / время</span>
          <span className="summary-row__value">{hall?.name} · {formatDateTimeLocal(showtime.startTime)}</span>
        </div>
        <div className="summary-row">
          <span className="summary-row__label">Выбрано мест</span>
          <span className="summary-row__value">{selected.length}</span>
        </div>
        <div className="summary-row">
          <span className="summary-row__label">Итого</span>
          <span className="summary-row__value text-accent">{formatPrice(totalPrice)}</span>
        </div>

        {reservation && secondsLeft > 0 && (
          <div className="summary-row">
            <span className="summary-row__label">Оплатить до (таймер)</span>
            <span className={`timer${secondsLeft <= 15 ? ' timer--danger' : ''}`}>
              ⏱ 00:{String(secondsLeft).padStart(2, '0')}
            </span>
          </div>
        )}

        {error && <div className="alert alert--error" style={{ marginTop: '1rem' }}>{error}</div>}
        {info && <div className="alert alert--info" style={{ marginTop: '1rem' }}>{info}</div>}

        {!isAuthenticated && (
          <div className="alert alert--info" style={{ marginTop: '1rem' }}>
            Гости могут просматривать зал. Для бронирования войдите в систему.
          </div>
        )}

        {!reservation ? (
          <button type="button" className="btn btn--primary btn--block" onClick={runPurchaseChain} style={{ marginTop: '1rem' }}>
            Забронировать и оплатить (Promise)
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--primary" onClick={runPurchaseChain}>
              Оплатить сейчас
            </button>
            <button type="button" className="btn btn--danger" onClick={() => releaseReservation('Бронь отменена пользователем.')}>
              Освободить
            </button>
          </div>
        )}

        <button
          type="button"
          className="btn btn--ghost btn--block"
          onClick={reserveOnly}
          style={{ marginTop: '0.7rem' }}
          disabled={Boolean(reservation)}
        >
          Только бронь (демо setTimeout-освобождения)
        </button>
      </aside>
    </div>
  );
}

// Вложенный презентационный компонент шага
function StepperItem({ num, label, state }) {
  return (
    <div className={`step step--${state}`}>
      <span className="step__num">{num}</span>
      {label}
    </div>
  );
}

export default BookingFlow;