import { getUserTimezone, currentDateLocal, currentDateUTC, formatDateTimeUTC } from '../utils/format';

/**
 * Информация о часовом поясе пользователя, текущей дате и времени UTC.
 * Демонстрирует требование отображения дат в часовом поясе пользователя и UTC.
 */
function TimeZoneInfo() {
  const now = new Date().toISOString();

  return (
    <div className="tzinfo">
      <div className="tzinfo__item">
        <span className="tzinfo__label">Часовой пояс пользователя</span>
        <span className="tzinfo__value">{getUserTimezone()}</span>
      </div>
      <div className="tzinfo__item">
        <span className="tzinfo__label">Текущая дата (локальная)</span>
        <span className="tzinfo__value">{currentDateLocal()}</span>
      </div>
      <div className="tzinfo__item">
        <span className="tzinfo__label">Текущая дата (UTC)</span>
        <span className="tzinfo__value">{currentDateUTC()}</span>
      </div>
      <div className="tzinfo__item">
        <span className="tzinfo__label">Текущее время (UTC)</span>
        <span className="tzinfo__value">{formatDateTimeUTC(now)}</span>
      </div>
    </div>
  );
}

export default TimeZoneInfo;