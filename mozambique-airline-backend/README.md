# Mozambique Airline Backend

Backend API para sistema de passagens aéreas em Moçambique, desenvolvido com Node.js, Express e PostgreSQL.

## 🚀 Funcionalidades

- **Autenticação JWT** com login por email/senha e OTP por telefone (simulado)
- **CRUD completo** para aeroportos, companhias aéreas, voos e reservas
- **Busca avançada** de voos com filtros
- **Sistema de reservas** com confirmação e check-in
- **Rate limiting** e validações de segurança
- **Estrutura organizada** com controllers, services, models e middlewares
- **Testes unitários** com Jest
- **Containerização** com Docker

## 📋 Pré-requisitos

- Node.js 16+
- PostgreSQL 13+
- Docker (opcional)

## 🛠️ Instalação

1. **Clone o repositório:**
```bash
git clone <url-do-repositorio>
cd mozambique-airline-backend
```

2. **Instale as dependências:**
```bash
npm install
```

3. **Configure o banco de dados:**
```bash
# Copie o arquivo de exemplo
cp .env.example .env

# Edite o .env com suas configurações
nano .env
```

4. **Configure o banco PostgreSQL:**
```sql
-- Crie o banco de dados
CREATE DATABASE mozambique_airline_db;

-- O Sequelize irá criar as tabelas automaticamente
```

5. **Execute as migrações:**
```bash
npm run migrate
```

## 🚀 Executar

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm start
```

### Com Docker
```bash
# Construir e executar com docker-compose
docker-compose up --build

# Apenas executar
docker-compose up
```

## 🧪 Testes

```bash
# Executar todos os testes
npm test

# Executar com watch
npm run test:watch

# Cobertura de testes
npm test -- --coverage
```

## 📚 Documentação da API

### Endpoints Principais

#### Autenticação
- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Login
- `POST /api/auth/verify-otp` - Verificar OTP
- `POST /api/auth/resend-otp` - Reenviar OTP

#### Voos
- `GET /api/flights/search` - Buscar voos
- `GET /api/flights/:id` - Detalhes do voo

#### Reservas
- `POST /api/bookings` - Criar reserva
- `GET /api/bookings/:id` - Detalhes da reserva
- `GET /api/bookings` - Reservas do usuário
- `POST /api/bookings/:id/cancel` - Cancelar reserva
- `POST /api/bookings/:id/checkin` - Check-in

#### Administração (requer autenticação admin)
- `GET /api/admin/airports` - Listar aeroportos
- `POST /api/admin/airports` - Criar aeroporto
- `PUT /api/admin/airports/:id` - Atualizar aeroporto
- `DELETE /api/admin/airports/:id` - Deletar aeroporto

- `GET /api/admin/airlines` - Listar companhias
- `POST /api/admin/airlines` - Criar companhia
- `PUT /api/admin/airlines/:id` - Atualizar companhia
- `DELETE /api/admin/airlines/:id` - Deletar companhia

- `GET /api/admin/flights` - Listar voos
- `POST /api/admin/flights` - Criar voo
- `PUT /api/admin/flights/:id` - Atualizar voo
- `DELETE /api/admin/flights/:id` - Deletar voo

### Exemplos de Uso

#### Registrar Usuário
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@example.com",
    "phone": "+258821234567",
    "password": "123456"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "password": "123456"
  }'
```

#### Buscar Voos
```bash
curl "http://localhost:3000/api/flights/search?origin=MPM&destination=BEW&date=2024-12-25&passengers=1"
```

#### Criar Reserva
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "flightId": "flight-id",
    "passengerName": "João Silva",
    "passengerEmail": "joao@example.com",
    "passengerPhone": "+258821234567",
    "specialRequests": "Vegetariano"
  }'
```

## 🔧 Configuração

### Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|---------|
| `PORT` | Porta do servidor | `3000` |
| `NODE_ENV` | Ambiente | `development` |
| `DB_HOST` | Host do PostgreSQL | `localhost` |
| `DB_PORT` | Porta do PostgreSQL | `5432` |
| `DB_USER` | Usuário do PostgreSQL | `postgres` |
| `DB_PASSWORD` | Senha do PostgreSQL | `password` |
| `DB_NAME` | Nome do banco | `mozambique_airline_db` |
| `JWT_SECRET` | Chave JWT | (obrigatório) |
| `OTP_ENABLED` | Habilitar OTP | `false` |
| `EMAIL_FROM` | Email remetente | `noreply@mozambique-airlines.com` |

## 📁 Estrutura do Projeto

```
mozambique-airline-backend/
├── src/
│   ├── config/           # Configurações
│   ├── controllers/      # Controllers da API
│   ├── middlewares/      # Middlewares
│   ├── models/          # Modelos Sequelize
│   ├── routes/          # Rotas da API
│   ├── services/        # Lógica de negócio
│   └── utils/           # Utilitários
├── tests/               # Testes
├── .env.example         # Exemplo de configuração
├── docker-compose.yml   # Docker Compose
├── Dockerfile          # Dockerfile
├── jest.config.js      # Configuração Jest
└── package.json        # Dependências
```

## 🔒 Segurança

- **JWT Authentication** para todas as rotas protegidas
- **Rate Limiting** para prevenir ataques
- **Input Validation** com Joi
- **SQL Injection Prevention** com Sequelize ORM
- **CORS** configurado adequadamente
- **Helmet** para headers de segurança

## 🚢 Deploy

### Com Docker
```bash
docker build -t mozambique-airline-backend .
docker run -p 3000:3000 mozambique-airline-backend
```

### Sem Docker
```bash
npm run start
```

## 📝 Scripts Disponíveis

- `npm start` - Iniciar servidor de produção
- `npm run dev` - Iniciar servidor de desenvolvimento com nodemon
- `npm test` - Executar testes
- `npm run test:watch` - Executar testes com watch
- `npm run migrate` - Executar migrações do banco
- `npm run seed` - Popular banco com dados iniciais

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.

## 📞 Suporte

Para suporte técnico ou dúvidas, entre em contato com a equipe de desenvolvimento.