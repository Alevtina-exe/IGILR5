import { useState } from 'react';

// Переводит ISO-строку в формат для <input type="datetime-local">
function toLocalInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}T${pad(local.getHours())}:${pad(local.getMinutes())}`;
}

/**
 * ShowtimeForm — форма добавления/редактирования сеанса.
 */
function ShowtimeForm({ initial = null, movies = [], halls = [], onSave = () => {}, onCancel = () => {} }) {
  const [form, setForm] = useState({
    movie: initial?.movie?._id || initial?.movie || '',
    hall: initial?.hall?._id || initial?.hall || '',
    startTime: toLocalInputValue(initial?.startTime),
    ticketPrice: initial?.ticketPrice ?? '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.movie) next.movie = 'Выберите фильм';
    if (!form.hall) next.hall = 'Выберите зал';
    if (!form.startTime) next.startTime = 'Укажите дату и время';
    const price = Number(form.ticketPrice);
    if (form.ticketPrice === '' || !Number.isFinite(price) || price < 0) next.ticketPrice = 'Цена — неотрицательное число';

    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await onSave({
        movie: form.movie,
        hall: form.hall,
        startTime: new Date(form.startTime).toISOString(),
        ticketPrice: price,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h3 className="panel__title">{initial ? 'Редактирование сеанса' : 'Новый сеанс'}</h3>

      <div className="field">
        <label className="field__label">Фильм *</label>
        <select className="select" value={form.movie} onChange={handleChange('movie')}>
          <option value="">— выберите фильм —</option>
          {movies.map((movie) => (
            <option key={movie._id} value={movie._id}>
              {movie.titleRu} ({movie.titleEn})
            </option>
          ))}
        </select>
        {errors.movie && <span className="field__error">{errors.movie}</span>}
      </div>

      <div className="field">
        <label className="field__label">Зал *</label>
        <select className="select" value={form.hall} onChange={handleChange('hall')}>
          <option value="">— выберите зал —</option>
          {halls.map((hall) => (
            <option key={hall._id} value={hall._id}>
              {hall.name} ({hall.capacity} мест)
            </option>
          ))}
        </select>
        {errors.hall && <span className="field__error">{errors.hall}</span>}
      </div>

      <div className="field">
        <label className="field__label">Дата и время начала (локальные) *</label>
        <input className="input" type="datetime-local" value={form.startTime} onChange={handleChange('startTime')} />
        {errors.startTime && <span className="field__error">{errors.startTime}</span>}
      </div>

      <div className="field">
        <label className="field__label">Цена билета (BYN) *</label>
        <input className="input" type="number" min="0" step="0.5" value={form.ticketPrice} onChange={handleChange('ticketPrice')} />
        {errors.ticketPrice && <span className="field__error">{errors.ticketPrice}</span>}
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Сохранение…' : initial ? 'Сохранить' : 'Добавить сеанс'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Отмена
        </button>
      </div>
    </form>
  );
}

export default ShowtimeForm;