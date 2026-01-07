const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authController = {
  async register(req, res) {
    try {
      const { email, password, name, phone } = req.body;
      
      console.log('Регистрация пользователя:', { email, name });
      
      // Проверка обязательных полей
      if (!email || !password || !name) {
        return res.status(400).json({ 
          message: 'Email, пароль и имя обязательны' 
        });
      }
      
      // Проверка существующего пользователя
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ message: 'Пользователь уже существует' });
      }
      
      // Хеширование пароля
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);
      
      // Создание пользователя
      const user = await User.create({
        email,
        password_hash,
        name,
        phone: phone || null,
      });
      
      // Создание JWT токена
      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET || 'secret-key',
        { expiresIn: '30d' }
      );
      
      res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          role: user.role,
          created_at: user.created_at
        },
        token,
        message: 'Регистрация успешна'
      });
    } catch (error) {
      console.error('Ошибка регистрации:', error);
      res.status(500).json({ 
        message: 'Ошибка при регистрации',
        error: error.message 
      });
    }
  },
  
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      console.log('Вход пользователя:', email);
      
      // Проверка обязательных полей
      if (!email || !password) {
        return res.status(400).json({ 
          message: 'Email и пароль обязательны' 
        });
      }
      
      // Поиск пользователя
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({ message: 'Неверный email или пароль' });
      }
      
      // Проверка пароля
      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Неверный email или пароль' });
      }
      
      // Создание JWT токена
      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET || 'secret-key',
        { expiresIn: '30d' }
      );
      
      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          role: user.role,
          created_at: user.created_at
        },
        token,
        message: 'Вход выполнен успешно'
      });
    } catch (error) {
      console.error('Ошибка входа:', error);
      res.status(500).json({ 
        message: 'Ошибка при входе',
        error: error.message 
      });
    }
  },
  
  async getProfile(req, res) {
    try {
      const user = await User.findByPk(req.user.id, {
        attributes: { exclude: ['password_hash'] }
      });
      
      if (!user) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }
      
      res.json(user);
    } catch (error) {
      console.error('Ошибка получения профиля:', error);
      res.status(500).json({ 
        message: 'Ошибка при получении профиля',
        error: error.message 
      });
    }
  },
  
  async updateProfile(req, res) {
    try {
      const { name, phone, birth_date, passport_number } = req.body;
      
      const user = await User.findByPk(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }
      
      await user.update({
        name: name || user.name,
        phone: phone || user.phone,
        birth_date: birth_date || user.birth_date,
        passport_number: passport_number || user.passport_number,
      });
      
      res.json({
        message: 'Профиль обновлен успешно',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          birth_date: user.birth_date,
          passport_number: user.passport_number,
          role: user.role,
        },
      });
    } catch (error) {
      console.error('Ошибка обновления профиля:', error);
      res.status(500).json({ 
        message: 'Ошибка при обновлении профиля',
        error: error.message 
      });
    }
  }
};

module.exports = authController;