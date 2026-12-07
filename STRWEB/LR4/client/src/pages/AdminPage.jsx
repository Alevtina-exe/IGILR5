import { useEffect, useState } from 'react';
import { moviesApi, showtimesApi, hallsApi, genresApi } from '../api';
import MovieForm from '../components/MovieForm';
import ShowtimeForm from '../components/ShowtimeForm';
import Loader from '../components/Loader';
import { formatRating, formatDateTimeLocal, formatDateTimeUTC } from '../utils/format';

const TABS = [
  { value: 'movies', label: 'Фильмы' },
  { value: 'showtimes', label: 'Сеансы' },
  { value: 'halls', label: 'Залы' },
  { value: 'genres', label: 'Жанры' },
];

/**
 * Админ-панель: CRUD для авторизованных пользователей
 * + таблицы с датами добавления/изменения в часовом поясе пользователя и UTC.
 */
function AdminPage() {
  const [tab, setTab] = useState('movies');
  const [movies, setMovies] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [halls, setHalls] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const [editingMovie, setEditingMovie] = useState(null); // null | 'new' | movie
  const [editingShowtime, setEditingShowtime] = useState(null);
  const [hallForm, setHallForm] = useState({ name: '', rowsCount: 8, seatsPerRow: 10 });
  const [genreForm, setGenreForm] = useState('');

  const loadAll = () => {
    Promise.all([
      moviesApi.list({ limit: 100 }),
      showtimesApi.list(),
      hallsApi.list(),
      genresApi.list(),
    ])
      .then(([m, s, h, g]) => {
        setMovies(m.data);
        setShowtimes(s.data);
        setHalls(h.data);
        setGenres(g.data);
      })
      .catch((err) => setMessage(err?.response?.data?.message || 'Ошибка загрузки данных'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  // --- Фильмы ---
  const handleSaveMovie = async (payload) => {
    try {
      if (editingMovie && editingMovie !== 'new') {
        await moviesApi.update(editingMovie._id, payload);
        setMessage('Фильм обновлён');
      } else {
        await moviesApi.create(payload);
        setMessage('Фильм добавлен');
      }
      setEditingMovie(null);
      loadAll();
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Ошибка сохранения фильма');
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Удалить фильм?')) return;
    try {
      await moviesApi.remove(id);
      setMessage('Фильм удалён');
      loadAll();
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Ошибка удаления');
    }
  };

  // --- Сеансы ---
  const handleSaveShowtime = async (payload) => {
    try {
      if (editingShowtime && editingShowtime !== 'new') {
        await showtimesApi.update(editingShowtime._id, payload);
        setMessage('Сеанс обновлён');
      } else {
        await showtimesApi.create(payload);
        setMessage('Сеанс добавлен');
      }
      setEditingShowtime(null);
      loadAll();
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Ошибка сохранения сеанса');
    }
  };

  const handleDeleteShowtime = async (id) => {
    if (!window.confirm('Удалить сеанс?')) return;
    try {
      await showtimesApi.remove(id);
      setMessage('Сеанс удалён');
      loadAll();
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Ошибка удаления');
    }
  };

  // --- Залы ---
  const handleAddHall = async (event) => {
    event.preventDefault();
    try {
      await hallsApi.create(hallForm);
      setHallForm({ name: '', rowsCount: 8, seatsPerRow: 10 });
      setMessage('Зал добавлен');
      loadAll();
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Ошибка добавления зала');
    }
  };

  const handleDeleteHall = async (id) => {
    if (!window.confirm('Удалить зал?')) return;
    try {
      await hallsApi.remove(id);
      setMessage('Зал удалён');
      loadAll();
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Ошибка удаления');
    }
  };

  // --- Жанры ---
  const handleAddGenre = async (event) => {
    event.preventDefault();
    try {
      await genresApi.create({ name: genreForm });
      setGenreForm('');
      setMessage('Жанр добавлен');
      loadAll();
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Ошибка добавления жанра');
    }
  };

  const handleDeleteGenre = async (id) => {
    if (!window.confirm('Удалить жанр?')) return;
    try {
      await genresApi.remove(id);
      setMessage('Жанр удалён');
      loadAll();
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Ошибка удаления');
    }
  };

  if (loading) return <Loader label="Загружаем панель управления…" />;

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Панель управления</h1>
        <p className="section-subtitle">
          CRUD-операции доступны только администраторам. Для остальных — только просмотр.
        </p>

        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              className={`tab${tab === t.value ? ' tab--active' : ''}`}
              onClick={() => setTab(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {message && (
          <div className="alert alert--success" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{message}</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setMessage(null)}>✕</button>
          </div>
        )}

        {tab === 'movies' && (
          <div>
            {editingMovie ? (
              <MovieForm
                initial={editingMovie === 'new' ? null : editingMovie}
                genres={genres}
                onSave={handleSaveMovie}
                onCancel={() => setEditingMovie(null)}
              />
            ) : (
              <div className="admin-actions" style={{ marginBottom: '1.25rem' }}>
                <button type="button" className="btn btn--primary" onClick={() => setEditingMovie('new')}>
                  + Добавить фильм
                </button>
              </div>
            )}

            {!editingMovie && (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Название</th>
                      <th>Рейтинг</th>
                      <th>Длительность</th>
                      <th>Создан (локально / UTC)</th>
                      <th>Изменён (локально / UTC)</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movies.map((movie) => (
                      <tr key={movie._id}>
                        <td>
                          <strong>{movie.titleRu}</strong>
                          <div className="muted" style={{ fontSize: '0.8rem' }}>{movie.titleEn}</div>
                        </td>
                        <td>{formatRating(movie.rating)}</td>
                        <td>{movie.duration} мин</td>
                        <td className="muted" style={{ fontSize: '0.8rem' }}>
                          {formatDateTimeLocal(movie.createdAt)}
                          <br />
                          {formatDateTimeUTC(movie.createdAt)}
                        </td>
                        <td className="muted" style={{ fontSize: '0.8rem' }}>
                          {formatDateTimeLocal(movie.updatedAt)}
                          <br />
                          {formatDateTimeUTC(movie.updatedAt)}
                        </td>
                        <td>
                          <div className="admin-actions">
                            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditingMovie(movie)}>Изменить</button>
                            <button type="button" className="btn btn--danger btn--sm" onClick={() => handleDeleteMovie(movie._id)}>Удалить</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'showtimes' && (
          <div>
            {editingShowtime ? (
              <ShowtimeForm
                initial={editingShowtime === 'new' ? null : editingShowtime}
                movies={movies}
                halls={halls}
                onSave={handleSaveShowtime}
                onCancel={() => setEditingShowtime(null)}
              />
            ) : (
              <div className="admin-actions" style={{ marginBottom: '1.25rem' }}>
                <button type="button" className="btn btn--primary" onClick={() => setEditingShowtime('new')}>
                  + Добавить сеанс
                </button>
              </div>
            )}

            {!editingShowtime && (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Фильм</th>
                      <th>Зал</th>
                      <th>Начало (локально / UTC)</th>
                      <th>Цена</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {showtimes.map((showtime) => (
                      <tr key={showtime._id}>
                        <td>{showtime.movie?.titleRu}</td>
                        <td>{showtime.hall?.name}</td>
                        <td className="muted" style={{ fontSize: '0.8rem' }}>
                          {formatDateTimeLocal(showtime.startTime)}
                          <br />
                          {formatDateTimeUTC(showtime.startTime)}
                        </td>
                        <td>{showtime.ticketPrice} BYN</td>
                        <td>
                          <div className="admin-actions">
                            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditingShowtime(showtime)}>Изменить</button>
                            <button type="button" className="btn btn--danger btn--sm" onClick={() => handleDeleteShowtime(showtime._id)}>Удалить</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'halls' && (
          <div>
            <form className="panel" onSubmit={handleAddHall} style={{ marginBottom: '1.5rem' }}>
              <h3 className="panel__title">Добавить зал</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr auto', gap: '0.8rem', alignItems: 'end' }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="field__label">Название</label>
                  <input className="input" value={hallForm.name} onChange={(e) => setHallForm({ ...hallForm, name: e.target.value })} placeholder="Зал «Зелёный»" />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="field__label">Рядов</label>
                  <input className="input" type="number" min="1" max="20" value={hallForm.rowsCount} onChange={(e) => setHallForm({ ...hallForm, rowsCount: Number(e.target.value) })} />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="field__label">Мест в ряду</label>
                  <input className="input" type="number" min="1" max="30" value={hallForm.seatsPerRow} onChange={(e) => setHallForm({ ...hallForm, seatsPerRow: Number(e.target.value) })} />
                </div>
                <button type="submit" className="btn btn--primary">Добавить</button>
              </div>
            </form>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Название</th><th>Рядов</th><th>Мест в ряду</th><th>Вместимость</th><th>Действия</th></tr>
                </thead>
                <tbody>
                  {halls.map((hall) => (
                    <tr key={hall._id}>
                      <td>{hall.name}</td>
                      <td>{hall.rowsCount}</td>
                      <td>{hall.seatsPerRow}</td>
                      <td>{hall.capacity}</td>
                      <td>
                        <button type="button" className="btn btn--danger btn--sm" onClick={() => handleDeleteHall(hall._id)}>Удалить</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'genres' && (
          <div>
            <form className="panel" onSubmit={handleAddGenre} style={{ marginBottom: '1.5rem' }}>
              <h3 className="panel__title">Добавить жанр</h3>
              <div style={{ display: 'flex', gap: '0.8rem' }}>
                <input className="input" value={genreForm} onChange={(e) => setGenreForm(e.target.value)} placeholder="Название жанра" />
                <button type="submit" className="btn btn--primary">Добавить</button>
              </div>
            </form>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Название</th><th>Описание</th><th>Действия</th></tr>
                </thead>
                <tbody>
                  {genres.map((genre) => (
                    <tr key={genre._id}>
                      <td><strong>{genre.name}</strong></td>
                      <td className="muted">{genre.description}</td>
                      <td>
                        <button type="button" className="btn btn--danger btn--sm" onClick={() => handleDeleteGenre(genre._id)}>Удалить</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminPage;