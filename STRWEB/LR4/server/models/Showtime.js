const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Фильм сеанса обязателен'],
    },
    hall: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CinemaHall',
      required: [true, 'Зал сеанса обязателен'],
    },
    startTime: {
      type: Date,
      required: [true, 'Время начала сеанса обязательно'],
      validate: {
        validator: (value) => !Number.isNaN(Date.parse(value)),
        message: 'Некорректная дата начала сеанса',
      },
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Цена билета обязательна'],
      min: [0, 'Цена билета не может быть отрицательной'],
    },
  },
  { timestamps: true }
);

showtimeSchema.index({ startTime: 1 });
showtimeSchema.index({ movie: 1, startTime: 1 });

module.exports = mongoose.model('Showtime', showtimeSchema);