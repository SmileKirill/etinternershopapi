const { AppError } = require('../utils/errors');

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Внутренняя ошибка сервера';

  // Prisma errors
  if (err.code === 'P2002') {
    statusCode = 400;
    message = 'Запись с такими данными уже существует';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Запись не найдена';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Недействительный токен';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Срок действия токена истёк';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Файл слишком большой';
    } else {
      message = err.message;
    }
  }

  if (process.env.NODE_ENV !== 'production' && !(err instanceof AppError)) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Маршрут ${req.method} ${req.originalUrl} не найден`,
  });
}

module.exports = { errorHandler, notFoundHandler };
