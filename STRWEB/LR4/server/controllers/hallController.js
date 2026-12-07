const CinemaHall = require('../models/CinemaHall');
const { ApiFeatures } = require('../utils/apiFeatures');

exports.list = async (req, res, next) => {
  try {
    const features = new ApiFeatures(CinemaHall.find(), req.query).search('name').sort({ name: 'name' }, 'name');
    const data = await features.build();
    res.json({ count: data.length, data });
  } catch (error) {
    next(error);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const hall = await CinemaHall.findById(req.params.id);
    if (!hall) return res.status(404).json({ message: 'Зал не найден' });
    res.json({ data: hall });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, rowsCount, seatsPerRow } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Ошибка валидации', details: { name: 'Название зала обязательно' } });
    }
    const hall = await CinemaHall.create({
      name: name.trim(),
      rowsCount: Number(rowsCount),
      seatsPerRow: Number(seatsPerRow),
    });
    res.status(201).json({ data: hall });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.rowsCount !== undefined) updates.rowsCount = Number(req.body.rowsCount);
    if (req.body.seatsPerRow !== undefined) updates.seatsPerRow = Number(req.body.seatsPerRow);

    const hall = await CinemaHall.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!hall) return res.status(404).json({ message: 'Зал не найден' });
    res.json({ data: hall });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const hall = await CinemaHall.findByIdAndDelete(req.params.id);
    if (!hall) return res.status(404).json({ message: 'Зал не найден' });
    res.json({ message: 'Зал удалён' });
  } catch (error) {
    next(error);
  }
};