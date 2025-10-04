const { v4: uuidv4 } = require('uuid');
const { Booking, Flight, User } = require('../config/database-connection');

// Criar reserva
const createBooking = async (req, res) => {
  try {
    const { flightId, passengerName, passengerEmail, passengerPhone, specialRequests } = req.body;
    const userId = req.user.id;

    // Verificar se voo existe e está disponível
    const flight = await Flight.findByPk(flightId);

    if (!flight) {
      return res.status(404).json({
        success: false,
        message: 'Voo não encontrado'
      });
    }

    if (!flight.isActive || flight.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Voo não disponível para reserva'
      });
    }

    if (flight.availableSeats <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Voo lotado'
      });
    }

    // Verificar se usuário já tem reserva para este voo
    const existingBooking = await Booking.findOne({
      where: {
        userId,
        flightId,
        status: {
          [Op.in]: ['pending', 'confirmed']
        }
      }
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'Você já possui uma reserva para este voo'
      });
    }

    // Gerar referência única da reserva
    let bookingReference;
    let referenceExists = true;

    do {
      bookingReference = `BK${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      const existingReference = await Booking.findOne({
        where: { bookingReference }
      });
      referenceExists = !!existingReference;
    } while (referenceExists);

    // Criar reserva
    const booking = await Booking.create({
      userId,
      flightId,
      bookingReference,
      passengerName,
      passengerEmail,
      passengerPhone,
      totalPrice: flight.price,
      currency: flight.currency,
      specialRequests,
      status: 'pending'
    });

    // Atualizar assentos disponíveis
    await flight.update({
      availableSeats: flight.availableSeats - 1
    });

    // Buscar dados completos para resposta
    const fullBooking = await Booking.findByPk(booking.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Flight,
          as: 'flight',
          include: [
            {
              model: require('../models/Airport'),
              as: 'origin',
              attributes: ['code', 'name', 'city']
            },
            {
              model: require('../models/Airport'),
              as: 'destination',
              attributes: ['code', 'name', 'city']
            },
            {
              model: require('../models/Airline'),
              as: 'airline',
              attributes: ['code', 'name']
            }
          ]
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Reserva criada com sucesso',
      data: { booking: fullBooking }
    });

  } catch (error) {
    console.error('Erro ao criar reserva:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: error.errors.map(e => e.message)
      });
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Dados de relacionamento inválidos'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Obter detalhes de reserva
const getBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : null;

    // Buscar reserva
    const whereClause = { id };
    if (userId) {
      whereClause.userId = userId;
    }

    const booking = await Booking.findOne({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Flight,
          as: 'flight',
          include: [
            {
              model: require('../models/Airport'),
              as: 'origin',
              attributes: ['code', 'name', 'city', 'country']
            },
            {
              model: require('../models/Airport'),
              as: 'destination',
              attributes: ['code', 'name', 'city', 'country']
            },
            {
              model: require('../models/Airline'),
              as: 'airline',
              attributes: ['code', 'name', 'logo']
            }
          ]
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Reserva não encontrada'
      });
    }

    res.json({
      success: true,
      data: { booking }
    });

  } catch (error) {
    console.error('Erro ao obter reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Obter reservas do usuário
const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, status } = req.query;

    const offset = (page - 1) * limit;

    const whereClause = { userId };
    if (status) whereClause.status = status;

    const bookings = await Booking.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Flight,
          as: 'flight',
          include: [
            {
              model: require('../models/Airport'),
              as: 'origin',
              attributes: ['code', 'name', 'city']
            },
            {
              model: require('../models/Airport'),
              as: 'destination',
              attributes: ['code', 'name', 'city']
            },
            {
              model: require('../models/Airline'),
              as: 'airline',
              attributes: ['code', 'name']
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        bookings: bookings.rows,
        pagination: {
          total: bookings.count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(bookings.count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Erro ao obter reservas do usuário:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Cancelar reserva
const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findOne({
      where: {
        id,
        userId,
        status: {
          [Op.in]: ['pending', 'confirmed']
        }
      },
      include: [
        {
          model: Flight,
          as: 'flight'
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Reserva não encontrada ou não pode ser cancelada'
      });
    }

    // Verificar se voo já partiu
    if (new Date() > booking.flight.departureDate) {
      return res.status(400).json({
        success: false,
        message: 'Não é possível cancelar reserva de voo já realizado'
      });
    }

    // Atualizar reserva
    await booking.update({
      status: 'cancelled'
    });

    // Devolver assento
    await booking.flight.update({
      availableSeats: booking.flight.availableSeats + 1
    });

    res.json({
      success: true,
      message: 'Reserva cancelada com sucesso'
    });

  } catch (error) {
    console.error('Erro ao cancelar reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Confirmar reserva (admin)
const confirmBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findByPk(id, {
      include: [
        {
          model: Flight,
          as: 'flight'
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Reserva não encontrada'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Reserva já foi processada'
      });
    }

    await booking.update({
      status: 'confirmed',
      paymentStatus: 'paid'
    });

    res.json({
      success: true,
      message: 'Reserva confirmada com sucesso'
    });

  } catch (error) {
    console.error('Erro ao confirmar reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Check-in (usuário)
const checkIn = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findOne({
      where: {
        id,
        userId,
        status: 'confirmed'
      },
      include: [
        {
          model: Flight,
          as: 'flight'
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Reserva não encontrada ou check-in não disponível'
      });
    }

    // Verificar se check-in está aberto (24h antes do voo)
    const flightDate = new Date(booking.flight.departureDate);
    const checkInOpenTime = new Date(flightDate.getTime() - (24 * 60 * 60 * 1000));

    if (new Date() < checkInOpenTime) {
      return res.status(400).json({
        success: false,
        message: 'Check-in disponível apenas 24h antes do voo'
      });
    }

    // Verificar se voo já partiu
    if (new Date() > flightDate) {
      return res.status(400).json({
        success: false,
        message: 'Voo já partiu'
      });
    }

    if (booking.checkedIn) {
      return res.status(400).json({
        success: false,
        message: 'Check-in já realizado'
      });
    }

    // Gerar número do assento (se não tiver)
    let seatNumber = booking.seatNumber;
    if (!seatNumber) {
      seatNumber = `${Math.floor(Math.random() * 30) + 1}${String.fromCharCode(65 + Math.floor(Math.random() * 6))}`;
    }

    // Atualizar reserva
    await booking.update({
      checkedIn: true,
      checkInTime: new Date(),
      seatNumber,
      boardingPass: `https://api.mozambique-airlines.com/boarding-pass/${booking.id}`
    });

    res.json({
      success: true,
      message: 'Check-in realizado com sucesso',
      data: {
        seatNumber,
        boardingPass: booking.boardingPass,
        flight: {
          number: booking.flight.flightNumber,
          departure: booking.flight.departureDate,
          origin: booking.flight.origin.name
        }
      }
    });

  } catch (error) {
    console.error('Erro no check-in:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

module.exports = {
  createBooking,
  getBooking,
  getUserBookings,
  cancelBooking,
  confirmBooking,
  checkIn
};