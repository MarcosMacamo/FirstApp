const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Flight = sequelize.define('Flight', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    flightNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    originId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Airports',
        key: 'id'
      }
    },
    destinationId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Airports',
        key: 'id'
      }
    },
    airlineId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Airlines',
        key: 'id'
      }
    },
    departureDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    arrivalDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    departureTime: {
      type: DataTypes.TIME,
      allowNull: false
    },
    arrivalTime: {
      type: DataTypes.TIME,
      allowNull: false
    },
    duration: {
      type: DataTypes.INTEGER, // em minutos
      allowNull: false
    },
    aircraft: {
      type: DataTypes.STRING,
      allowNull: true
    },
    totalSeats: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 1000
      }
    },
    availableSeats: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0
      }
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'MZN',
      validate: {
        isIn: [['MZN', 'USD', 'EUR']]
      }
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'delayed', 'cancelled', 'completed'),
      defaultValue: 'scheduled'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    timestamps: true,
    indexes: [
      {
        fields: ['flightNumber']
      },
      {
        fields: ['originId', 'destinationId']
      },
      {
        fields: ['departureDate']
      },
      {
        fields: ['airlineId']
      },
      {
        fields: ['status']
      }
    ]
  });

  // Hook para calcular duração se não fornecida
  Flight.beforeCreate((flight) => {
    if (!flight.duration && flight.departureDate && flight.arrivalDate) {
      const durationMs = flight.arrivalDate.getTime() - flight.departureDate.getTime();
      flight.duration = Math.floor(durationMs / (1000 * 60)); // converter para minutos
    }
  });

  // Hook para definir assentos disponíveis
  Flight.beforeCreate((flight) => {
    if (flight.availableSeats === undefined) {
      flight.availableSeats = flight.totalSeats;
    }
  });

  return Flight;
};