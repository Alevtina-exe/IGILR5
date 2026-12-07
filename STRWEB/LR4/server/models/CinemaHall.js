const mongoose = require('mongoose');

const cinemaHallSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Название зала обязательно'],
      trim: true,
      maxlength: [100, 'Название зала не должно превышать 100 символов'],
    },
    rowsCount: {
      type: Number,
      required: [true, 'Количество рядов обязательно'],
      min: [1, 'Минимальное количество рядов — 1'],
      max: [20, 'Максимальное количество рядов — 20'],
    },
    seatsPerRow: {
      type: Number,
      required: [true, 'Количество мест в ряду обязательно'],
      min: [1, 'Минимальное количество мест в ряду — 1'],
      max: [30, 'Максимальное количество мест в ряду — 30'],
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Виртуальное поле: вместимость зала
cinemaHallSchema.virtual('capacity').get(function () {
  return this.rowsCount * this.seatsPerRow;
});

module.exports = mongoose.model('CinemaHall', cinemaHallSchema);