import ApiError from '../utils/ApiError.js';

// validate(schema) проверяет req.body по схеме Zod
export default (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    return next(new ApiError(400, 'Ошибка валидации', details));
  }
  req.body = result.data; // дальше работаем только с очищенными данными
  next();
};
