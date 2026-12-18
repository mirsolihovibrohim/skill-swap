# Skill Swap (backend)

Платформа обмена навыками. Backend: Node.js, Express, MongoDB (Mongoose).

## Запуск

1. `npm install`
2. Скопируй `.env.example` в `.env` и заполни значения
3. `npm run dev`

Коллекции в MongoDB создаются автоматически при первом обращении.
Проверка: http://localhost:3000/api/health и /api/health/db

## API

| Метод | Путь | Описание |
|---|---|---|
| POST | /api/auth/register | Регистрация |
| POST | /api/auth/login | Вход |
| POST | /api/auth/refresh | Обновить access-токен (по cookie) |
| POST | /api/auth/logout | Выход |
| GET | /api/users/me | Мой профиль (нужен Bearer-токен) |
| PATCH | /api/users/me | Изменить профиль |

## Структура

routes → controllers → services → models. Middleware: auth, validate, rateLimiter, errorHandler.
