const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Airline = sequelize.define('Airline', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100]
      }
    },
    code: {
      type: DataTypes.STRING(2),
      allowNull: false,
      unique: true,
      validate: {
        is: /^[A-Z]{2}$/ // Código IATA de 2 letras
      }
    },
    country: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Moçambique'
    },
    logo: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isUrl: true
      }
    },
    website: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isUrl: true
      }
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['code']
      },
      {
        fields: ['name']
      }
    ]
  });

  return Airline;
};