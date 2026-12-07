const Showtime = require('../models/Showtime');
const Ticket = require('../models/Ticket');
const Movie = require('../models/Movie');
const CinemaHall = require('../models/CinemaHall');

exports.list = async (req, res, next) => {
  try {
    const { movie, from } = req.query;

    const filter = {};
    if (movie) filter.movie = movie;
    if (from) filter.startTime = { $gte: new Date(from) };

    const data = await Showtime.find(filter)
      .populate('movie', 'titleRu titleEn duration rating posterUrl')
      .populate('hall', 'name rowsCount seatsPerRow capacity')
      .sort({ startTime: 1 });

    res.json({ count: data.length, data });
  } catch (error) {
    next(error);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const showtime = await Showtime.findById(req.params.id)
      .populate('movie', 'titleRu titleEn duration rating posterUrl')
      .populate('hall', 'name rowsCount seatsPerRow capacity');
    if (!showtime) return res.status(404).json({ message: 'Сеанс не найден' });
    res.json({ data: showtime });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { movie, hall, startTime, ticketPrice } = req.body;

    const errors = {};
    if (!movie) errors.movie = 'Выберите фильм';
    if (!hall) errors.hall = 'Выберите зал';
    if (!startTime || Number.isNaN(Date.parse(startTime))) errors.startTime = 'Укажите корректную дату и время';
    const price = Number(ticketPrice);
    if (ticketPrice === undefined || ticketPrice === '' || !Number.isFinite(price) || price < 0) {
      errors.ticketPrice = 'Цена билета должна быть неотрицательным числом';
    }
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Ошибка валидации', details: errors });
    }

    const [movieDoc, hallDoc] = await Promise.all([Movie.findById(movie), CinemaHall.findById(hall)]);
    if (!movieDoc) errors.movie = 'Фильм не найден';
    if (!hallDoc) errors.hall = 'Зал не найден';
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Ошибка валидации', details: errors });
    }

    const showtime = await Showtime.create({ movie, hall, startTime: new Date(startTime), ticketPrice: price });
    const populated = await showtime.populate('movie', 'titleRu titleEn').populate('hall', 'name');
    res.status(201).json({ data: populated });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.movie !== undefined) updates.movie = req.body.movie;
    if (req.body.hall !== undefined) updates.hall = req.body.hall;
    if (req.body.startTime !== undefined) updates.startTime = new Date(req.body.startTime);
    if (req.body.ticketPrice !== undefined) updates.ticketPrice = Number(req.body.ticketPrice);

    const showtime = await Showtime.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('movie', 'titleRu titleEn')
      .populate('hall', 'name');
    if (!showtime) return res.status(404).json({ message: 'Сеанс не найден' });
    res.json({ data: showtime });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const showtime = await Showtime.findByIdAndDelete(req.params.id);
    if (!showtime) return res.status(404).json({ message: 'Сеанс не найден' });
    // Удаляем связанные билеты
    await Ticket.deleteMany({ showtime: showtime._id });
    res.json({ message: 'Сеанс удалён' });
  } catch (error) {
    next(error);
  }
};

/**
 * Карта занятости зала на сеанс.
 * Попутно освобождает просроченные брони (не оплаченные вовремя).
 */
exports.getSeats = async (req, res, next) => {
  try {
    const showtime = await Showtime.findById(req.params.id).populate('hall', 'name rowsCount seatsPerRow capacity');
    if (!showtime) return res.status(404).json({ message: 'Сеанс не найден' });

    const now = new Date();

    // Освобождаем просроченные неоплаченные брони
    const released = await Ticket.deleteMany({ showtime: showtime._id, status: 'reserved', expiresAt: { $lt: now } });

    const occupied = await Ticket.find({ showtime: showtime._id, status: { $in: ['reserved', 'paid'] } }).select('row seat status');

    res.json({
      data: {
        showtimeId: showtime._id,
        hall: showtime.hall,
        occupied: occupied.map((t) => ({ row: t.row, seat: t.seat, status: t.status })),
        releasedCount: released.deletedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};