const request = require('supertest');
const app = require('../src/server');
const { User, sequelize } = require('../src/config/database-connection');

describe('Auth Endpoints', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('POST /api/auth/register', () => {
    it('deve registrar um usuário com sucesso', async () => {
      const userData = {
        name: 'João Silva',
        email: 'joao@example.com',
        phone: '+258821234567',
        password: '123456'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email.toLowerCase());
      expect(response.body.data.token).toBeDefined();
    });

    it('deve rejeitar email duplicado', async () => {
      const userData = {
        name: 'Maria Silva',
        email: 'joao@example.com',
        phone: '+258821234568',
        password: '123456'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Email já cadastrado');
    });

    it('deve validar formato do telefone', async () => {
      const userData = {
        name: 'Pedro Silva',
        email: 'pedro@example.com',
        phone: '821234567', // formato inválido
        password: '123456'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('POST /api/auth/login', () => {
    beforeAll(async () => {
      // Criar usuário de teste
      await User.create({
        name: 'Test User',
        email: 'test@example.com',
        phone: '+258821234569',
        password: '123456'
      });
    });

    it('deve fazer login com sucesso', async () => {
      const loginData = {
        email: 'test@example.com',
        password: '123456'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.token).toBeDefined();
    });

    it('deve rejeitar credenciais inválidas', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Credenciais inválidas');
    });
  });
});