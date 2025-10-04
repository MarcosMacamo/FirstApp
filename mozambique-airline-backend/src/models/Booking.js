const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Booking = sequelize.define('Booking', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    flightId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Flights',
        key: 'id'
      }
    },
    bookingReference: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true
      }
    },
    passengerName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100]
      }
    },
    passengerEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    passengerPhone: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        is: /^\+258\d{9}$/
      }
    },
    seatNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    totalPrice: {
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
      type: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'completed'),
      defaultValue: 'pending'
    },
    paymentStatus: {
      type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
      defaultValue: 'pending'
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: true
    },
    specialRequests: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    checkedIn: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    checkInTime: {
      type: DataTypes.DATE,
      allowNull: true
    },
    boardingPass: {
      type: DataTypes.STRING, // URL para o boarding pass
      allowNull: true
    }
  }, {
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['bookingReference']
      },
      {
        fields: ['userId']
      },
      {
        fields: ['flightId']
      },
      {
        fields: ['status']
      },
      {
        fields: ['passengerEmail']
      }
    ]
  });

  return Booking;
};