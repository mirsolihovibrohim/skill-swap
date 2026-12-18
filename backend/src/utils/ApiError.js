// Своя ошибка с HTTP-статусом: бросаем её в сервисах, ловит errorHandler
export default class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
