/**
 * Обработчик несуществующих маршрутов.
 */
function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Маршрут не найден: ${req.method} ${req.originalUrl}`));
}

/**
 * Централизованный обработчик ошибок.
 */
function errorHandler(err, req, res, next) {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Внутренняя ошибка сервера';
  const details = [];

  // Ошибки валидации Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Ошибка валидации данных';
    for (const field of Object.keys(err.errors)) {
      details.push({ field, message: err.errors[field].message });
    }
  }

  // Дубликат уникального ключа
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'поле';
    message = `Значение поля "${field}" уже существует.`;
  }

  // Некорректный ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Некорректный идентификатор: ${err.value}`;
  }

  if (process.env.NODE_ENV === 'production') {
    return res.status(statusCode).json({ message, details });
  }

  return res.status(statusCode).json({
    message,
    details,
    stack: err.stack,
  });
}

module.exports = { notFound, errorHandler };