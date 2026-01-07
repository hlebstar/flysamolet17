const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

// Создание бронирования
router.post('/create-booking', requireAuth, async (req, res) => {
  try {
    const { flight_id, passengers, contact, payment_method, total_price } = req.body;
    const user_id = req.user.id;
    
    // Транзакция для создания бронирования
    const booking = await Booking.create({
      user_id,
      flight_id,
      total_price,
      status: 'confirmed',
      booking_number: generateBookingNumber(),
      payment_method,
      contact_email: contact.email,
      contact_phone: contact.phone
    });
    
    // Создание билетов для каждого пассажира
    const tickets = await Promise.all(
      passengers.map(passenger =>
        Ticket.create({
          booking_id: booking.id,
          passenger_name: `${passenger.firstName} ${passenger.lastName}`,
          passenger_birth_date: passenger.birthDate,
          passenger_passport: passenger.passportNumber,
          seat_number: generateSeatNumber(),
          ticket_number: generateTicketNumber()
        })
      )
    );
    
    // Обновление доступных мест
    await Flight.decrement('available_seats', {
      by: passengers.length,
      where: { id: flight_id }
    });
    
    res.status(201).json({
      success: true,
      booking_number: booking.booking_number,
      booking_id: booking.id,
      tickets: tickets.map(t => ({
        ticket_number: t.ticket_number,
        passenger_name: t.passenger_name,
        seat_number: t.seat_number
      }))
    });
    
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Ошибка при создании бронирования' 
    });
  }
});

// Генерация номера бронирования
function generateBookingNumber() {
  return 'BK' + Date.now().toString().slice(-8) + Math.random().toString(36).slice(2, 6).toUpperCase();
}

function generateTicketNumber() {
  return 'TK' + Date.now().toString().slice(-10);
}

function generateSeatNumber() {
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  const row = Math.floor(Math.random() * 30) + 1;
  const seat = rows[Math.floor(Math.random() * rows.length)];
  return `${row}${seat}`;
}

module.exports = router;