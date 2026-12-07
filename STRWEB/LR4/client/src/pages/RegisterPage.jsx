import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Страница регистрации (authentication: логин/пароль).
 * Клиентская валидация, дублирующая серверную.
 */
function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  // Клиентская валидация
  const validate = () => {
    const next = {};
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username.trim())) {
      next.username = 'Логин: 3–30 символов, латиница, цифры и "_"';
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      next.email = 'Укажите корректный email';
    }
    if (form.password.length < 6) {
      next.password = 'Пароль — не менее 6 символов';
    }
    if (form.confirm !== form.password) {
      next.confirm = 'Пароли не совпадают';
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError(null);

    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await register({ username: form.username.trim(), email: form.email.trim(), password: form.password });
      navigate('/', { replace: true });
    } catch (err) {
      const details = err?.response?.data?.details || {};
      setServerError(err?.response?.data?.message || 'Ошибка регистрации');
      setErrors(details);
    } finally {
      setSubmitting(false);
    }
  };

  const fields = [
    { name: 'username', label: 'Логин', type: 'text', placeholder: 'ivan_petrov' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'ivan@cinema.by' },
    { name: 'password', label: 'Пароль', type: 'password', placeholder: 'минимум 6 символов' },
    { name: 'confirm', label: 'Повторите пароль', type: 'password', placeholder: '••••••' },
  ];

  return (
    <div className="container">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1 className="auth-card__title">Регистрация</h1>
        <p className="auth-card__sub">Создайте аккаунт, чтобы бронировать билеты и оставлять отзывы.</p>

        {serverError && <div className="alert alert--error">{serverError}</div>}

        {fields.map((field) => (
          <div className={`field${errors[field.name] ? ' field--error' : ''}`} key={field.name}>
            <label className="field__label" htmlFor={`reg-${field.name}`}>{field.label}</label>
            <input
              id={`reg-${field.name}`}
              className="input"
              type={field.type}
              value={form[field.name]}
              onChange={handleChange(field.name)}
              placeholder={field.placeholder}
            />
            {errors[field.name] && <span className="field__error">{errors[field.name]}</span>}
          </div>
        ))}

        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '1rem 0' }}>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid rgba(255,255,255,0.18)' }} />
          <span>или</span>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid rgba(255,255,255,0.18)' }} />
        </div>

        <button
          type="button"
          className="btn btn--block"
          onClick={() => { window.location.href = '/api/auth/google'; }}
          style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.22)' }}
        >
          Зарегистрироваться через Google
        </button>

        <p className="muted" style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem' }}>
          Уже есть аккаунт? <Link to="/login">Войдите</Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;