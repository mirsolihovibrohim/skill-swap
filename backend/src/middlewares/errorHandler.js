import ApiError from '../utils/ApiError.js';

export function notFound(req, res, next) {
  next(new ApiError(404, 'Маршрут не найден'));
}

// Единое место обработки всех ошибок
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ message: err.message, details: err.details });
  }
  // Нарушение unique-индекса в MongoDB
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Такая запись уже существует' });
  }
  // Ошибка валидации схемы Mongoose
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: 'Ошибка валидации' });
  }
  // Неправильный формат id
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Некорректный идентификатор' });
  }
  // Невалидный JSON в теле запроса
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Некорректный JSON' });
  }
  console.error(err);
  res.status(500).json({ message: 'Внутренняя ошибка сервера' });
}
