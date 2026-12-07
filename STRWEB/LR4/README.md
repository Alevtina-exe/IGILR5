# Кинотеатр «Гранд Синема» — ЛР4 (React + Node.js / Express + MongoDB)

Полнофункциональный веб-сайт кинотеатра по **варианту 16 «Кинотеатр»**.
Сервер реализован на **Node.js (Express)** с базой данных **MongoDB (Mongoose)**,
клиент — на **React (Vite)** с навигацией через `react-router-dom`.

> Пример из задания: MERN-стек (MongoDB + Express + React + Node).

📘 **Подробная пошаговая инструкция** по запуску, работе и настройке AI-ключей
(включая выбор «Application data» для Google Vision) — в файле **[ЗАПУСК.md](./ЗАПУСК.md)**.

---

## Содержание

1. [Возможности](#возможности)
2. [Технологии](#технологии)
3. [Запуск проекта](#запуск-проекта)
4. [Учётные записи](#учётные-записи)
5. [Структура проекта](#структура-проекта)
6. [REST API](#rest-api)
7. [Соответствие требованиям задания](#соответствие-требованиям-задания)

---

## Возможности

- 🔐 **Аутентификация/авторизация**: по логину/паролю (JWT-токены, bcrypt-хэширование)
  и вход через **Google (OAuth 2.0)**.
- 🎬 **Каталог фильмов** с поиском, сортировкой и фильтром по жанру.
- 🕒 **Расписание сеансов** с фильтрацией (сегодня / ближайшие).
- 🎫 **Бронирование билетов**: интерактивный выбор мест, Promise-цепочка покупки
  (выбор места → бронирование → оплата → отправка билета) и автоматическое
  освобождение неоплаченной брони через `setTimeout` (с сохранением в `localStorage`).
- 🤖 **AI-возможности** (от 7 баллов): рекомендации фильмов (Groq / OpenAI-совместимый LLM)
  и анализ эмоций зрителей (Google Vision) с автоматическим **демо-режимом** без API-ключей.
- ⬇️ **Загрузка трейлеров** через `XMLHttpRequest` с прогрессом буферизации.
- ⭐ **Отзывы** с оценкой 1–10.
- 🛠 **Панель управления (CRUD)** для администраторов: фильмы, сеансы,
  залы, жанры (добавление/редактирование/удаление через React-формы).
- 🌐 **Часовые пояса**: отображение текущей даты, времени и дат
  добавления/изменения записей в часовом поясе пользователя и в UTC.
- 🎨 **Тёмная кинематографичная тема** на CSS-переменных, Flexbox/Grid, анимациях,
  псевдоклассах и адаптивной вёрстке (без Bootstrap).

---

## Технологии

**Сервер** (`server/`): Node.js, Express, Mongoose, bcryptjs, jsonwebtoken, dotenv, cors.
**Клиент** (`client/`): React 18, Vite, react-router-dom, axios.
**База данных**: MongoDB.

---

## Запуск проекта

### 0. Предварительные требования

- Node.js **18+** и npm;
- MongoDB (локально) **или** Docker для запуска MongoDB в контейнере.

### Быстрый запуск (одной командой)

Из **корня проекта (`LR4/`)** можно запустить сервер и клиент одновременно:

```bash
npm install          # однократно — зависимости корня (concurrently)
npm run install:all  # однократно — зависимости server/ и client/
docker compose up -d mongo   # при первом запуске — поднять MongoDB
npm run seed         # при первом запуске — наполнить БД демо-данными
npm run dev          # сервер + клиент одновременно
```

`npm run dev` запускает `server` (nodemon → `http://localhost:5000`) и `client`
(Vite → `http://localhost:5173`) в одном терминале. Останов — `Ctrl+C`.

Подробные отдельные шаги описаны ниже.

### 1. Поднять MongoDB

Вариант А — через Docker (рекомендуется):

```bash
docker compose up -d mongo
```

Вариант Б — локально установленный MongoDB на `localhost:27017`.

### 2. Запустить сервер

```bash
cd server
npm install
npm run seed     # наполнить БД демо-данными (12 фильмов, залы, сеансы, пользователи)
npm run dev      # или: npm start
```

Сервер запустится на `http://localhost:5000` (health-check: `/api/health`).

### 3. Запустить клиент

```bash
cd client
npm install
npm run dev
```

Откройте **http://localhost:5173** — Vite проксирует запросы `/api` на сервер.

### Сборка production-версии клиента

```bash
cd client
npm run build
```

Собранная версия кладётся в `client/dist` и автоматически раздаётся Express-сервером:
достаточно запустить только сервер и открыть `http://localhost:5000`.

---

## Учётные записи

| Логин | Пароль   | Примечание                |
|-------|----------|---------------------------|
| admin | admin123 | администратор (управление)|
| demo  | demo123  | обычный пользователь      |

---

## Структура проекта

```
LR4/
├── docker-compose.yml          # сервис MongoDB
├── server/                     # Express + Mongoose
│   ├── server.js               # точка входа, endpoint трейлеров, статика
│   ├── config/db.js
│   ├── models/                 # User, Genre, Movie, CinemaHall, Showtime, Ticket, Review
│   ├── controllers/            # auth, movie, genre, hall, showtime, ticket, review, ai
│   ├── routes/
│   ├── middleware/             # auth (JWT), error
│   └── utils/                  # apiFeatures (поиск/сортировка), seed, validators
└── client/                     # React + Vite
    └── src/
        ├── api/                # axios-клиент и функции запросов
        ├── context/            # AuthContext (useContext)
        ├── hooks/              # useFetch, useDebounce, useLocalStorage
        ├── components/         # EmotionAnalyzer, MovieRecommender, ShowtimeManager, ...
        ├── pages/              # HomePage, CatalogPage, MovieDetailPage, ... (9 страниц)
        ├── styles/             # global.css, components.css
        └── utils/
```

---

## REST API

| Метод | Маршрут | Доступ | Описание |
|-------|---------|--------|----------|
| POST | `/api/auth/register` | все | регистрация |
| POST | `/api/auth/login` | все | вход |
| GET  | `/api/auth/me` | auth | текущий пользователь |
| GET  | `/api/movies` | все | каталог (поиск, сортировка, пагинация) |
| GET  | `/api/movies/:id` | все | фильм |
| POST/PUT/DELETE | `/api/movies` / `/:id` | admin | CRUD фильмов |
| GET  | `/api/genres` / `/api/halls` | все | справочники |
| POST/PUT/DELETE | `/api/genres`, `/api/halls` | admin | CRUD справочников |
| GET  | `/api/showtimes` | все | сеансы |
| GET  | `/api/showtimes/:id/seats` | все | карта занятости зала |
| POST/PUT/DELETE | `/api/showtimes` | admin | CRUD сеансов |
| POST | `/api/tickets` | auth | бронирование мест |
| GET  | `/api/tickets/me` | auth | мои билеты |
| POST | `/api/tickets/pay` | auth | оплата |
| DELETE | `/api/tickets/:id` | auth | освобождение |
| GET/POST/PUT/DELETE | `/api/reviews` | все/auth | отзывы |
| POST | `/api/ai/recommend` | все | рекомендации фильмов |
| POST | `/api/ai/analyze-emotion` | все | анализ эмоций |
| GET  | `/api/trailers/:movieId` | все | поток трейлера (XHR-буферизация) |

---

## Соответствие требованиям задания

| Требование | Реализация |
|------------|------------|
| Минимум 4 модели MongoDB с валидаторами | 7 моделей: User, Genre, Movie, CinemaHall, Showtime, Ticket, Review |
| Аутентификация логин/пароль + Google OAuth | JWT + bcrypt, маршруты `register`/`login`/`me`/`google`/`google/callback` |
| CRUD (контент) для администраторов + поиск/сортировка | protected-маршруты + `requireAdmin`, React-формы, `ApiFeatures` |
| Гости: только просмотр/поиск/сортировка/авторизация | GET-маршруты публичны, запись — только с токеном |
| ≥10 записей | `seed.js` наполняет 12 фильмов + залы + сеансы |
| Даты в часовом поясе пользователя и UTC | `TimeZoneInfo`, столбцы дат в таблицах (`formatDateTimeLocal/UTC`) |
| Минимум 4 страницы на React + навигация | 9 страниц, `react-router-dom`, `Navbar` |
| Компоненты: декларативная/стрелочная/класс | `MovieCard` (function), `ShowtimeManager` (arrow), `MovieRecommender` (class) |
| props + значения по умолчанию | `defaultProps` в нескольких компонентах |
| Вложенные компоненты | `MovieCard`→`MoviePoster`, `BookingFlow`→`SeatSelector` и др. |
| ≥7 обработчиков событий | onClick, onChange, onSubmit, onKeyDown, onMouseEnter, onMouseLeave, onFocus, onBlur |
| state / хуки | `useState`, `useEffect`, `useContext`, `useReducer`, `useMemo`, `useRef` |
| CSS без Bootstrap | Flexbox/Grid, transitions/animations, `:hover/:focus/:active`, CSS-переменные, адаптивность |
| Валидация на сервере и клиенте | сообщения в контроллерах и в React-формах |
| Ограничение API (гость/юзер/админ) | middleware `protect` + `requireAdmin` на CRUD контента |
| AI API (≥7 баллов) | `/api/ai/recommend` (Groq / OpenAI-совместимый LLM) и `/api/ai/analyze-emotion` (Google Vision) + демо-режим |
| Асинхронность (≥7 баллов) | `XMLHttpRequest` (трейлер), `setTimeout` (автоосвобождение брони), `Promise` (цепочка покупки) + `localStorage` |

### Индивидуальное задание (вариант 16)

| Компонент | Тип | Где реализован |
|-----------|-----|----------------|
| EmotionAnalyzer | функциональный с `useReducer` | `client/src/components/EmotionAnalyzer.jsx` |
| MovieRecommender | классовый | `client/src/components/MovieRecommender.jsx` |
| ShowtimeManager | стрелочная функция | `client/src/components/ShowtimeManager.jsx` |

Обработчики: `onEmotionDetect`, `onMovieRecommend`, `onShowtimeSelect`,
`onTicketBook`, `onSeatSelect`, `onTrailerPlay`, `onRating`.

---

## Примечание про AI-ключи

По умолчанию AI-функции работают в **демо-режиме** (без внешних вызовов).
Для реальных вызовов укажите в `server/.env`:

**Рекомендации фильмов** — бесплатный OpenAI-совместимый провайдер **Groq**:

```
OPENAI_API_KEY=gsk_...                 # бесплатный ключ: https://console.groq.com/keys
OPENAI_BASE_URL=https://api.groq.com/openai/v1
OPENAI_MODEL=llama-3.3-70b-versatile
```

Альтернатива — **OpenRouter** (модели с `:free`) или обычный **OpenAI** (нужен платный
ключ): меняются только `OPENAI_BASE_URL` и `OPENAI_MODEL`, формат запроса/ответа тот же.

**Анализ эмоций** — Google Vision:

```
GOOGLE_VISION_API_KEY=AIza...
```

или файл сервисного аккаунта Google:
```
GOOGLE_APPLICATION_CREDENTIALS=путь/к/credentials.json
```

**Вход через Google (OAuth 2.0, «от 7 баллов»)** — в `server/.env`:

```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
```

После этого добавьте в Google Cloud Console → Credentials → OAuth 2.0 Client
redirect URI `http://localhost:5000/api/auth/google/callback`.