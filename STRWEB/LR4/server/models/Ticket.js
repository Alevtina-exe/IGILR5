const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    showtime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Showtime',
      required: [true, 'Сеанс билета обязателен'],
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Покупатель обязателен'],
    },
    row: {
      type: Number,
      required: [true, 'Ряд обязателен'],
      min: [1, 'Номер ряда должен быть не меньше 1'],
    },
    seat: {
      type: Number,
      required: [true, 'Место обязательно'],
      min: [1, 'Номер места должен быть не меньше 1'],
    },
    // reserved — забронировано, но не оплачено; paid — оплачено
    status: {
      type: String,
      enum: ['reserved', 'paid'],
      default: 'reserved',
    },
    // Время автоматического освобождения при неоплате
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Одно и то же место на один сеанс не может быть продано/забронировано дважды
ticketSchema.index({ showtime: 1, row: 1, seat: 1 }, { unique: true });
ticketSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Ticket', ticketSchema);