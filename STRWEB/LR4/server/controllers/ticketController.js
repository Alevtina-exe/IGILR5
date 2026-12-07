const Ticket = require('../models/Ticket');
const Showtime = require('../models/Showtime');
const CinemaHall = require('../models/CinemaHall');

// Время, на которое место остаётся забронированным без оплаты (минут)
const RESERVATION_TTL_MINUTES = 15;

exports.reserve = async (req, res, next) => {
  try {
    const { showtime: showtimeId, seats } = req.body;

    if (!showtimeId) {
      return res.status(400).json({ message: 'Укажите сеанс' });
    }
    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'Выберите хотя бы одно место' });
    }

    const showtime = await Showtime.findById(showtimeId).populate('hall');
    if (!showtime) return res.status(404).json({ message: 'Сеанс не найден' });

    const hall = showtime.hall;
    const normalized = [];
    const seen = new Set();

    // Валидация координат мест
    for (const seat of seats) {
      const row = Number(seat && seat.row);
      const num = Number(seat && seat.seat);
      if (!Number.isInteger(row) || !Number.isInteger(num)) {
        return res.status(400).json({ message: 'Некорректный формат места' });
      }
      if (row < 1 || row > hall.rowsCount || num < 1 || num > hall.seatsPerRow) {
        return res.status(400).json({ message: `Место (ряд ${row}, место ${num}) не существует в зале` });
      }
      const key = `${row}-${num}`;
      if (seen.has(key)) {
        return res.status(400).json({ message: 'Одно и то же место выбрано несколько раз' });
      }
      seen.add(key);
      normalized.push({ row, seat: num });
    }

    // Освобождаем просроченные брони на этот сеанс
    await Ticket.deleteMany({ showtime: showtimeId, status: 'reserved', expiresAt: { $lt: new Date() } });

    // Проверка занятости
    const occupied = await Ticket.find({ showtime: showtimeId, status: { $in: ['reserved', 'paid'] } });
    const occupiedKeys = new Set(occupied.map((t) => `${t.row}-${t.seat}`));
    const conflict = normalized.find((s) => occupiedKeys.has(`${s.row}-${s.seat}`));
    if (conflict) {
      return res.status(409).json({ message: `Место (ряд ${conflict.row}, место ${conflict.seat}) уже занято` });
    }

    const expiresAt = new Date(Date.now() + RESERVATION_TTL_MINUTES * 60 * 1000);
    const created = await Ticket.insertMany(
      normalized.map((s) => ({
        showtime: showtimeId,
        customer: req.user._id,
        row: s.row,
        seat: s.seat,
        status: 'reserved',
        expiresAt,
      }))
    );

    const tickets = await Ticket.find({ _id: { $in: created.map((t) => t._id) } })
      .populate('showtime', 'startTime ticketPrice')
      .populate('customer', 'username email');

    res.status(201).json({
      data: tickets,
      expiresAt,
      ttlMinutes: RESERVATION_TTL_MINUTES,
      message: 'Места забронированы. Оплатите заказ до истечения таймера.',
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyTickets = async (req, res, next) => {
  try {
    const tickets = await Ticket.find({ customer: req.user._id })
      .populate({ path: 'showtime', populate: { path: 'movie', select: 'titleRu titleEn posterUrl' } })
      .populate('showtime.hall', 'name')
      .sort({ createdAt: -1 });
    res.json({ count: tickets.length, data: tickets });
  } catch (error) {
    next(error);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate({ path: 'showtime', populate: { path: 'movie', select: 'titleRu titleEn posterUrl' } })
      .populate('showtime.hall', 'name')
      .populate('customer', 'username email');

    if (!ticket) return res.status(404).json({ message: 'Билет не найден' });
    if (String(ticket.customer._id) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Доступ к чужому билету запрещён' });
    }
    res.json({ data: ticket });
  } catch (error) {
    next(error);
  }
};

// Оплата (перевод брони в статус paid)
exports.pay = async (req, res, next) => {
  try {
    const { ticketIds } = req.body;
    if (!Array.isArray(ticketIds) || ticketIds.length === 0) {
      return res.status(400).json({ message: 'Укажите билеты для оплаты' });
    }

    const tickets = await Ticket.find({ _id: { $in: ticketIds }, customer: req.user._id });
    if (tickets.length !== ticketIds.length) {
      return res.status(404).json({ message: 'Один или несколько билетов не найдены' });
    }

    const now = new Date();
    const expired = tickets.filter((t) => t.status === 'reserved' && t.expiresAt && t.expiresAt < now);
    if (expired.length) {
      return res.status(409).json({ message: 'Срок бронирования истёк, оплата невозможна' });
    }

    await Ticket.updateMany({ _id: { $in: ticketIds }, customer: req.user._id }, { $set: { status: 'paid', expiresAt: null } });

    const paid = await Ticket.find({ _id: { $in: ticketIds } })
      .populate({ path: 'showtime', populate: { path: 'movie', select: 'titleRu titleEn posterUrl' } })
      .populate('showtime.hall', 'name')
      .populate('customer', 'username email');

    res.json({ data: paid, message: 'Оплата прошла успешно' });
  } catch (error) {
    next(error);
  }
};

// Возврат / освобождение собственных билетов
exports.release = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Билет не найден' });
    if (String(ticket.customer) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Нельзя освободить чужой билет' });
    }
    await ticket.deleteOne();
    res.json({ message: 'Билет освобождён' });
  } catch (error) {
    next(error);
  }
};