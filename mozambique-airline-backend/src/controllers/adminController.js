const { Airport, Airline } = require('../config/database-connection');

// CRUD - Aeroportos

// Listar aeroportos
const getAirports = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { code: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const airports = await Airport.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['name', 'ASC']]
    });

    res.json({
      success: true,
      data: {
        airports: airports.rows,
        pagination: {
          total: airports.count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(airports.count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Erro ao obter aeroportos:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Criar aeroporto
const createAirport = async (req, res) => {
  try {
    const airport = await Airport.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Aeroporto criado com sucesso',
      data: { airport: { id: airport.id } }
    });

  } catch (error) {
    console.error('Erro ao criar aeroporto:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: error.errors.map(e => e.message)
      });
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Código de aeroporto já existe'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Atualizar aeroporto
const updateAirport = async (req, res) => {
  try {
    const { id } = req.params;

    const airport = await Airport.findByPk(id);

    if (!airport) {
      return res.status(404).json({
        success: false,
        message: 'Aeroporto não encontrado'
      });
    }

    await airport.update(req.body);

    res.json({
      success: true,
      message: 'Aeroporto atualizado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao atualizar aeroporto:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: error.errors.map(e => e.message)
      });
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Código de aeroporto já existe'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Deletar aeroporto
const deleteAirport = async (req, res) => {
  try {
    const { id } = req.params;

    const airport = await Airport.findByPk(id);

    if (!airport) {
      return res.status(404).json({
        success: false,
        message: 'Aeroporto não encontrado'
      });
    }

    // Verificar se há voos usando este aeroporto
    const flightCount = await require('../models/Flight').count({
      where: {
        [Op.or]: [
          { originId: id },
          { destinationId: id }
        ]
      }
    });

    if (flightCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Não é possível excluir aeroporto com voos associados'
      });
    }

    await airport.destroy();

    res.json({
      success: true,
      message: 'Aeroporto excluído com sucesso'
    });

  } catch (error) {
    console.error('Erro ao excluir aeroporto:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// CRUD - Companhias Aéreas

// Listar companhias aéreas
const getAirlines = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { code: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const airlines = await Airline.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['name', 'ASC']]
    });

    res.json({
      success: true,
      data: {
        airlines: airlines.rows,
        pagination: {
          total: airlines.count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(airlines.count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Erro ao obter companhias aéreas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Criar companhia aérea
const createAirline = async (req, res) => {
  try {
    const airline = await Airline.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Companhia aérea criada com sucesso',
      data: { airline: { id: airline.id } }
    });

  } catch (error) {
    console.error('Erro ao criar companhia aérea:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: error.errors.map(e => e.message)
      });
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Código de companhia aérea já existe'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Atualizar companhia aérea
const updateAirline = async (req, res) => {
  try {
    const { id } = req.params;

    const airline = await Airline.findByPk(id);

    if (!airline) {
      return res.status(404).json({
        success: false,
        message: 'Companhia aérea não encontrada'
      });
    }

    await airline.update(req.body);

    res.json({
      success: true,
      message: 'Companhia aérea atualizada com sucesso'
    });

  } catch (error) {
    console.error('Erro ao atualizar companhia aérea:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: error.errors.map(e => e.message)
      });
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Código de companhia aérea já existe'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Deletar companhia aérea
const deleteAirline = async (req, res) => {
  try {
    const { id } = req.params;

    const airline = await Airline.findByPk(id);

    if (!airline) {
      return res.status(404).json({
        success: false,
        message: 'Companhia aérea não encontrada'
      });
    }

    // Verificar se há voos usando esta companhia
    const flightCount = await require('../models/Flight').count({
      where: { airlineId: id }
    });

    if (flightCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Não é possível excluir companhia aérea com voos associados'
      });
    }

    await airline.destroy();

    res.json({
      success: true,
      message: 'Companhia aérea excluída com sucesso'
    });

  } catch (error) {
    console.error('Erro ao excluir companhia aérea:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

module.exports = {
  getAirports,
  createAirport,
  updateAirport,
  deleteAirport,
  getAirlines,
  createAirline,
  updateAirline,
  deleteAirline
};