import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { showtimesApi } from '../api';
import ShowtimeManager from '../components/ShowtimeManager';
import Loader from '../components/Loader';

/**
 * Страница расписания сеансов.
 */
function ShowtimesPage() {
  const navigate = useNavigate();
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    showtimesApi
      .list()
      .then((res) => setShowtimes(res.data))
      .catch((err) => setError(err?.response?.data?.message || 'Ошибка загрузки сеансов'))
      .finally(() => setLoading(false));
  }, []);

  const handleShowtimeSelect = (showtime) => {
    navigate(`/booking/${showtime._id}`);
  };

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Расписание сеансов</h1>
        <p className="section-subtitle">Выберите удобное время и переходите к бронированию мест.</p>

        {error && <div className="alert alert--error">{error}</div>}
        {loading ? (
          <Loader label="Загружаем расписание…" />
        ) : (
          <ShowtimeManager showtimes={showtimes} onShowtimeSelect={handleShowtimeSelect} />
        )}
      </div>
    </section>
  );
}

export default ShowtimesPage;