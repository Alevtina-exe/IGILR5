import { useState } from 'react';
import { reviewsApi } from '../api';

/**
 * ReviewForm — оценка и отзыв о фильме.
 * Демонстрирует: обработчики onMouseEnter/onMouseLeave (звёзды), onClick (выбор оценки),
 * onChange (текст), onSubmit (форма), проп onRating.
 */
function ReviewForm({ movieId, onRating = () => {}, onSubmitted = () => {} }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleStarClick = (value) => {
    setRating(value);
    onRating(value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    // Клиентская валидация
    if (!rating) {
      setError('Поставьте оценку от 1 до 10');
      return;
    }

    setSubmitting(true);
    try {
      await reviewsApi.create({ movie: movieId, rating, text });
      setSuccess('Спасибо! Ваш отзыв опубликован.');
      setRating(0);
      setText('');
      onSubmitted();
    } catch (err) {
      setError(err?.response?.data?.message || 'Не удалось отправить отзыв');
    } finally {
      setSubmitting(false);
    }
  };

  const activeRating = hoverRating || rating;

  return (
    <form className="panel" onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
      <h3 className="panel__title">Оставить отзыв</h3>

      <div className="field">
        <span className="field__label">Ваша оценка</span>
        <div className="rating" role="radiogroup" aria-label="Оценка фильма">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((value) => (
            <button
              key={value}
              type="button"
              className={`rating__star${value <= activeRating ? ' rating__star--filled' : ''}`}
              onClick={() => handleStarClick(value)}
              onMouseEnter={() => setHoverRating(value)}
              onMouseLeave={() => setHoverRating(0)}
              onFocus={() => setHoverRating(value)}
              onBlur={() => setHoverRating(0)}
              aria-label={`Оценка ${value}`}
            >
              ★
            </button>
          ))}
          <span className="muted" style={{ marginLeft: '0.75rem', alignSelf: 'center' }}>
            {activeRating ? `${activeRating}/10` : '—'}
          </span>
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="review-text">Комментарий</label>
        <textarea
          id="review-text"
          className="textarea"
          value={text}
          maxLength={1000}
          onChange={(event) => setText(event.target.value)}
          placeholder="Поделитесь впечатлениями о фильме…"
        />
        <span className="field__hint">{text.length}/1000</span>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      <button type="submit" className="btn btn--primary" disabled={submitting}>
        {submitting ? 'Отправка…' : 'Отправить отзыв'}
      </button>
    </form>
  );
}

export default ReviewForm;