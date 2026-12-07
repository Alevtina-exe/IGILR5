const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { isValidEmail, isValidUsername } = require('../utils/validators');

// Базовый адрес клиента для редиректов OAuth (первый из CLIENT_ORIGIN).
function getClientBase() {
  const origins = (process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  return origins[0] || 'http://localhost:5173';
}

// Подготовка безопасного представления пользователя (без пароля)
function toPublicUser(user) {
  return {
    _id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

// Регистрация нового пользователя
exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Серверная валидация формы
    const errors = {};
    if (!username || !isValidUsername(username)) {
      errors.username = 'Логин: 3–30 символов, только латиница, цифры и "_"';
    }
    if (!email || !isValidEmail(email)) {
      errors.email = 'Укажите корректный email';
    }
    if (!password || String(password).length < 6) {
      errors.password = 'Пароль должен содержать не менее 6 символов';
    }
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Ошибка валидации', details: errors });
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ $or: [{ username: normalizedUsername }, { email: normalizedEmail }] });
    if (existing) {
      return res.status(400).json({
        message: 'Пользователь уже существует',
        details: {
          username: existing.username === normalizedUsername ? 'Этот логин уже занят' : undefined,
          email: existing.email === normalizedEmail ? 'Этот email уже зарегистрирован' : undefined,
        },
      });
    }

    const user = await User.create({ username: normalizedUsername, email: normalizedEmail, password });
    const token = generateToken(user);
    res.status(201).json({ token, user: toPublicUser(user) });
  } catch (error) {
    next(error);
  }
};

// Вход по логину или email
exports.login = async (req, res, next) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res.status(400).json({ message: 'Укажите логин (или email) и пароль' });
    }

    const user = await User.findOne({
      $or: [{ username: String(login).trim() }, { email: String(login).trim().toLowerCase() }],
    }).select('+password');

    if (!user || !(await user.matchPassword(String(password)))) {
      return res.status(401).json({ message: 'Неверный логин или пароль' });
    }

    const token = generateToken(user);
    res.json({ token, user: toPublicUser(user) });
  } catch (error) {
    next(error);
  }
};

// Данные текущего пользователя
exports.getMe = async (req, res) => {
  res.json({ user: toPublicUser(req.user) });
};

// Редирект на страницу согласия Google (начало OAuth-потока).
exports.googleAuth = async (req, res, next) => {
  try {
    const clientBase = getClientBase();
    const clientId = process.env.GOOGLE_CLIENT_ID || '';
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI ||
      `http://localhost:${process.env.PORT || 5000}/api/auth/google/callback`;

    if (!clientId || !clientSecret) {
      return res.redirect(
        `${clientBase}/login?error=${encodeURIComponent(
          'Вход через Google не настроен: укажите GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET в server/.env'
        )}`
      );
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'online',
      prompt: 'select_account',
    });

    return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  } catch (error) {
    next(error);
  }
};

// Callback Google OAuth: обмен code на токен, поиск/создание пользователя, выдача JWT.
exports.googleCallback = async (req, res, next) => {
  try {
    const clientBase = getClientBase();
    const fail = (message) =>
      res.redirect(`${clientBase}/login?error=${encodeURIComponent(message)}`);

    const { code } = req.query;
    if (!code) return fail('Не получен код авторизации Google');

    const clientId = process.env.GOOGLE_CLIENT_ID || '';
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI ||
      `http://localhost:${process.env.PORT || 5000}/api/auth/google/callback`;

    if (!clientId || !clientSecret) return fail('Вход через Google не настроен');

    let tokenData;
    try {
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });
      tokenData = await tokenResponse.json();
    } catch {
      return fail('Не удалось обменять код на токен Google');
    }

    if (!tokenData.id_token) {
      return fail('Google не вернул id_token (проверьте GOOGLE_REDIRECT_URI и GOOGLE_CLIENT_SECRET)');
    }

    const decoded = jwt.decode(tokenData.id_token);
    if (!decoded || !decoded.email) return fail('Не удалось получить email из профиля Google');

    const email = decoded.email.toLowerCase();
    let user = await User.findOne({ $or: [{ email }, { googleId: decoded.sub }] });

    if (!user) {
      const base =
        email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 24) || 'google_user';
      let username = base;
      let counter = 1;
      // Гарантируем уникальность логина, не жертвуя читаемостью.
      // eslint-disable-next-line no-await-in-loop
      while (await User.findOne({ username })) {
        username = `${base}_${counter++}`;
      }

      user = await User.create({
        username,
        email,
        password: `${crypto.randomUUID()}${crypto.randomUUID()}`,
        googleId: decoded.sub,
      });
    } else if (!user.googleId) {
      // Привязываем Google-аккаунт к уже существующему пользователю (без перевалидации пароля).
      await User.findByIdAndUpdate(user._id, { googleId: decoded.sub }, { runValidators: false });
    }

    const token = generateToken(user);
    return res.redirect(`${clientBase}/login?token=${token}`);
  } catch (error) {
    next(error);
  }
};