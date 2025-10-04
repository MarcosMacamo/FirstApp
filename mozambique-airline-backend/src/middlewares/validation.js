const Joi = require('joi');

// Schema de validação para registro de usuário
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    'string.empty': 'Nome é obrigatório',
    'string.min': 'Nome deve ter pelo menos 2 caracteres',
    'string.max': 'Nome deve ter no máximo 100 caracteres'
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Email deve ser válido',
    'string.empty': 'Email é obrigatório'
  }),
  phone: Joi.string().pattern(/^\+258\d{9}$/).required().messages({
    'string.pattern.base': 'Telefone deve estar no formato +258XXXXXXXXX',
    'string.empty': 'Telefone é obrigatório'
  }),
  password: Joi.string().min(6).max(255).required().messages({
    'string.min': 'Senha deve ter pelo menos 6 caracteres',
    'string.max': 'Senha deve ter no máximo 255 caracteres',
    'string.empty': 'Senha é obrigatória'
  })
});

// Schema de validação para login
const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email deve ser válido',
    'string.empty': 'Email é obrigatório'
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Senha é obrigatória'
  })
});

// Schema de validação para OTP
const otpSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).pattern(/^\d{6}$/).required().messages({
    'string.length': 'OTP deve ter 6 dígitos',
    'string.pattern.base': 'OTP deve conter apenas números'
  })
});

// Schema de validação para criação de aeroporto
const airportSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  code: Joi.string().length(3).uppercase().pattern(/^[A-Z]{3}$/).required().messages({
    'string.length': 'Código deve ter 3 caracteres',
    'string.uppercase': 'Código deve estar em maiúsculas',
    'string.pattern.base': 'Código deve conter apenas letras'
  }),
  city: Joi.string().min(2).max(100).required(),
  country: Joi.string().min(2).max(100).default('Moçambique'),
  timezone: Joi.string().default('Africa/Maputo')
});

// Schema de validação para criação de companhia aérea
const airlineSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  code: Joi.string().length(2).uppercase().pattern(/^[A-Z]{2}$/).required().messages({
    'string.length': 'Código deve ter 2 caracteres',
    'string.uppercase': 'Código deve estar em maiúsculas',
    'string.pattern.base': 'Código deve conter apenas letras'
  }),
  country: Joi.string().min(2).max(100).default('Moçambique'),
  logo: Joi.string().uri(),
  website: Joi.string().uri()
});

// Schema de validação para criação de voo
const flightSchema = Joi.object({
  flightNumber: Joi.string().required(),
  originId: Joi.string().uuid().required(),
  destinationId: Joi.string().uuid().required(),
  airlineId: Joi.string().uuid().required(),
  departureDate: Joi.date().greater('now').required(),
  arrivalDate: Joi.date().greater(Joi.ref('departureDate')).required(),
  departureTime: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  arrivalTime: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  totalSeats: Joi.number().integer().min(1).max(1000).required(),
  price: Joi.number().positive().precision(2).required(),
  currency: Joi.string().valid('MZN', 'USD', 'EUR').default('MZN'),
  aircraft: Joi.string()
});

// Schema de validação para busca de voos
const flightSearchSchema = Joi.object({
  origin: Joi.string().min(3).max(3).uppercase().required(),
  destination: Joi.string().min(3).max(3).uppercase().required(),
  date: Joi.date().format('YYYY-MM-DD').required(),
  passengers: Joi.number().integer().min(1).max(9).default(1)
});

// Schema de validação para criação de reserva
const bookingSchema = Joi.object({
  flightId: Joi.string().uuid().required(),
  passengerName: Joi.string().min(2).max(100).required(),
  passengerEmail: Joi.string().email().required(),
  passengerPhone: Joi.string().pattern(/^\+258\d{9}$/).required(),
  specialRequests: Joi.string().max(500).allow('')
});

// Middleware de validação genérico
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Dados de entrada inválidos',
        errors
      });
    }

    // Substituir req.body pelos dados validados
    req.body = value;
    next();
  };
};

// Middleware para validar parâmetros de query
const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, { abortEarly: false });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Parâmetros de consulta inválidos',
        errors
      });
    }

    // Substituir req.query pelos dados validados
    req.query = value;
    next();
  };
};

module.exports = {
  validate,
  validateQuery,
  registerSchema,
  loginSchema,
  otpSchema,
  airportSchema,
  airlineSchema,
  flightSchema,
  flightSearchSchema,
  bookingSchema
};