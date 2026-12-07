import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserTimezone } from '../utils/format';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  // Обработчик выхода (onClick)
  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const navClass = ({ isActive }) => `nav__link${isActive ? ' nav__link--active' : ''}`;

  return (
    <header className="nav">
      <div className="nav__inner container">
        <NavLink to="/" className="nav__brand" onClick={() => setMenuOpen(false)}>
          <span className="nav__brand-mark">◉</span>
          <span>Гранд Синема</span>
        </NavLink>

        <button
          type="button"
          className="nav__burger"
          aria-label="Открыть меню"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav__menu${menuOpen ? ' nav__menu--open' : ''}`}>
          <NavLink to="/" end className={navClass} onClick={() => setMenuOpen(false)}>
            Главная
          </NavLink>
          <NavLink to="/movies" className={navClass} onClick={() => setMenuOpen(false)}>
            Каталог
          </NavLink>
          <NavLink to="/showtimes" className={navClass} onClick={() => setMenuOpen(false)}>
            Сеансы
          </NavLink>
          {isAuthenticated && user?.role === 'admin' && (
            <NavLink to="/admin" className={navClass} onClick={() => setMenuOpen(false)}>
              Управление
            </NavLink>
          )}
          {isAuthenticated && (
            <NavLink to="/profile" className={navClass} onClick={() => setMenuOpen(false)}>
              Мои билеты
            </NavLink>
          )}

          <div className="nav__auth">
            {isAuthenticated ? (
              <>
                <span className="nav__user" title={`Часовой пояс: ${getUserTimezone()}`}>
                  👤 {user.username}{user.role === 'admin' ? ' · админ' : ''}
                </span>
                <button type="button" className="nav__logout" onClick={handleLogout}>
                  Выйти
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="nav__auth-link" onClick={() => setMenuOpen(false)}>
                  Войти
                </NavLink>
                <NavLink to="/register" className="nav__auth-link nav__auth-link--accent" onClick={() => setMenuOpen(false)}>
                  Регистрация
                </NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;