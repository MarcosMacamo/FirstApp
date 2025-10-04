const { Sequelize } = require('sequelize');
const dbConfig = require('./database');

// Importar modelos
const UserModel = require('../models/User');
const AirportModel = require('../models/Airport');
const AirlineModel = require('../models/Airline');
const FlightModel = require('../models/Flight');
const BookingModel = require('../models/Booking');

const sequelize = new Sequelize(
  dbConfig[process.env.NODE_ENV || 'development']
);

// Inicializar modelos
const User = UserModel(sequelize);
const Airport = AirportModel(sequelize);
const Airline = AirlineModel(sequelize);
const Flight = FlightModel(sequelize);
const Booking = BookingModel(sequelize);

// Definir associações
User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Airport.hasMany(Flight, { foreignKey: 'originId', as: 'departingFlights' });
Airport.hasMany(Flight, { foreignKey: 'destinationId', as: 'arrivingFlights' });
Flight.belongsTo(Airport, { foreignKey: 'originId', as: 'origin' });
Flight.belongsTo(Airport, { foreignKey: 'destinationId', as: 'destination' });

Airline.hasMany(Flight, { foreignKey: 'airlineId', as: 'flights' });
Flight.belongsTo(Airline, { foreignKey: 'airlineId', as: 'airline' });

User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
Flight.hasMany(Booking, { foreignKey: 'flightId', as: 'bookings' });

// Sincronizar banco de dados
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexão com banco de dados estabelecida com sucesso.');

    // Só sincroniza em desenvolvimento
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log('✅ Banco de dados sincronizado.');
    }
  } catch (error) {
    console.error('❌ Erro ao conectar com banco de dados:', error);
    process.exit(1);
  }
};

// Fechar conexão
const closeDB = async () => {
  try {
    await sequelize.close();
    console.log('✅ Conexão com banco de dados fechada.');
  } catch (error) {
    console.error('❌ Erro ao fechar conexão:', error);
  }
};

module.exports = {
  sequelize,
  User,
  Airport,
  Airline,
  Flight,
  Booking,
  connectDB,
  closeDB
};