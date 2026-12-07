const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    titleRu: {
      type: String,
      required: [true, 'Название (РУС) обязательно'],
      trim: true,
      maxlength: [150, 'Русское название не должно превышать 150 символов'],
    },
    titleEn: {
      type: String,
      required: [true, 'Название (ENG) обязательно'],
      trim: true,
      maxlength: [150, 'Английское название не должно превышать 150 символов'],
    },
    description: {
      type: String,
      required: [true, 'Описание фильма обязательно'],
      trim: true,
      minlength: [20, 'Описание должно содержать не менее 20 символов'],
    },
    duration: {
      type: Number,
      required: [true, 'Длительность обязательна'],
      min: [1, 'Длительность должна быть положительным числом'],
      max: [600, 'Длительность не может превышать 600 минут'],
    },
    budget: {
      type: Number,
      min: [0, 'Бюджет не может быть отрицательным'],
      default: 0,
    },
    rating: {
      type: Number,
      min: [0, 'Рейтинг не может быть меньше 0'],
      max: [10, 'Рейтинг не может быть больше 10'],
      default: 0,
    },
    posterUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Ссылка на постер слишком длинная'],
    },
    trailerUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Ссылка на трейлер слишком длинная'],
    },
    countries: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.every((c) => c.trim().length > 0),
        message: 'Название страны не может быть пустым',
      },
    },
    genres: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Genre',
      },
    ],
  },
  { timestamps: true }
);

// Текстовый индекс для быстрого поиска по названиям и описанию
movieSchema.index({ titleRu: 'text', titleEn: 'text', description: 'text' });

module.exports = mongoose.model('Movie', movieSchema);