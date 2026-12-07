import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Страница входа (authentication: логин/пароль, а также вход через Google).
 * Клиентская валидация перед отправкой.
 */
function LoginPage() {
  const { login, applyGoogleAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ login: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Обработка возврата с Google OAuth: /login?token=... или /login?error=...
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    const error = params.get('error');

    if (token) {
      applyGoogleAuth(token)
        .then(() => navigate('/', { replace: true }))
        .catch(() => setServerError('Не удалось завершить вход через Google'));
    } else if (error) {
      setServerError(error);
    }
  }, [location.search, applyGoogleAuth, navigate]);

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError(null);

    const next = {};
    if (!form.login.trim()) next.login = 'Введите логин или email';
    if (!form.password) next.password = 'Введите пароль';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await login({ login: form.login.trim(), password: form.password });
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Ошибка входа');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1 className="auth-card__title">Вход в кинотеатр</h1>
        <p className="auth-card__sub">Войдите, чтобы бронировать билеты и управлять данными.</p>

        {serverError && <div className="alert alert--error">{serverError}</div>}

        <div className={`field${errors.login ? ' field--error' : ''}`}>
          <label className="field__label" htmlFor="login">Логин или email</label>
          <input
            id="login"
            className="input"
            value={form.login}
            onChange={handleChange('login')}
            placeholder="admin или admin@cinema.by"
          />
          {errors.login && <span className="field__error">{errors.login}</span>}
        </div>

        <div className={`field${errors.password ? ' field--error' : ''}`}>
          <label className="field__label" htmlFor="password">Пароль</label>
          <input
            id="password"
            className="input"
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            placeholder="••••••"
          />
          {errors.password && <span className="field__error">{errors.password}</span>}
        </div>

        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? 'Входим…' : 'Войти'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '1rem 0' }}>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid rgba(255,255,255,0.18)' }} />
          <span>или</span>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid rgba(255,255,255,0.18)' }} />
        </div>

        <button
          type="button"
          className="btn btn--block"
          onClick={handleGoogleLogin}
          style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.22)' }}
        >
          Войти через Google
        </button>

        <p className="muted" style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem' }}>
          Нет аккаунта? <Link to="/register">Зарегистрируйтесь</Link>
        </p>

        <div className="alert alert--info" style={{ marginTop: '1rem' }}>
          Демо-учётные записи: <strong>admin / admin123</strong> или <strong>demo / demo123</strong>.
        </div>
      </form>
    </div>
  );
}

export default LoginPage;