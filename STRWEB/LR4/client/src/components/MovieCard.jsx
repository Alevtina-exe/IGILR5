import { useNavigate } from 'react-router-dom';
import MoviePoster from './MoviePoster';
import { formatRating } from '../utils/format';

/**
 * Карточка фильма (компонент с декларативной функцией).
 * Демонстрирует: props, defaultProps, обработчики onClick/onKeyDown
 * с передачей параметра в обработчик.
 */
function MovieCard({ movie, onSelect }) {
  const navigate = useNavigate();

  // Передача параметра (объект фильма) в обработчик события
  const handleClick = () => {
    if (onSelect) {
      onSelect(movie);
    } else {
      navigate(`/movies/${movie._id}`);
    }
  };

  // Доступность: переход по Enter/Space
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleClick();
    }
  };

  const genres = movie.genres || [];
  const genreName = (g) => (typeof g === 'object' && g ? g.name : null);

  return (
    <article
      className="movie-card"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Открыть фильм «${movie.titleRu}»`}
    >
      <div className="movie-card__poster">
        <MoviePoster title={movie.titleRu} subtitle={movie.titleEn} posterUrl={movie.posterUrl} />
      </div>
      <div className="movie-card__body">
        <h3 className="movie-card__title">{movie.titleRu}</h3>
        <span className="movie-card__title-en">{movie.titleEn}</span>
        <div className="movie-card__meta">
          <span className="movie-card__rating">★ {formatRating(movie.rating)}</span>
          <span className="badge">{movie.duration} мин</span>
          {genres
            .map(genreName)
            .filter(Boolean)
            .slice(0, 2)
            .map((name) => (
              <span className="badge badge--gold" key={name}>
                {name}
              </span>
            ))}
        </div>
      </div>
    </article>
  );
}

MovieCard.defaultProps = {
  onSelect: null,
  movie: {
    titleRu: '',
    titleEn: '',
    rating: 0,
    duration: 0,
    genres: [],
    posterUrl: '',
  },
};

export default MovieCard;