const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    // Получаем токен из заголовка Authorization
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Токен отсутствует' });
    }
    
    const token = authHeader.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Токен отсутствует' });
    }
    
    // Проверяем токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret-key');
    req.user = decoded; // Добавляем данные пользователя в запрос
    
    console.log('Пользователь авторизован:', decoded.email);
    next();
  } catch (error) {
    console.error('Ошибка аутентификации:', error.message);
    res.status(401).json({ message: 'Токен недействителен' });
  }
};

module.exports = authMiddleware;