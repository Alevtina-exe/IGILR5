export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'По дате добавления' },
  { value: 'titleRu', label: 'По названию (РУС)' },
  { value: 'rating', label: 'По рейтингу' },
  { value: 'duration', label: 'По длительности' },
];

export const RATING_LABELS = {
  10: 'Шедевр',
  9: 'Отлично',
  8: 'Очень хорошо',
  7: 'Хорошо',
  6: 'Неплохо',
  5: 'Средне',
  4: 'Так себе',
  3: 'Слабо',
  2: 'Плохо',
  1: 'Ужасно',
};

// Ключ LocalStorage для токена и текущего пользователя
export const TOKEN_KEY = 'cinema_token';
export const USER_KEY = 'cinema_user';

// Ключ LocalStorage для таймера бронирования (setTimeout-демонстрация)
export const BOOKING_STATE_KEY = 'cinema_booking_state';