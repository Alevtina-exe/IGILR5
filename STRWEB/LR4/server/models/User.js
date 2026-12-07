const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Имя пользователя обязательно'],
      unique: true,
      trim: true,
      minlength: [3, 'Логин должен содержать не менее 3 символов'],
      maxlength: [30, 'Логин должен содержать не более 30 символов'],
      match: [
        /^[a-zA-Z0-9_]+$/,
        'Логин может содержать только латинские буквы, цифры и символ "_"',
      ],
    },
    email: {
      type: String,
      required: [true, 'Email обязателен'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Укажите корректный email'],
    },
    password: {
      type: String,
      required: [true, 'Пароль обязателен'],
      minlength: [6, 'Пароль должен содержать не менее 6 символов'],
      select: false,
    },
    // Идентификатор аккаунта Google для входа через OAuth (может отсутствовать).
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    // Роль: обычный пользователь или администратор (для разграничения CRUD контента).
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  { timestamps: true }
);

// Хэширование пароля перед сохранением
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Проверка пароля
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);