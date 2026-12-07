const Genre = require('../models/Genre');
const { ApiFeatures } = require('../utils/apiFeatures');

exports.list = async (req, res, next) => {
  try {
    const features = new ApiFeatures(Genre.find(), req.query).search('name', 'description').sort({ name: 'name' }, 'name');
    const data = await features.build();
    res.json({ count: data.length, data });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Ошибка валидации', details: { name: 'Название жанра обязательно' } });
    }
    const genre = await Genre.create({ name: name.trim(), description: (description || '').trim() });
    res.status(201).json({ data: genre });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.description !== undefined) updates.description = String(req.body.description).trim();

    const genre = await Genre.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!genre) return res.status(404).json({ message: 'Жанр не найден' });
    res.json({ data: genre });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const genre = await Genre.findByIdAndDelete(req.params.id);
    if (!genre) return res.status(404).json({ message: 'Жанр не найден' });
    res.json({ message: 'Жанр удалён' });
  } catch (error) {
    next(error);
  }
};