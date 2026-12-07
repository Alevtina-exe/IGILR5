const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.generateToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Защитный middleware: пропускает только запросы с валидным Bearer-токеном.
 * Используется для ограничения доступа к API для неавторизованных пользователей.
 */
exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Требуется авторизация. Войдите в систему.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'Пользователь, которому выдан токен, не найден.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Недействительный или истёкший токен авторизации.' });
  }
};

/**
 * Дополнительный middleware: пропускает только администраторов.
 * Используется после protect на маршрутах создания/изменения/удаления контента.
 */
exports.requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ запрещён: требуются права администратора.' });
  }
  next();
};