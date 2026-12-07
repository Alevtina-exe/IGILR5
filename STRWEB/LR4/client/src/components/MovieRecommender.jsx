import React from 'react';
import { useNavigate } from 'react-router-dom';
import { aiApi } from '../api';

/**
 * MovieRecommender — классовый компонент.
 * «Система рекомендаций фильмов» (вариант 16, Кинотеатр).
 * Демонстрирует: класс, this.state/setState, defaultProps, обработчик onMovieRecommend.
 */
class MovieRecommender extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedGenres: [],
      query: '',
      loading: false,
      result: null,
      error: null,
    };
  }

  // Переключение жанра (onClick)
  handleToggleGenre = (genre) => {
    this.setState((prev) => {
      const has = prev.selectedGenres.includes(genre);
      return {
        selectedGenres: has
          ? prev.selectedGenres.filter((g) => g !== genre)
          : [...prev.selectedGenres, genre],
      };
    });
  };

  // Ввод запроса (onChange)
  handleQueryChange = (event) => {
    this.setState({ query: event.target.value });
  };

  // Запуск рекомендации (onSubmit)
  handleSubmit = async (event) => {
    event.preventDefault();
    if (this.state.loading) return;

    this.setState({ loading: true, error: null });
    try {
      const result = await aiApi.recommend({
        query: this.state.query,
        genres: this.state.selectedGenres,
      });
      this.setState({ result });
      if (this.props.onMovieRecommend) {
        this.props.onMovieRecommend(result);
      }
    } catch (err) {
      this.setState({ error: err?.response?.data?.message || 'Не удалось получить рекомендации' });
    } finally {
      this.setState({ loading: false });
    }
  };

  render() {
    const { genres } = this.props;
    const { selectedGenres, query, loading, result, error } = this.state;

    return (
      <section className="panel">
        <h3 className="panel__title">🎬 Рекомендации фильмов</h3>
        <p className="panel__hint">Отметьте любимые жанры и получите персональную подборку (ИИ / демо-режим).</p>

        <form onSubmit={this.handleSubmit}>
          <div className="chips">
            {genres.map((genre) => (
              <button
                type="button"
                key={genre._id}
                className={`chip${selectedGenres.includes(genre._id) ? ' chip--active' : ''}`}
                onClick={() => this.handleToggleGenre(genre._id)}
              >
                {genre.name}
              </button>
            ))}
          </div>

          <div className="field">
            <input
              className="input"
              type="text"
              value={query}
              onChange={this.handleQueryChange}
              placeholder="Что хочется посмотреть? (необязательно)"
            />
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
            {loading ? 'Подбираем…' : 'Порекомендовать фильм'}
          </button>
        </form>

        {error && <div className="alert alert--error" style={{ marginTop: '1rem' }}>{error}</div>}

        {result && (
          <div className="recommend-list" style={{ animation: 'fadeUp 0.5s ease' }}>
            {result.recommendations.map((rec, index) => (
              <RecommendResultItem key={rec._id} rec={rec} rank={index + 1} />
            ))}
            <p className="muted" style={{ fontSize: '0.8rem', margin: '0.4rem 0 0' }}>
              {result.note}
            </p>
          </div>
        )}
      </section>
    );
  }
}

MovieRecommender.defaultProps = {
  genres: [],
  onMovieRecommend: null,
};

// Отдельный презентационный подкомпонент рекомендации (вложенный компонент)
function RecommendResultItem({ rec, rank }) {
  const navigate = useNavigate();
  return (
    <div className="recommend-card" role="button" tabIndex={0} onClick={() => navigate(`/movies/${rec._id}`)}>
      <span className="recommend-card__rank">{rank}</span>
      <div className="recommend-card__body">
        <span className="recommend-card__title">{rec.titleRu}</span>
        <span className="recommend-card__reason">{rec.reason}</span>
      </div>
    </div>
  );
}

export default MovieRecommender;