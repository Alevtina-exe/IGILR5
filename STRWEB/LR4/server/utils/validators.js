/**
 * Небольшие вспомогательные функции для валидации на стороне сервера.
 */

// Простая валидация email (не заменяет Mongoose-валидатор, а даёт понятные сообщения)
function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(String(email).trim());
}

// Проверка имени пользователя
function isValidUsername(username) {
  return /^[a-zA-Z0-9_]{3,30}$/.test(String(username).trim());
}

// Преобразование значения в целое неотрицательное число
function toPositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

module.exports = {
  isValidEmail,
  isValidUsername,
  toPositiveInt,
};