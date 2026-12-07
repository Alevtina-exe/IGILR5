const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');

const authRoutes = require('./routes/authRoutes');
const movieRoutes = require('./routes/movieRoutes');
const genreRoutes = require('./routes/genreRoutes');
const hallRoutes = require('./routes/hallRoutes');
const showtimeRoutes = require('./routes/showtimeRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();

// CORS: по умолчанию разрешаем запросы с указанного клиента (или любые для разработки)
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
  : ['*'];

app.use(
  cors({
    origin: allowedOrigins.includes('*') ? true : allowedOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));

// Подключение к MongoDB
connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/cinema');

// --- Демонстрационный endpoint для XMLHttpRequest: потоковая отдача трейлера ---
// Клиент загружает трейлер через XMLHttpRequest и видит реальный прогресс буферизации.
app.get('/api/trailers/:movieId', (req, res) => {
  const movieId = req.params.movieId;
  const total = 2 * 1024 * 1024; // 2 МБ
  const chunkSize = 128 * 1024;

  res.set({
    'Content-Type': 'video/mp4',
    'Content-Length': total,
    'X-Movie-Id': movieId,
    'Content-Disposition': `inline; filename="trailer-${movieId}.mp4"`,
    'Cache-Control': 'no-store',
  });

  let sent = 0;
  const chunk = Buffer.alloc(chunkSize, 0x5a);
  const timer = setInterval(() => {
    if (sent >= total) {
      clearInterval(timer);
      res.end();
      return;
    }
    const next = Math.min(chunkSize, total - sent);
    sent += next;
    res.write(chunk.subarray(0, next));
  }, 40);

  req.on('close', () => clearInterval(timer));
});

// --- API-маршруты ---
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Гранд Синема API',
    time: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/genres', genreRoutes);
app.use('/api/halls', hallRoutes);
app.use('/api/showtimes', showtimeRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/ai', aiRoutes);

// Раздача собранного React-приложения в production
const clientBuild = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientBuild));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(clientBuild, 'index.html'), (err) => {
    if (err) next();
  });
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[server] Сервер запущен: http://localhost:${PORT}`);
  console.log(`[server] Health-check: http://localhost:${PORT}/api/health`);
});