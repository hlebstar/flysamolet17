const express = require('express');
const router = express.Router();
const { Flight, Airline, Airport } = require('../models');

// Получить все рейсы
router.get('/', async (req, res) => {
  try {
    const { date, from, to, airline } = req.query;
    
    const where = {};
    
    if (date) {
      where.departure_time = {
        [Op.gte]: new Date(date)
      };
    }
    
    const flights = await Flight.findAll({
      where,
      include: [
        { model: Airline },
        { model: Airport, as: 'DepartureAirport' },
        { model: Airport, as: 'ArrivalAirport' }
      ],
      order: [['departure_time', 'ASC']]
    });
    
    res.json(flights);
  } catch (error) {
    console.error('Ошибка получения рейсов:', error);
    res.status(500).json({ message: 'Ошибка при получении рейсов' });
  }
});

// Получить рейс по ID
router.get('/:id', async (req, res) => {
  try {
    const flight = await Flight.findByPk(req.params.id, {
      include: [
        { model: Airline },
        { model: Airport, as: 'DepartureAirport' },
        { model: Airport, as: 'ArrivalAirport' }
      ]
    });
    
    if (!flight) {
      return res.status(404).json({ message: 'Рейс не найден' });
    }
    
    res.json(flight);
  } catch (error) {
    console.error('Ошибка получения рейса:', error);
    res.status(500).json({ message: 'Ошибка при получении рейса' });
  }
});

router.post('/', async (req, res) => {
  try {
    const flight = await Flight.create(req.body);
    res.status(201).json(flight);
  } catch (error) {
    console.error('Ошибка создания рейса:', error);
    res.status(500).json({ message: 'Ошибка при создании рейса' });
  }
});

module.exports = router;