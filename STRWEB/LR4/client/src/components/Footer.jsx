import { getUserTimezone, currentDateLocal, currentDateUTC } from '../utils/format';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <span className="footer__brand-mark">◉</span>
          <div>
            <strong>Кинотеатр «Гранд Синема»</strong>
            <p>React + Node.js (Express) + MongoDB · ЛР4</p>
          </div>
        </div>

        <div className="footer__time">
          <div>
            <span className="footer__label">Часовой пояс</span>
            <strong>{getUserTimezone()}</strong>
          </div>
          <div>
            <span className="footer__label">Текущая дата (локальная)</span>
            <strong>{currentDateLocal()}</strong>
          </div>
          <div>
            <span className="footer__label">Текущая дата (UTC)</span>
            <strong>{currentDateUTC()}</strong>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;