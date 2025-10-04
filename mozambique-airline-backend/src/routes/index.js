const express = require('express');
const router = express.Router();

// Importar controllers
const authController = require('../controllers/authController');
const flightController = require('../controllers/flightController');
const bookingController = require('../controllers/bookingController');
const adminController = require('../controllers/adminController');

// Importar middlewares
const { authenticateToken, requireAdmin, optionalAuth } = require('../middlewares/auth');
const { validate, validateQuery } = require('../middlewares/validation');
const { authLimiter, bookingLimiter, searchLimiter } = require('../middlewares/rateLimit');

// Rotas públicas

// Rotas de autenticação
router.post('/auth/register', authLimiter, validate('registerSchema'), authController.register);
router.post('/auth/login', authLimiter, validate('loginSchema'), authController.login);
router.post('/auth/verify-otp', authLimiter, validate('otpSchema'), authController.verifyOTP);
router.post('/auth/resend-otp', authLimiter, authController.resendOTP);

// Busca de voos (pública)
router.get('/flights/search',
  searchLimiter,
  validateQuery('flightSearchSchema'),
  flightController.searchFlights
);

// Detalhes de voo (público)
router.get('/flights/:id', flightController.getFlight);

// Rotas autenticadas

// Perfil do usuário
router.get('/profile', authenticateToken, authController.getProfile);
router.put('/profile', authenticateToken, authController.updateProfile);

// Reservas do usuário
router.get('/bookings', authenticateToken, bookingController.getUserBookings);
router.post('/bookings', authenticateToken, bookingLimiter, validate('bookingSchema'), bookingController.createBooking);
router.get('/bookings/:id', authenticateToken, bookingController.getBooking);
router.post('/bookings/:id/cancel', authenticateToken, bookingController.cancelBooking);
router.post('/bookings/:id/checkin', authenticateToken, bookingController.checkIn);

// Rotas administrativas

// Aeroportos (CRUD)
router.get('/admin/airports', authenticateToken, requireAdmin, adminController.getAirports);
router.post('/admin/airports', authenticateToken, requireAdmin, validate('airportSchema'), adminController.createAirport);
router.put('/admin/airports/:id', authenticateToken, requireAdmin, validate('airportSchema'), adminController.updateAirport);
router.delete('/admin/airports/:id', authenticateToken, requireAdmin, adminController.deleteAirport);

// Companhias aéreas (CRUD)
router.get('/admin/airlines', authenticateToken, requireAdmin, adminController.getAirlines);
router.post('/admin/airlines', authenticateToken, requireAdmin, validate('airlineSchema'), adminController.createAirline);
router.put('/admin/airlines/:id', authenticateToken, requireAdmin, validate('airlineSchema'), adminController.updateAirline);
router.delete('/admin/airlines/:id', authenticateToken, requireAdmin, adminController.deleteAirline);

// Voos (CRUD)
router.get('/admin/flights', authenticateToken, requireAdmin, flightController.getAllFlights);
router.post('/admin/flights', authenticateToken, requireAdmin, validate('flightSchema'), flightController.createFlight);
router.put('/admin/flights/:id', authenticateToken, requireAdmin, validate('flightSchema'), flightController.updateFlight);
router.delete('/admin/flights/:id', authenticateToken, requireAdmin, flightController.deleteFlight);

// Reservas (admin)
router.get('/admin/bookings/:id', authenticateToken, requireAdmin, bookingController.getBooking);
router.post('/admin/bookings/:id/confirm', authenticateToken, requireAdmin, bookingController.confirmBooking);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando corretamente',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

module.exports = router;