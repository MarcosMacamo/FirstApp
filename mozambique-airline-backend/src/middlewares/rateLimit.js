const rateLimit = require('express-rate-limit');
const config = require('../config');

// Rate limiter geral para todas as rotas
const generalLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  message: {
    success: false,
    message: 'Muitas tentativas. Tente novamente mais tarde.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Muitas tentativas. Tente novamente mais tarde.'
    });
  }
});

// Rate limiter mais restritivo para autenticação
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 tentativas por janela
  message: {
    success: false,
    message: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true
});

// Rate limiter para criação de reservas (mais restritivo)
const bookingLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 3, // 3 reservas por minuto
  message: {
    success: false,
    message: 'Muitas reservas. Aguarde um minuto antes de tentar novamente.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiter para busca de voos
const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 20, // 20 buscas por minuto
  message: {
    success: false,
    message: 'Muitas buscas. Aguarde um minuto antes de tentar novamente.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  generalLimiter,
  authLimiter,
  bookingLimiter,
  searchLimiter
};