// Оборачивает async-контроллер, чтобы любая ошибка попадала в errorHandler
export default (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
