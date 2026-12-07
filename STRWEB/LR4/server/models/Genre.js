const mongoose = require('mongoose');

const genreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Название жанра обязательно'],
      unique: true,
      trim: true,
      minlength: [2, 'Название жанра слишком короткое'],
      maxlength: [80, 'Название жанра слишком длинное'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Описание жанра не должно превышать 500 символов'],
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Genre', genreSchema);