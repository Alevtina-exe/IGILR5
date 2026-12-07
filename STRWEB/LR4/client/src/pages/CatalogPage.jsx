import { useEffect, useState } from 'react';
import { moviesApi, genresApi } from '../api';
import MovieCard from '../components/MovieCard';
import SearchBar from '../components/SearchBar';
import SortSelect from '../components/SortSelect';
import Loader from '../components/Loader';
import { useDebounce } from '../hooks/useDebounce';

/**
 * Каталог фильмов (обязательная страница).
 * Поиск, фильтр по жанру, сортировка — доступны и гостям.
 */
function CatalogPage() {
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [genre, setGenre] = useState('');

  const debouncedSearch = useDebounce(search, 400);

  // Загрузка жанров (для фильтра)
  useEffect(() => {
    genresApi.list().then((res) => setGenres(res.data)).catch(() => {});
  }, []);

  // Загрузка фильмов с учётом поиска/сортировки/фильтра
  useEffect(() => {
    setLoading(true);
    setError(null);
    moviesApi
      .list({ search: debouncedSearch, sort, order, genre })
      .then((res) => {
        setMovies(res.data);
        setTotal(res.total);
      })
      .catch((err) => setError(err?.response?.data?.message || 'Ошибка загрузки каталога'))
      .finally(() => setLoading(false));
  }, [debouncedSearch, sort, order, genre]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
  };

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Каталог фильмов</h1>
        <p className="section-subtitle">
          Найдено фильмов: <strong>{total}</strong>. Используйте поиск, сортировку и фильтр по жанру.
        </p>

        <div className="toolbar">
          <div className="toolbar__search">
            <SearchBar value={search} onChange={setSearch} onSubmit={handleSearchSubmit} placeholder="Поиск по названию или описанию…" />
          </div>
          <SortSelect
            value={sort}
            onChange={setSort}
            order={order}
            onOrderChange={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
          />
        </div>

        <div className="chips" style={{ marginBottom: '1.75rem' }}>
          <button
            type="button"
            className={`chip${genre === '' ? ' chip--active' : ''}`}
            onClick={() => setGenre('')}
          >
            Все жанры
          </button>
          {genres.map((g) => (
            <button
              key={g._id}
              type="button"
              className={`chip${genre === g._id ? ' chip--active' : ''}`}
              onClick={() => setGenre(g._id)}
            >
              {g.name}
            </button>
          ))}
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        {loading ? (
          <Loader label="Загружаем каталог…" />
        ) : movies.length === 0 ? (
          <div className="empty-state">
            <strong>Ничего не найдено</strong>
            <span>Попробуйте изменить запрос или сбросить фильтры.</span>
          </div>
        ) : (
          <div className="grid grid--movies">
            {movies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default CatalogPage;