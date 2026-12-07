require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

const User = require('../models/User');
const Genre = require('../models/Genre');
const Movie = require('../models/Movie');
const CinemaHall = require('../models/CinemaHall');
const Showtime = require('../models/Showtime');
const Review = require('../models/Review');
const Ticket = require('../models/Ticket');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cinema';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('[seed] Подключено к MongoDB');

  // Очистка коллекций
  await Promise.all([
    User.deleteMany({}),
    Genre.deleteMany({}),
    Movie.deleteMany({}),
    CinemaHall.deleteMany({}),
    Showtime.deleteMany({}),
    Review.deleteMany({}),
    Ticket.deleteMany({}),
  ]);
  console.log('[seed] Коллекции очищены');

  // --- Пользователи ---
  const admin = await User.create({ username: 'admin', email: 'admin@cinema.by', password: 'admin123', role: 'admin' });
  const demoUser = await User.create({ username: 'demo', email: 'demo@cinema.by', password: 'demo123', role: 'user' });
  console.log('[seed] Пользователи созданы: admin/admin123, demo/demo123');

  // --- Жанры ---
  const genreNames = ['Драма', 'Комедия', 'Фантастика', 'Боевик', 'Триллер', 'Ужасы', 'Приключения', 'Мелодрама', 'Анимация', 'Документальный'];
  const genres = {};
  for (const name of genreNames) {
    genres[name] = await Genre.create({ name, description: `Фильмы в жанре «${name}»` });
  }
  console.log('[seed] Жанры созданы:', genreNames.length);

  // --- Фильмы (12 штук) ---
  const movieData = [
    { ru: 'За горизонтом', en: 'Beyond the Horizon', g: ['Фантастика', 'Приключения'], d: 142, b: 180000000, r: 8.7, cnt: ['США', 'Канада'] },
    { ru: 'Тени прошлого', en: 'Shadows of the Past', g: ['Триллер', 'Драма'], d: 118, b: 45000000, r: 7.9, cnt: ['Великобритания'] },
    { ru: 'Космический рубеж', en: 'Space Frontier', g: ['Фантастика', 'Боевик'], d: 155, b: 220000000, r: 8.1, cnt: ['США'] },
    { ru: 'Смех сквозь слёзы', en: 'Laughter Amid Tears', g: ['Комедия', 'Мелодрама'], d: 97, b: 12000000, r: 7.4, cnt: ['Франция'] },
    { ru: 'Последний свидетель', en: 'The Last Witness', g: ['Триллер', 'Драма'], d: 124, b: 30000000, r: 8.3, cnt: ['США', 'Германия'] },
    { ru: 'Дом на холме', en: 'The House on the Hill', g: ['Ужасы', 'Триллер'], d: 104, b: 8500000, r: 6.8, cnt: ['США'] },
    { ru: 'Город мечты', en: 'City of Dreams', g: ['Драма', 'Мелодрама'], d: 131, b: 28000000, r: 8.0, cnt: ['Италия'] },
    { ru: 'Стальной кулак', en: 'Fist of Steel', g: ['Боевик', 'Приключения'], d: 113, b: 95000000, r: 7.1, cnt: ['США', 'Китай'] },
    { ru: 'Однажды зимой', en: 'Once Upon a Winter', g: ['Мелодрама', 'Драма'], d: 109, b: 15000000, r: 7.7, cnt: ['Норвегия'] },
    { ru: 'Цифровой лабиринт', en: 'Digital Maze', g: ['Фантастика', 'Триллер'], d: 139, b: 160000000, r: 8.5, cnt: ['США', 'Япония'] },
    { ru: 'Весёлые каникулы', en: 'Happy Holidays', g: ['Комедия', 'Анимация'], d: 95, b: 70000000, r: 7.0, cnt: ['США'] },
    { ru: 'Планета океанов', en: 'Planet of Oceans', g: ['Документальный', 'Приключения'], d: 78, b: 5000000, r: 8.9, cnt: ['Великобритания'] },
  ];

  const movies = [];
  for (const m of movieData) {
    const movie = await Movie.create({
      titleRu: m.ru,
      titleEn: m.en,
      description: `«${m.ru}» — ${describeGenre(m.g)} история, которая держит зрителя в напряжении до финальных титров. Фильм сочетает яркую постановку, запоминающихся персонажей и выразительный визуальный стиль.`,
      duration: m.d,
      budget: m.b,
      rating: m.r,
      posterUrl: '',
      trailerUrl: '',
      countries: m.cnt,
      genres: m.g.map((name) => genres[name]._id),
    });
    movies.push(movie);
  }
  console.log('[seed] Фильмы созданы:', movies.length);

  // --- Кинозалы ---
  const halls = await CinemaHall.create([
    { name: 'Зал «Красный»', rowsCount: 8, seatsPerRow: 10 },
    { name: 'Зал «Синий»', rowsCount: 6, seatsPerRow: 8 },
    { name: 'Зал «VIP»', rowsCount: 4, seatsPerRow: 6 },
  ]);
  console.log('[seed] Залы созданы:', halls.length);

  // --- Сеансы (на ближайшие 5 дней) ---
  const now = new Date();
  let showtimeCount = 0;
  for (let day = 0; day < 5; day += 1) {
    for (let slot = 0; slot < 4; slot += 1) {
      const start = new Date(now);
      start.setDate(start.getDate() + day + (day === 0 && start.getHours() > 20 ? 1 : 0));
      start.setHours(10 + slot * 3, slot % 2 === 0 ? 0 : 30, 0, 0);

      const movie = movies[(day * 4 + slot) % movies.length];
      const hall = halls[(day + slot) % halls.length];
      await Showtime.create({
        movie: movie._id,
        hall: hall._id,
        startTime: start,
        ticketPrice: hall.name.includes('VIP') ? 18 : 12,
      });
      showtimeCount += 1;
    }
  }
  console.log('[seed] Сеансы созданы:', showtimeCount);

  // --- Несколько отзывов ---
  await Review.create([
    { movie: movies[0]._id, user: demoUser._id, rating: 9, text: 'Потрясающий визуальный ряд и отличная игра актёров!' },
    { movie: movies[6]._id, user: admin._id, rating: 8, text: 'Трогательная история, рекомендую к просмотру.' },
  ]);
  console.log('[seed] Отзывы созданы');

  console.log('[seed] Наполнение данными завершено.');
  console.log('[seed] Учётные записи: admin/admin123, demo/demo123');
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error('[seed] Ошибка:', error);
  process.exit(1);
});

function describeGenre(genreList) {
  const main = genreList[0];
  const map = {
    Фантастика: 'фантастическая',
    Приключения: 'приключенческая',
    Триллер: 'захватывающая',
    Драма: 'глубокая драматическая',
    Комедия: 'искромётная комедийная',
    Мелодрама: 'проникновенная',
    Ужасы: 'атмосферная',
    Боевик: 'динамичная',
    Анимация: 'яркая анимационная',
    Документальный: 'познавательная документальная',
  };
  return map[main] || 'увлекательная';
}