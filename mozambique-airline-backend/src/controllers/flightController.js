const { Op } = require('sequelize');
const { Flight, Airport, Airline } = require('../config/database-connection');

// Buscar voos com filtros
const searchFlights = async (req, res) => {
  try {
    const { origin, destination, date, passengers = 1 } = req.query;

    // Converter data para início e fim do dia
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    // Buscar aeroportos para validar códigos
    const originAirport = await Airport.findOne({
      where: { code: origin.toUpperCase() }
    });

    const destinationAirport = await Airport.findOne({
      where: { code: destination.toUpperCase() }
    });

    if (!originAirport) {
      return res.status(404).json({
        success: false,
        message: `Aeroporto de origem '${origin}' não encontrado`
      });
    }

    if (!destinationAirport) {
      return res.status(404).json({
        success: false,
        message: `Aeroporto de destino '${destination}' não encontrado`
      });
    }

    // Buscar voos
    const flights = await Flight.findAll({
      where: {
        originId: originAirport.id,
        destinationId: destinationAirport.id,
        departureDate: {
          [Op.between]: [startDate, endDate]
        },
        status: 'scheduled',
        isActive: true,
        availableSeats: {
          [Op.gte]: passengers
        }
      },
      include: [
        {
          model: Airport,
          as: 'origin',
          attributes: ['id', 'name', 'code', 'city', 'country']
        },
        {
          model: Airport,
          as: 'destination',
          attributes: ['id', 'name', 'code', 'city', 'country']
        },
        {
          model: Airline,
          as: 'airline',
          attributes: ['id', 'name', 'code', 'logo']
        }
      ],
      order: [
        ['departureDate', 'ASC'],
        ['departureTime', 'ASC']
      ]
    });

    // Formatar resposta
    const formattedFlights = flights.map(flight => ({
      id: flight.id,
      flightNumber: flight.flightNumber,
      origin: flight.origin,
      destination: flight.destination,
      airline: flight.airline,
      departureDate: flight.departureDate,
      arrivalDate: flight.arrivalDate,
      departureTime: flight.departureTime,
      arrivalTime: flight.arrivalTime,
      duration: flight.duration,
      aircraft: flight.aircraft,
      totalSeats: flight.totalSeats,
      availableSeats: flight.availableSeats,
      price: parseFloat(flight.price),
      currency: flight.currency,
      status: flight.status
    }));

    res.json({
      success: true,
      data: {
        flights: formattedFlights,
        total: formattedFlights.length,
        origin: {
          code: originAirport.code,
          name: originAirport.name,
          city: originAirport.city
        },
        destination: {
          code: destinationAirport.code,
          name: destinationAirport.name,
          city: destinationAirport.city
        }
      }
    });

  } catch (error) {
    console.error('Erro na busca de voos:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Obter detalhes de um voo
const getFlight = async (req, res) => {
  try {
    const { id } = req.params;

    const flight = await Flight.findByPk(id, {
      include: [
        {
          model: Airport,
          as: 'origin',
          attributes: ['id', 'name', 'code', 'city', 'country', 'timezone']
        },
        {
          model: Airport,
          as: 'destination',
          attributes: ['id', 'name', 'code', 'city', 'country', 'timezone']
        },
        {
          model: Airline,
          as: 'airline',
          attributes: ['id', 'name', 'code', 'logo', 'website']
        }
      ]
    });

    if (!flight) {
      return res.status(404).json({
        success: false,
        message: 'Voo não encontrado'
      });
    }

    // Verificar se voo está ativo
    if (!flight.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Voo não disponível'
      });
    }

    const formattedFlight = {
      id: flight.id,
      flightNumber: flight.flightNumber,
      origin: flight.origin,
      destination: flight.destination,
      airline: flight.airline,
      departureDate: flight.departureDate,
      arrivalDate: flight.arrivalDate,
      departureTime: flight.departureTime,
      arrivalTime: flight.arrivalTime,
      duration: flight.duration,
      aircraft: flight.aircraft,
      totalSeats: flight.totalSeats,
      availableSeats: flight.availableSeats,
      price: parseFloat(flight.price),
      currency: flight.currency,
      status: flight.status
    };

    res.json({
      success: true,
      data: { flight: formattedFlight }
    });

  } catch (error) {
    console.error('Erro ao obter voo:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Criar voo (apenas admin)
const createFlight = async (req, res) => {
  try {
    const flightData = req.body;

    // Calcular duração se não fornecida
    if (!flightData.duration) {
      const departureDateTime = new Date(`${flightData.departureDate.split('T')[0]}T${flightData.departureTime}`);
      const arrivalDateTime = new Date(`${flightData.arrivalDate.split('T')[0]}T${flightData.arrivalTime}`);
      const durationMs = arrivalDateTime.getTime() - departureDateTime.getTime();
      flightData.duration = Math.floor(durationMs / (1000 * 60));
    }

    const flight = await Flight.create(flightData);

    res.status(201).json({
      success: true,
      message: 'Voo criado com sucesso',
      data: { flight: { id: flight.id } }
    });

  } catch (error) {
    console.error('Erro ao criar voo:', error);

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
        message: 'Dados de relacionamento inválidos (aeroporto ou companhia aérea não existe)'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Atualizar voo (apenas admin)
const updateFlight = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const flight = await Flight.findByPk(id);

    if (!flight) {
      return res.status(404).json({
        success: false,
        message: 'Voo não encontrado'
      });
    }

    // Calcular duração se datas/horários foram atualizados
    if (updateData.departureDate || updateData.arrivalDate || updateData.departureTime || updateData.arrivalTime) {
      const departureDate = updateData.departureDate || flight.departureDate;
      const arrivalDate = updateData.arrivalDate || flight.arrivalDate;
      const departureTime = updateData.departureTime || flight.departureTime;
      const arrivalTime = updateData.arrivalTime || flight.arrivalTime;

      const departureDateTime = new Date(`${departureDate.split('T')[0]}T${departureTime}`);
      const arrivalDateTime = new Date(`${arrivalDate.split('T')[0]}T${arrivalTime}`);
      const durationMs = arrivalDateTime.getTime() - departureDateTime.getTime();

      if (durationMs > 0) {
        updateData.duration = Math.floor(durationMs / (1000 * 60));
      }
    }

    await flight.update(updateData);

    res.json({
      success: true,
      message: 'Voo atualizado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao atualizar voo:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: error.errors.map(e => e.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Deletar voo (apenas admin)
const deleteFlight = async (req, res) => {
  try {
    const { id } = req.params;

    const flight = await Flight.findByPk(id);

    if (!flight) {
      return res.status(404).json({
        success: false,
        message: 'Voo não encontrado'
      });
    }

    // Verificar se há reservas ativas
    const activeBookings = await flight.countBookings({
      where: {
        status: {
          [Op.in]: ['pending', 'confirmed']
        }
      }
    });

    if (activeBookings > 0) {
      return res.status(400).json({
        success: false,
        message: 'Não é possível excluir voo com reservas ativas'
      });
    }

    await flight.destroy();

    res.json({
      success: true,
      message: 'Voo excluído com sucesso'
    });

  } catch (error) {
    console.error('Erro ao excluir voo:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Obter lista de voos (apenas admin)
const getAllFlights = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, airlineId } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;
    if (airlineId) whereClause.airlineId = airlineId;

    const flights = await Flight.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Airport,
          as: 'origin',
          attributes: ['code', 'name', 'city']
        },
        {
          model: Airport,
          as: 'destination',
          attributes: ['code', 'name', 'city']
        },
        {
          model: Airline,
          as: 'airline',
          attributes: ['code', 'name']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['departureDate', 'ASC']]
    });

    res.json({
      success: true,
      data: {
        flights: flights.rows,
        pagination: {
          total: flights.count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(flights.count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Erro ao obter voos:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

module.exports = {
  searchFlights,
  getFlight,
  createFlight,
  updateFlight,
  deleteFlight,
  getAllFlights
};