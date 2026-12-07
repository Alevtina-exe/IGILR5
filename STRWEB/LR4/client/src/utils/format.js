// Утилиты форматирования дат и чисел (в часовом поясе пользователя и UTC)

export function getUserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

function parseDate(value) {
  if (value instanceof Date) return value;
  return new Date(value);
}

// Дата и время в часовом поясе пользователя
export function formatDateTimeLocal(value) {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: getUserTimezone(),
  }).format(date);
}

// Дата и время в UTC
export function formatDateTimeUTC(value) {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(date);
}

// Только дата в часовом поясе пользователя
export function formatDateLocal(value) {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: getUserTimezone() }).format(date);
}

// Только время в часовом поясе пользователя
export function formatTimeLocal(value) {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', { timeStyle: 'short', timeZone: getUserTimezone() }).format(date);
}

// Текущая дата для пользователя (длинный формат)
export function currentDateLocal() {
  return new Intl.DateTimeFormat('ru-RU', { dateStyle: 'full', timeZone: getUserTimezone() }).format(new Date());
}

// Текущая дата в UTC
export function currentDateUTC() {
  return new Intl.DateTimeFormat('ru-RU', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date());
}

// Бюджет в долларах
export function formatBudget(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(num);
}

// Цена билета в белорусских рублях
export function formatPrice(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'BYN' }).format(num);
}

// Рейтинг одной цифрой
export function formatRating(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return num.toFixed(1);
}