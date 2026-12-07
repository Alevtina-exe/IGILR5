import { useState } from 'react';

/**
 * MovieForm — форма добавления/редактирования фильма (только для авторизованных).
 * Клиентская валидация перед отправкой на сервер.
 */
function MovieForm({ initial = null, genres = [], onSave = () => {}, onCancel = () => {} }) {
  const [form, setForm] = useState({
    titleRu: initial?.titleRu || '',
    titleEn: initial?.titleEn || '',
    description: initial?.description || '',
    duration: initial?.duration || '',
    budget: initial?.budget ?? '',
    rating: initial?.rating ?? '',
    posterUrl: initial?.posterUrl || '',
    countries: initial?.countries?.join(', ') || '',
    selectedGenres: initial?.genres?.map((g) => (typeof g === 'object' ? g._id : g)) || [],
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleToggleGenre = (genreId) => {
    setForm((prev) => {
      const has = prev.selectedGenres.includes(genreId);
      return {
        ...prev,
        selectedGenres: has ? prev.selectedGenres.filter((g) => g !== genreId) : [...prev.selectedGenres, genreId],
      };
    });
  };

  // Клиентская валидация
  const validate = () => {
    const next = {};
    if (!form.titleRu.trim()) next.titleRu = 'Введите русское название';
    if (!form.titleEn.trim()) next.titleEn = 'Введите английское название';
    if (form.description.trim().length < 20) next.description = 'Описание — не менее 20 символов';
    const duration = Number(form.duration);
    if (!form.duration || !Number.isFinite(duration) || duration < 1) next.duration = 'Длительность — положительное число';
    const rating = Number(form.rating);
    if (form.rating !== '' && (!Number.isFinite(rating) || rating < 0 || rating > 10)) next.rating = 'Рейтинг — число от 0 до 10';
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setSubmitting(true);
    try {
      await onSave({
        titleRu: form.titleRu.trim(),
        titleEn: form.titleEn.trim(),
        description: form.description.trim(),
        duration: Number(form.duration),
        budget: form.budget === '' ? 0 : Number(form.budget),
        rating: form.rating === '' ? 0 : Number(form.rating),
        posterUrl: form.posterUrl.trim(),
        countries: form.countries.split(',').map((c) => c.trim()).filter(Boolean),
        genres: form.selectedGenres,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h3 className="panel__title">{initial ? 'Редактирование фильма' : 'Новый фильм'}</h3>

      <div className="field">
        <label className="field__label">Название (РУС) *</label>
        <input className="input" value={form.titleRu} onChange={handleChange('titleRu')} />
        {errors.titleRu && <span className="field__error">{errors.titleRu}</span>}
      </div>

      <div className="field">
        <label className="field__label">Название (ENG) *</label>
        <input className="input" value={form.titleEn} onChange={handleChange('titleEn')} />
        {errors.titleEn && <span className="field__error">{errors.titleEn}</span>}
      </div>

      <div className="field">
        <label className="field__label">Описание *</label>
        <textarea className="textarea" value={form.description} onChange={handleChange('description')} />
        {errors.description && <span className="field__error">{errors.description}</span>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        <div className="field">
          <label className="field__label">Длительность (мин) *</label>
          <input className="input" type="number" min="1" value={form.duration} onChange={handleChange('duration')} />
          {errors.duration && <span className="field__error">{errors.duration}</span>}
        </div>
        <div className="field">
          <label className="field__label">Бюджет ($)</label>
          <input className="input" type="number" min="0" value={form.budget} onChange={handleChange('budget')} />
        </div>
        <div className="field">
          <label className="field__label">Рейтинг (0–10)</label>
          <input className="input" type="number" step="0.1" min="0" max="10" value={form.rating} onChange={handleChange('rating')} />
          {errors.rating && <span className="field__error">{errors.rating}</span>}
        </div>
      </div>

      <div className="field">
        <label className="field__label">Страны (через запятую)</label>
        <input className="input" value={form.countries} onChange={handleChange('countries')} placeholder="США, Великобритания" />
      </div>

      <div className="field">
        <label className="field__label">Постер (URL, необязательно)</label>
        <input className="input" value={form.posterUrl} onChange={handleChange('posterUrl')} placeholder="https://…" />
      </div>

      <div className="field">
        <label className="field__label">Жанры</label>
        <div className="chips">
          {genres.map((genre) => (
            <button
              key={genre._id}
              type="button"
              className={`chip${form.selectedGenres.includes(genre._id) ? ' chip--active' : ''}`}
              onClick={() => handleToggleGenre(genre._id)}
            >
              {genre.name}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Сохранение…' : initial ? 'Сохранить изменения' : 'Добавить фильм'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Отмена
        </button>
      </div>
    </form>
  );
}

export default MovieForm;