const Movie = require('../models/Movie');
const Genre = require('../models/Genre');
const { ApiFeatures } = require('../utils/apiFeatures');

exports.list = async (req, res, next) => {
  try {
    // Поиск по названиям/описанию, фильтр по жанру/стране, сортировка, пагинация
    const features = new ApiFeatures(Movie.find(), req.query)
      .search('titleRu', 'titleEn', 'description')
      .where('genres', 'genre')
      .where('countries', 'country')
      .sort(
        { titleRu: 'titleRu', titleEn: 'titleEn', rating: 'rating', duration: 'duration', createdAt: 'createdAt' },
        'createdAt'
      )
      .paginate(12);

    const movies = await features.build().populate('genres', 'name');
    const total = await Movie.countDocuments(features.query.getFilter());

    res.json({
      total,
      count: movies.length,
      page: parseInt(req.query.page, 10) || 1,
      data: movies,
    });
  } catch (error) {
    next(error);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id).populate('genres', 'name');
    if (!movie) {
      return res.status(404).json({ message: 'Фильм не найден' });
    }
    res.json({ data: movie });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const {
      titleRu,
      titleEn,
      description,
      duration,
      budget,
      rating,
      posterUrl,
      trailerUrl,
      countries,
      genres,
    } = req.body;

    // Серверная валидация обязательных полей
    const errors = {};
    if (!titleRu || !String(titleRu).trim()) errors.titleRu = 'Русское название обязательно';
    if (!titleEn || !String(titleEn).trim()) errors.titleEn = 'Английское название обязательно';
    if (!description || String(description).trim().length < 20) {
      errors.description = 'Описание должно содержать не менее 20 символов';
    }
    const durationNumber = Number(duration);
    if (!duration || !Number.isFinite(durationNumber) || durationNumber < 1) {
      errors.duration = 'Длительность должна быть положительным числом';
    }
    const ratingNumber = Number(rating);
    if (rating !== undefined && rating !== '' && (!Number.isFinite(ratingNumber) || ratingNumber < 0 || ratingNumber > 10)) {
      errors.rating = 'Рейтинг должен быть числом от 0 до 10';
    }
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Ошибка валидации', details: errors });
    }

    // Нормализация жанров (принимаем массив ID)
    const genreIds = Array.isArray(genres) ? genres : [];
    const validGenres = await Genre.find({ _id: { $in: genreIds } }).select('_id');
    if (genreIds.length !== validGenres.length) {
      return res.status(400).json({ message: 'Один или несколько жанров не найдены' });
    }

    const movie = await Movie.create({
      titleRu: titleRu.trim(),
      titleEn: titleEn.trim(),
      description: description.trim(),
      duration: durationNumber,
      budget: Number(budget) || 0,
      rating: rating === '' || rating === undefined ? 0 : ratingNumber,
      posterUrl: (posterUrl || '').trim(),
      trailerUrl: (trailerUrl || '').trim(),
      countries: Array.isArray(countries) ? countries.map((c) => String(c).trim()).filter(Boolean) : [],
      genres: genreIds,
    });

    const populated = await movie.populate('genres', 'name');
    res.status(201).json({ data: populated });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Фильм не найден' });
    }

    const updates = {};
    const { titleRu, titleEn, description, duration, budget, rating, posterUrl, trailerUrl, countries, genres } = req.body;

    if (titleRu !== undefined) updates.titleRu = String(titleRu).trim();
    if (titleEn !== undefined) updates.titleEn = String(titleEn).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (duration !== undefined) updates.duration = Number(duration);
    if (budget !== undefined) updates.budget = Number(budget);
    if (rating !== undefined) updates.rating = rating === '' ? 0 : Number(rating);
    if (posterUrl !== undefined) updates.posterUrl = String(posterUrl).trim();
    if (trailerUrl !== undefined) updates.trailerUrl = String(trailerUrl).trim();
    if (countries !== undefined) {
      updates.countries = Array.isArray(countries) ? countries.map((c) => String(c).trim()).filter(Boolean) : [];
    }
    if (genres !== undefined) {
      const genreIds = Array.isArray(genres) ? genres : [];
      const validGenres = await Genre.find({ _id: { $in: genreIds } }).select('_id');
      if (genreIds.length !== validGenres.length) {
        return res.status(400).json({ message: 'Один или несколько жанров не найдены' });
      }
      updates.genres = genreIds;
    }

    const updated = await Movie.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate('genres', 'name');
    res.json({ data: updated });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Фильм не найден' });
    }
    res.json({ message: 'Фильм удалён', data: { _id: movie._id } });
  } catch (error) {
    next(error);
  }
};