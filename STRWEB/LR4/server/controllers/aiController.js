const Movie = require('../models/Movie');

// --- Вспомогательные функции демо-режима ---

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function matchesQuery(movie, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  return (
    movie.titleRu.toLowerCase().includes(q) ||
    movie.titleEn.toLowerCase().includes(q) ||
    (movie.description || '').toLowerCase().includes(q)
  );
}

function demoRecommendation(movies, query, genres) {
  const genreSet = new Set((genres || []).map((g) => String(g)));
  return movies
    .map((movie) => {
      let score = (movie.rating || 0) * 10;
      const movieGenres = (movie.genres || []).map((g) => String(g._id || g));
      if (movieGenres.some((id) => genreSet.has(id))) score += 30;
      if (matchesQuery(movie, query)) score += 20;
      score += hashString(movie.titleEn) % 15;
      return { movie, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ movie, score }) => ({
      _id: movie._id,
      titleRu: movie.titleRu,
      titleEn: movie.titleEn,
      rating: movie.rating,
      reason: `Оценка соответствия: ${Math.round(Math.min(100, score))}%`,
    }));
}

const SCENE_PROFILES = {
  'Комедия': { 'Восторг': 15, 'Радость': 55, 'Напряжение': 8, 'Грусть': 3 },
  'Хоррор': { 'Восторг': 8, 'Радость': 5, 'Напряжение': 62, 'Грусть': 8 },
  'Драма': { 'Восторг': 10, 'Радость': 8, 'Напряжение': 18, 'Грусть': 42 },
  'Экшен-сцена': { 'Восторг': 45, 'Радость': 12, 'Напряжение': 22, 'Грусть': 4 },
};

function demoEmotionAnalysis(sceneLabel, seedValue, imageHash = 0) {
  const profile = SCENE_PROFILES[sceneLabel] || SCENE_PROFILES['Экшен-сцена'];
  const h = hashString(`${sceneLabel || 'сцена'}|${seedValue || '0'}|${imageHash || 0}`);

  // Детерминированный «разброс» в пределах ±7, зависящий от сцены и фото
  const jitter = (base, bit) => Math.max(0, base + ((h >> bit) % 15) - 7);

  const emotions = [
    { label: 'Восторг', value: jitter(profile['Восторг'], 3) },
    { label: 'Радость', value: jitter(profile['Радость'], 7) },
    { label: 'Напряжение', value: jitter(profile['Напряжение'], 11) },
    { label: 'Грусть', value: jitter(profile['Грусть'], 15) },
  ];
  const neutral = Math.max(0, 100 - emotions.reduce((s, e) => s + e.value, 0));
  const all = [...emotions, { label: 'Нейтрально', value: neutral }];

  const total = all.reduce((s, e) => s + e.value, 0) || 1;
  const result = all.map((e) => ({ label: e.label, value: Math.round((e.value / total) * 100) }));
  const dominant = result.reduce((best, e) => (e.value > best.value ? e : best), result[0]).label;

  return { emotions: result, dominant };
}

// --- Google Vision: реальный анализ лиц ---

// Убирает префикс data:image/...;base64, если он есть
function parseBase64(imageData) {
  if (!imageData) return '';
  if (imageData.startsWith('data:')) {
    const comma = imageData.indexOf(',');
    return comma >= 0 ? imageData.slice(comma + 1) : imageData;
  }
  return imageData;
}

const LIKELIHOOD_PERCENT = {
  UNKNOWN: 20,
  VERY_UNLIKELY: 10,
  UNLIKELY: 30,
  POSSIBLE: 50,
  LIKELY: 70,
  VERY_LIKELY: 90,
};

function likelihoodToPercent(value) {
  return LIKELIHOOD_PERCENT[value] ?? 50;
}

const EMOTION_LIKELIHOOD_KEYS = ['joyLikelihood', 'surpriseLikelihood', 'angerLikelihood', 'sorrowLikelihood'];

// Google с 15.10.2026 отдаёт эмоциональные likelihood как UNKNOWN (или не отдаёт вовсе).
function hasEmotionData(faces) {
  return faces.some((f) => EMOTION_LIKELIHOOD_KEYS.some((k) => f[k] && f[k] !== 'UNKNOWN'));
}

// Усреднение конкретного likelihood по лицам, игнорируя отсутствующие/UNKNOWN значения.
function avgLikelihood(faces, key) {
  const values = faces
    .map((f) => f[key])
    .filter((v) => v && v !== 'UNKNOWN')
    .map(likelihoodToPercent);
  return values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
}

// Агрегация лиц в «эмоции зала»
function aggregateVisionFaces(faces) {
  const joy = avgLikelihood(faces, 'joyLikelihood');
  const surprise = avgLikelihood(faces, 'surpriseLikelihood');
  const anger = avgLikelihood(faces, 'angerLikelihood');
  const sorrow = avgLikelihood(faces, 'sorrowLikelihood');

  const neutral = Math.max(0, 100 - joy - surprise - anger - sorrow);
  const raw = [
    { label: 'Восторг', value: joy },
    { label: 'Радость', value: surprise },
    { label: 'Напряжение', value: anger },
    { label: 'Грусть', value: sorrow },
    { label: 'Нейтрально', value: neutral },
  ];

  const total = raw.reduce((sum, e) => sum + e.value, 0) || 1;
  const emotions = raw.map((e) => ({ label: e.label, value: Math.round((e.value / total) * 100) }));
  const dominant = emotions.reduce((best, e) => (e.value > best.value ? e : best), emotions[0]).label;

  return { emotions, dominant };
}

async function callGoogleVision(apiKey, imageData) {
  const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requests: [
        {
          image: { content: parseBase64(imageData) },
          features: [{ type: 'FACE_DETECTION', maxResults: 10 }],
        },
      ],
    }),
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json?.error?.message || `HTTP ${response.status}`);
  }
  return json;
}

// --- LLM-провайдер (OpenAI, Groq, OpenRouter и др.) — формирование рекомендаций ---

async function callOpenAI(apiKey, allMovies, query) {
  const catalog = allMovies.map((m) => ({
    id: String(m._id),
    title: m.titleRu,
    titleEn: m.titleEn,
    rating: m.rating,
    duration: m.duration,
    genres: m.genres.map((g) => g.name),
    description: (m.description || '').slice(0, 200),
  }));

  const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };
  // OpenRouter (опционально) принимает эти заголовки для статистики — проверяется окружением
  if (process.env.OPENROUTER_HTTP_REFERER) headers['HTTP-Referer'] = process.env.OPENROUTER_HTTP_REFERER;
  if (process.env.OPENROUTER_APP_TITLE) headers['X-Title'] = process.env.OPENROUTER_APP_TITLE;

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'Ты — киноконсультант. Рекомендуй фильмы из каталога на русском языке. Верни ТОЛЬКО JSON-массив из 3 объектов {id, title, reason}.',
        },
        {
          role: 'user',
          content: `Запрос: ${query || 'подбери что-нибудь интересное'}.\nКаталог: ${JSON.stringify(catalog)}`,
        },
      ],
      temperature: 0.7,
    }),
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json?.error?.message || `HTTP ${response.status}`);
  }

  const content = json.choices?.[0]?.message?.content || '';
  const match = content.match(/\[[\s\S]*\]/);
  const parsed = match ? JSON.parse(match[0]) : [];

  const byId = new Map(catalog.map((c) => [c.id, c]));

  const recommendations = parsed
    .map((item) => {
      const found = byId.get(String(item.id));
      return found
        ? {
            _id: item.id,
            titleRu: found.title,
            titleEn: found.titleEn,
            rating: found.rating,
            reason: item.reason || 'Рекомендовано ИИ',
          }
        : null;
    })
    .filter(Boolean);

  if (!recommendations.length) {
    throw new Error('Модель не вернула подходящих рекомендаций из каталога');
  }
  return recommendations;
}

// --- Основные контроллеры ---

exports.recommend = async (req, res, next) => {
  try {
    const { query = '', genres = [] } = req.body || {};
    const allMovies = await Movie.find().populate('genres', 'name');

    if (!allMovies.length) {
      return res.status(404).json({ message: 'В базе пока нет фильмов для рекомендации' });
    }

    const apiKey = (process.env.OPENAI_API_KEY || '').trim();

    if (apiKey) {
      try {
        const recommendations = await callOpenAI(apiKey, allMovies, query);
        return res.json({
          source: 'ai',
          recommendations,
          note: 'Рекомендации сгенерированы с помощью ИИ',
        });
      } catch (aiError) {
        console.error('[ai] Ошибка ИИ-провайдера:', aiError.message);
        return res.json({
          source: 'demo',
          recommendations: demoRecommendation(allMovies, query, genres),
          note: `Ключ ИИ задан, но запрос не удался (${aiError.message}) — показана резервная подборка.`,
        });
      }
    }

    return res.json({
      source: 'demo',
      recommendations: demoRecommendation(allMovies, query, genres),
      note: 'Демо-режим подбора. Укажите OPENAI_API_KEY (и при необходимости OPENAI_BASE_URL) в .env для реальных рекомендаций ИИ.',
    });
  } catch (error) {
    next(error);
  }
};

exports.analyzeEmotion = async (req, res, next) => {
  try {
    const { sceneLabel = '', imageData = '', seedValue = '' } = req.body || {};
    const apiKey = (process.env.GOOGLE_VISION_API_KEY || '').trim();
    const hasKey = Boolean(apiKey || (process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim());

    // Реальный анализ: нужен ключ И изображение
    if (apiKey && imageData) {
      try {
        const visionJson = await callGoogleVision(apiKey, imageData);
        const faces = visionJson.responses?.[0]?.faceAnnotations || [];

        if (faces.length) {
          if (hasEmotionData(faces)) {
            const analysis = aggregateVisionFaces(faces);
            return res.json({
              source: 'google-vision',
              ...analysis,
              faces: faces.length,
              note: `Google Vision распознал лиц: ${faces.length}.`,
            });
          }

          const fallback = demoEmotionAnalysis(sceneLabel, seedValue, hashString(imageData));
          return res.json({
            source: 'demo',
            ...fallback,
            faces: faces.length,
            note: `Google Vision нашёл лиц: ${faces.length}, но эмоциональные likelihood отключены Google (с 15.10.2026), поэтому показан сценарный расчёт, индивидуальный для этого фото.`,
          });
        }

        return res.json({
          source: 'google-vision',
          emotions: [{ label: 'Нейтрально', value: 100 }],
          dominant: 'Нейтрально',
          note: 'Google Vision не обнаружил лиц на изображении.',
        });
      } catch (aiError) {
        console.error('[ai] Ошибка Google Vision:', aiError.message);
        return res.json({
          source: 'demo',
          ...demoEmotionAnalysis(sceneLabel, seedValue, hashString(imageData)),
          note: `Ключ Google Vision задан, но запрос не удался (${aiError.message}) — показан демо-результат.`,
        });
      }
    }

    if (hasKey && !imageData) {
      return res.json({
        source: 'demo',
        ...demoEmotionAnalysis(sceneLabel, seedValue),
        note: 'Ключ Google Vision задан, но для реального анализа эмоций нужно загрузить фото зрителей.',
      });
    }

    return res.json({
      source: 'demo',
      ...demoEmotionAnalysis(sceneLabel, seedValue, hashString(imageData)),
      note: 'Демо-анализ реакции зала. Укажите GOOGLE_VISION_API_KEY в .env для реального анализа по фото.',
    });
  } catch (error) {
    next(error);
  }
};