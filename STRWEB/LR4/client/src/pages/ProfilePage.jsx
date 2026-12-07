import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ticketsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import TimeZoneInfo from '../components/TimeZoneInfo';
import { formatDateTimeLocal, formatDateTimeUTC, formatPrice } from '../utils/format';

/**
 * Личный кабинет: мои билеты.
 */
function ProfilePage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const loadTickets = () => {
    setLoading(true);
    ticketsApi
      .my()
      .then((res) => setTickets(res.data))
      .catch((err) => setError(err?.response?.data?.message || 'Ошибка загрузки билетов'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleRelease = async (id) => {
    try {
      await ticketsApi.release(id);
      setMessage('Билет освобождён');
      loadTickets();
    } catch (err) {
      setError(err?.response?.data?.message || 'Ошибка');
    }
  };

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Мои билеты</h1>
        <p className="section-subtitle">
          Добро пожаловать, <strong className="text-accent">{user?.username}</strong>! Здесь хранятся ваши заказы.
        </p>

        <div style={{ marginBottom: '2rem' }}>
          <TimeZoneInfo />
        </div>

        {error && <div className="alert alert--error">{error}</div>}
        {message && <div className="alert alert--success">{message}</div>}

        {loading ? (
          <Loader label="Загружаем билеты…" />
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <strong>У вас пока нет билетов</strong>
            <span>
              Перейдите в <Link to="/showtimes">расписание сеансов</Link>, чтобы выбрать фильм.
            </span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Фильм</th>
                  <th>Место</th>
                  <th>Сеанс (локально / UTC)</th>
                  <th>Статус</th>
                  <th>Цена</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td>
                      <strong>{ticket.showtime?.movie?.titleRu}</strong>
                      <div className="muted" style={{ fontSize: '0.8rem' }}>{ticket.showtime?.hall?.name}</div>
                    </td>
                    <td>
                      Ряд {ticket.row}, место {ticket.seat}
                    </td>
                    <td className="muted" style={{ fontSize: '0.8rem' }}>
                      {formatDateTimeLocal(ticket.showtime?.startTime)}
                      <br />
                      {formatDateTimeUTC(ticket.showtime?.startTime)}
                    </td>
                    <td>
                      {ticket.status === 'paid' ? (
                        <span className="badge badge--green">Оплачено</span>
                      ) : (
                        <span className="badge badge--red">Забронировано</span>
                      )}
                    </td>
                    <td>{formatPrice(ticket.showtime?.ticketPrice)}</td>
                    <td>
                      {ticket.status === 'reserved' && (
                        <button type="button" className="btn btn--danger btn--sm" onClick={() => handleRelease(ticket._id)}>
                          Освободить
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default ProfilePage;