import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { moviesApi, reviewsApi, showtimesApi } from '../api';
import MoviePoster from '../components/MoviePoster';
import TrailerPlayer from '../components/TrailerPlayer';
import ShowtimeManager from '../components/ShowtimeManager';
import ReviewForm from '../components/ReviewForm';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { formatBudget, formatRating, formatDateTimeLocal } from '../utils/format';

/**
 * Просмотр информации об объекте из каталога (обязательная страница).
 */
function MovieDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReviews = () => {
    reviewsApi.list({ movie: id }).then((res) => setReviews(res.data)).catch(() => {});
  };

  useEffect(() => {
    setLoading(true);
    setError(null);

    // Параллельная загрузка фильма, сеансов и отзывов (Promise.all)
    Promise.all([
      moviesApi.get(id),
      showtimesApi.list({ movie: id }),
      reviewsApi.list({ movie: id }),
    ])
      .then(([movieRes, showtimesRes, reviewsRes]) => {
        setMovie(movieRes.data);
        setShowtimes(showtimesRes.data);
        setReviews(reviewsRes.data);
      })
      .catch((err) => setError(err?.response?.data?.message || 'Фильм не найден'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader label="Загружаем фильм…" />;
  if (error) {
    return (
      <div className="container section">
        <div className="empty-state">
          <strong>{error}</strong>
          <Link to="/movies" className="btn btn--primary" style={{ marginTop: '1rem' }}>Вернуться в каталог</Link>
        </div>
      </div>
    );
  }
  if (!movie) return null;

  const handleShowtimeSelect = (showtime) => {
    navigate(`/booking/${showtime._id}`);
  };

  const genreNames = movie.genres?.map((g) => (typeof g === 'object' ? g.name : g)).filter(Boolean) || [];

  return (
    <section className="section">
      <div className="container">
        <Link to="/movies" className="muted" style={{ display: 'inline-block', marginBottom: '1rem' }}>
          ← Назад в каталог
        </Link>

        <div className="movie-detail__grid">
          <div>
            <MoviePoster title={movie.titleRu} subtitle={movie.titleEn} posterUrl={movie.posterUrl} />
          </div>

          <div className="movie-detail__info">
            <h1>{movie.titleRu}</h1>
            <p className="muted" style={{ fontStyle: 'italic', marginTop: '-0.5rem' }}>{movie.titleEn}</p>

            <div className="movie-detail__meta">
              <MetaItem label="Рейтинг" value={`★ ${formatRating(movie.rating)}`} />
              <MetaItem label="Длительность" value={`${movie.duration} мин`} />
              <MetaItem label="Бюджет" value={formatBudget(movie.budget)} />
              <MetaItem label="Страны" value={movie.countries?.join(', ') || '—'} />
            </div>

            {genreNames.length > 0 && (
              <div className="chips" style={{ marginBottom: '1rem' }}>
                {genreNames.map((name) => (
                  <span className="badge badge--gold" key={name}>{name}</span>
                ))}
              </div>
            )}

            <p style={{ color: 'var(--text-muted)', margin: '0 0 1.5rem', fontSize: '1.05rem' }}>{movie.description}</p>

            <TrailerPlayer movieId={movie._id} movieTitle={movie.titleRu} />
          </div>
        </div>

        <div className="section">
          <h2 className="section-title">Сеансы фильма</h2>
          {showtimes.length === 0 ? (
            <div className="empty-state">
              <strong>На этот фильм пока нет сеансов</strong>
            </div>
          ) : (
            <ShowtimeManager showtimes={showtimes} onShowtimeSelect={handleShowtimeSelect} />
          )}
        </div>

        <div className="section">
          <h2 className="section-title">Отзывы зрителей</h2>
          {isAuthenticated ? (
            <ReviewForm movieId={movie._id} onRating={() => {}} onSubmitted={loadReviews} />
          ) : (
            <div className="alert alert--info">
              <Link to="/login">Войдите</Link>, чтобы оставить отзыв.
            </div>
          )}

          {reviews.length === 0 ? (
            <div className="empty-state"><span>Отзывов пока нет — будьте первым!</span></div>
          ) : (
            reviews.map((review) => (
              <div className="review-card" key={review._id}>
                <div className="review-card__head">
                  <span className="review-card__user">👤 {review.user?.username}</span>
                  <span className="review-card__date">{formatDateTimeLocal(review.createdAt)}</span>
                </div>
                <span className="badge badge--gold">★ {review.rating}/10</span>
                {review.text && <p style={{ margin: '0.5rem 0 0' }}>{review.text}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

function MetaItem({ label, value }) {
  return (
    <div className="meta-item">
      <span className="meta-item__label">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default MovieDetailPage;