import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { showtimesApi } from '../api';
import BookingFlow from '../components/BookingFlow';
import Loader from '../components/Loader';
import { formatDateTimeLocal } from '../utils/format';

/**
 * Страница бронирования билетов на конкретный сеанс.
 */
function BookingPage() {
  const { showtimeId } = useParams();
  const [showtime, setShowtime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    showtimesApi
      .get(showtimeId)
      .then((res) => setShowtime(res.data))
      .catch((err) => setError(err?.response?.data?.message || 'Сеанс не найден'))
      .finally(() => setLoading(false));
  }, [showtimeId]);

  if (loading) return <Loader label="Загружаем сеанс…" />;

  if (error) {
    return (
      <div className="container section">
        <div className="empty-state">
          <strong>{error}</strong>
          <Link to="/showtimes" className="btn btn--primary" style={{ marginTop: '1rem' }}>К расписанию</Link>
        </div>
      </div>
    );
  }

  if (!showtime) return null;

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Выбор мест</h1>
        <p className="section-subtitle">
          {showtime.movie?.titleRu} · {formatDateTimeLocal(showtime.startTime)} · {showtime.hall?.name}
        </p>
        <BookingFlow showtime={showtime} />
      </div>
    </section>
  );
}

export default BookingPage;