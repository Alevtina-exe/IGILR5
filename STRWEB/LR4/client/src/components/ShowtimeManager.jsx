import { useState } from 'react';
import { formatTimeLocal, formatDateLocal } from '../utils/format';

/**
 * ShowtimeManager — стрелочный функциональный компонент.
 * «Управление сеансами» (вариант 16, Кинотеатр).
 * Демонстрирует: стрелочную функцию, useState, обработчик onShowtimeSelect.
 */

const FILTERS = [
  { value: 'all', label: 'Все сеансы' },
  { value: 'today', label: 'Сегодня' },
  { value: 'upcoming', label: 'Ближайшие' },
];

const ShowtimeManager = ({ showtimes = [], onShowtimeSelect = () => {} }) => {
  const [filter, setFilter] = useState('all');

  const today = new Date().toDateString();

  const filtered = showtimes.filter((showtime) => {
    const date = new Date(showtime.startTime);
    if (filter === 'today') return date.toDateString() === today;
    if (filter === 'upcoming') return date >= new Date();
    return true;
  });

  // Передача параметра (сеанса) в обработчик события
  const handleSelect = (showtime) => {
    onShowtimeSelect(showtime);
  };

  return (
    <div>
      <div className="chips" role="tablist" aria-label="Фильтр сеансов" style={{ marginBottom: '1rem' }}>
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`chip${filter === item.value ? ' chip--active' : ''}`}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <strong>Нет доступных сеансов</strong>
          <span>Попробуйте выбрать другой фильтр.</span>
        </div>
      ) : (
        <div className="showtime-list">
          {filtered.map((showtime) => (
            <div className="showtime-item" key={showtime._id || `${showtime.movie?._id}-${showtime.startTime}`}>
              <div className="showtime-item__time">
                <strong>{formatTimeLocal(showtime.startTime)}</strong>
                <div className="muted" style={{ fontSize: '0.82rem' }}>
                  {formatDateLocal(showtime.startTime)}
                </div>
              </div>
              <div className="showtime-item__movie">
                <strong>{showtime.movie?.titleRu || 'Фильм'}</strong>
                <span className="muted" style={{ fontSize: '0.85rem' }}>
                  {showtime.movie?.titleEn} · {showtime.hall?.name}
                </span>
              </div>
              <div className="showtime-item__badges">
                <span className="badge badge--gold">{showtime.ticketPrice} BYN</span>
                {showtime.hall?.capacity && <span className="badge">{showtime.hall.capacity} мест</span>}
              </div>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => handleSelect(showtime)}>
                Выбрать
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShowtimeManager;