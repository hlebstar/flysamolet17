const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000; // Фиксированный порт для простоты

// Данные в памяти
const users = [];
const bookings = [];
let userId = 1;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Тестовый эндпоинт
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Сервер работает!' });
});

// Регистрация
app.post('/api/auth/register', async (req, res) => {
  try {
    console.log('Регистрация:', req.body);
    
    const { email, password, name } = req.body;
    
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Заполните все поля' });
    }
    
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ message: 'Email уже используется' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = {
      id: userId++,
      email,
      password_hash: hashedPassword,
      name,
      created_at: new Date().toISOString()
    };
    
    users.push(user);
    
    const token = jwt.sign({ id: user.id }, 'secret-key', { expiresIn: '30d' });
    
    res.json({
      user: { id: user.id, email: user.email, name: user.name },
      token
    });
    
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Вход
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('Вход:', req.body);
    
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Заполните все поля' });
    }
    
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Неверные данные' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: 'Неверные данные' });
    }
    
    const token = jwt.sign({ id: user.id }, 'secret-key', { expiresIn: '30d' });
    
    res.json({
      user: { id: user.id, email: user.email, name: user.name },
      token
    });
    
  } catch (error) {
    console.error('Ошибка входа:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Запуск сервера - ТОЛЬКО ОДИН РАЗ В КОНЦЕ ФАЙЛА
app.listen(PORT, () => {
  console.log(` Сервер запущен на http://localhost:${PORT}`);
  console.log(` Проверьте: http://localhost:${PORT}/api/health`);
  
  // Добавляем тестового пользователя
  users.push({
    id: 1,
    email: 'test@example.com',
    password_hash: '$2a$10$N9qo8uLOickgx2ZMRZoMye.crK8pGjO9Cq2lBQ3zFJQ4dX4vX7Q9C', // password123
    name: 'Тест',
    created_at: new Date().toISOString()
  });
  
  console.log(` Тестовый пользователь: test@example.com / password123`);
});