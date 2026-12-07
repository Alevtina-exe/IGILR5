import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { moviesApi, genresApi } from '../api';
import MovieCard from '../components/MovieCard';
import TimeZoneInfo from '../components/TimeZoneInfo';
import EmotionAnalyzer from '../components/EmotionAnalyzer';
import MovieRecommender from '../components/MovieRecommender';
import Loader from '../components/Loader';

function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Параллельная загрузка нескольких запросов (Promise.all)
  useEffect(() => {
    let cancelled = false;
    Promise.all([moviesApi.list({ sort: 'rating', order: 'desc', limit: 4 }), genresApi.list()])
      .then(([moviesRes, genresRes]) => {
        if (cancelled) return;
        setFeatured(moviesRes.data);
        setGenres(genresRes.data);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.response?.data?.message || 'Не удалось загрузить данные');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero__content">
          <span className="hero__kicker">Кинотеатр · Репертуарный прокат</span>
          <h1 className="hero__title">Мир большого кино — на расстоянии одного клика</h1>
          <p className="hero__text">
            Афиша, расписание сеансов, бронирование мест и персональные рекомендации фильмов,
            основанные на искусственном интеллекте. React + Node.js (Express) + MongoDB.
          </p>
          <div className="hero__actions">
            <Link to="/movies" className="btn btn--primary">Перейти в каталог</Link>
            <Link to="/showtimes" className="btn btn--ghost">Расписание сеансов</Link>
          </div>
          <div className="hero__stats">
            <HeroStat strong="12+" label="фильмов в прокате" />
            <HeroStat strong="3" label="кинозала" />
            <HeroStat strong="AI" label="рекомендации фильмов" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <TimeZoneInfo />
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <h2 className="section-title">Сейчас выбирают зрители</h2>
          <p className="section-subtitle">Фильмы с самым высоким рейтингом в нашем каталоге.</p>
          {error && <div className="alert alert--error">{error}</div>}
          {loading ? (
            <Loader label="Загружаем афишу…" />
          ) : (
            <div className="grid grid--movies">
              {featured.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">AI-помощник кинотеатра</h2>
          <p className="section-subtitle">
            Анализ эмоциональной реакции зала и персональные рекомендации фильмов
            (Google Vision AI и OpenAI API с демо-режимом).
          </p>
          <div className="ai-grid">
            <EmotionAnalyzer />
            <MovieRecommender genres={genres} />
          </div>
        </div>
      </section>
    </>
  );
}

// Вложенный презентационный компонент (декларативная функция)
function HeroStat({ strong, label }) {
  return (
    <div className="hero__stat">
      <span className="hero__stat-strong">{strong}</span>
      <span className="hero__stat-label">{label}</span>
    </div>
  );
}

export default HomePage;