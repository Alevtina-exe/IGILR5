const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Фильм отзыва обязателен'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Автор отзыва обязателен'],
    },
    rating: {
      type: Number,
      required: [true, 'Оценка обязательна'],
      min: [1, 'Оценка должна быть не меньше 1'],
      max: [10, 'Оценка должна быть не больше 10'],
    },
    text: {
      type: String,
      trim: true,
      maxlength: [1000, 'Текст отзыва не должен превышать 1000 символов'],
      default: '',
    },
  },
  { timestamps: true }
);

// Один пользователь — один отзыв на фильм
reviewSchema.index({ movie: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);