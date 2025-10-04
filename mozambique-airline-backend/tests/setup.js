// Configuração global para testes
require('dotenv').config({ path: '.env.test' });

// Desabilitar logs durante testes
process.env.NODE_ENV = 'test';

// Mock de serviços externos
jest.mock('../src/services/emailService', () => ({
  sendBookingConfirmation: jest.fn().mockResolvedValue(true),
  sendCancellationNotification: jest.fn().mockResolvedValue(true),
  sendOTP: jest.fn().mockResolvedValue(true)
}));

// Limpar banco de dados antes de cada teste
const { sequelize } = require('../src/config/database-connection');

beforeEach(async () => {
  // Limpar todas as tabelas
  const models = Object.values(sequelize.models);
  for (const model of models) {
    await model.destroy({ where: {}, truncate: true, cascade: true });
  }
});

afterAll(async () => {
  await sequelize.close();
});