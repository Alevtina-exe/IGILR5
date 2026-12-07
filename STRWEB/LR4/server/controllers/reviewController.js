const Review = require('../models/Review');

exports.list = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.movie) filter.movie = req.query.movie;

    const reviews = await Review.find(filter)
      .populate('user', 'username')
      .sort({ createdAt: -1 });

    res.json({ count: reviews.length, data: reviews });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { movie, rating, text } = req.body;

    const errors = {};
    if (!movie) errors.movie = 'Укажите фильм';
    const ratingNumber = Number(rating);
    if (rating === undefined || rating === '' || !Number.isFinite(ratingNumber) || ratingNumber < 1 || ratingNumber > 10) {
      errors.rating = 'Оценка должна быть числом от 1 до 10';
    }
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Ошибка валидации', details: errors });
    }

    const existing = await Review.findOne({ movie, user: req.user._id });
    if (existing) {
      return res.status(400).json({ message: 'Вы уже оставляли отзыв к этому фильму' });
    }

    const review = await Review.create({ movie, user: req.user._id, rating: ratingNumber, text: (text || '').trim() });
    const populated = await review.populate('user', 'username');
    res.status(201).json({ data: populated });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Отзыв не найден' });
    if (String(review.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Можно редактировать только свой отзыв' });
    }

    const updates = {};
    if (req.body.rating !== undefined) updates.rating = Number(req.body.rating);
    if (req.body.text !== undefined) updates.text = String(req.body.text).trim();

    const updated = await Review.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate('user', 'username');
    res.json({ data: updated });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Отзыв не найден' });
    if (String(review.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Можно удалять только свой отзыв' });
    }
    await review.deleteOne();
    res.json({ message: 'Отзыв удалён' });
  } catch (error) {
    next(error);
  }
};