import { useMemo } from 'react';

/**
 * SeatSelector — интерактивный выбор мест в зале.
 * Демонстрирует useMemo, обработчик onSeatSelect.
 */
function SeatSelector({ rowsCount = 8, seatsPerRow = 10, occupied = [], selected = [], onSeatSelect = () => {}, vipRows = [] }) {
  // Множество занятых мест для быстрой проверки (useMemo)
  const occupiedSet = useMemo(() => new Set(occupied.map((s) => `${s.row}-${s.seat}`)), [occupied]);
  const selectedSet = useMemo(() => new Set(selected.map((s) => `${s.row}-${s.seat}`)), [selected]);

  const rows = Array.from({ length: rowsCount }, (_, i) => i + 1);
  const seats = Array.from({ length: seatsPerRow }, (_, i) => i + 1);

  return (
    <div>
      <div className="screen">ЭКРАН</div>
      <div className="seat-grid">
        {rows.map((row) => (
          <div className="seat-row" key={row}>
            <span className="seat-row__label">{row}</span>
            {seats.map((seat) => {
              const key = `${row}-${seat}`;
              const isOccupied = occupiedSet.has(key);
              const isSelected = selectedSet.has(key);
              const isVip = vipRows.includes(row);

              const className = [
                'seat',
                isVip ? 'seat--vip' : '',
                isOccupied ? 'seat--occupied' : '',
                isSelected ? 'seat--selected' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={key}
                  type="button"
                  className={className}
                  disabled={isOccupied}
                  aria-pressed={isSelected}
                  aria-label={`Ряд ${row}, место ${seat}${isOccupied ? ' (занято)' : ''}`}
                  onClick={() => onSeatSelect({ row, seat })}
                >
                  {seat}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="legend">
        <span className="legend__item"><span className="legend__dot legend__dot--free" /> Свободно</span>
        <span className="legend__item"><span className="legend__dot legend__dot--selected" /> Выбрано</span>
        <span className="legend__item"><span className="legend__dot legend__dot--occupied" /> Занято</span>
        {vipRows.length > 0 && <span className="legend__item"><span className="legend__dot legend__dot--vip" /> VIP</span>}
      </div>
    </div>
  );
}

export default SeatSelector;