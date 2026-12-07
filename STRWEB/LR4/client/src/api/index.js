import client from './client';

// --- Аутентификация ---
export const authApi = {
  register: (data) => client.post('/auth/register', data).then((r) => r.data),
  login: (data) => client.post('/auth/login', data).then((r) => r.data),
  me: () => client.get('/auth/me').then((r) => r.data),
};

// --- Фильмы ---
export const moviesApi = {
  list: (params) => client.get('/movies', { params }).then((r) => r.data),
  get: (id) => client.get(`/movies/${id}`).then((r) => r.data),
  create: (data) => client.post('/movies', data).then((r) => r.data),
  update: (id, data) => client.put(`/movies/${id}`, data).then((r) => r.data),
  remove: (id) => client.delete(`/movies/${id}`).then((r) => r.data),
};

// --- Жанры ---
export const genresApi = {
  list: (params) => client.get('/genres', { params }).then((r) => r.data),
  create: (data) => client.post('/genres', data).then((r) => r.data),
  update: (id, data) => client.put(`/genres/${id}`, data).then((r) => r.data),
  remove: (id) => client.delete(`/genres/${id}`).then((r) => r.data),
};

// --- Залы ---
export const hallsApi = {
  list: (params) => client.get('/halls', { params }).then((r) => r.data),
  create: (data) => client.post('/halls', data).then((r) => r.data),
  update: (id, data) => client.put(`/halls/${id}`, data).then((r) => r.data),
  remove: (id) => client.delete(`/halls/${id}`).then((r) => r.data),
};

// --- Сеансы ---
export const showtimesApi = {
  list: (params) => client.get('/showtimes', { params }).then((r) => r.data),
  get: (id) => client.get(`/showtimes/${id}`).then((r) => r.data),
  seats: (id) => client.get(`/showtimes/${id}/seats`).then((r) => r.data),
  create: (data) => client.post('/showtimes', data).then((r) => r.data),
  update: (id, data) => client.put(`/showtimes/${id}`, data).then((r) => r.data),
  remove: (id) => client.delete(`/showtimes/${id}`).then((r) => r.data),
};

// --- Билеты (только для авторизованных) ---
export const ticketsApi = {
  reserve: (data) => client.post('/tickets', data).then((r) => r.data),
  my: () => client.get('/tickets/me').then((r) => r.data),
  get: (id) => client.get(`/tickets/${id}`).then((r) => r.data),
  pay: (ticketIds) => client.post('/tickets/pay', { ticketIds }).then((r) => r.data),
  release: (id) => client.delete(`/tickets/${id}`).then((r) => r.data),
};

// --- Отзывы ---
export const reviewsApi = {
  list: (params) => client.get('/reviews', { params }).then((r) => r.data),
  create: (data) => client.post('/reviews', data).then((r) => r.data),
  update: (id, data) => client.put(`/reviews/${id}`, data).then((r) => r.data),
  remove: (id) => client.delete(`/reviews/${id}`).then((r) => r.data),
};

// --- AI ---
export const aiApi = {
  recommend: (data) => client.post('/ai/recommend', data).then((r) => r.data),
  analyzeEmotion: (data) => client.post('/ai/analyze-emotion', data).then((r) => r.data),
};

// --- Прочее ---
export const healthApi = {
  check: () => client.get('/health').then((r) => r.data),
};

// URL демо-трейлера (загружается через XMLHttpRequest)
export const trailerUrl = (movieId) => `/api/trailers/${movieId}`;