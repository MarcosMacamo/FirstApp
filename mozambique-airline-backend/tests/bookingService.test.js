const { BookingService } = require('../src/services/bookingService');
const { Flight, sequelize } = require('../src/config/database-connection');

describe('BookingService', () => {
  let testFlight;

  beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Criar voo de teste
    testFlight = await Flight.create({
      flightNumber: 'TM123',
      originId: '550e8400-e29b-41d4-a716-446655440000', // ID fictício
      destinationId: '550e8400-e29b-41d4-a716-446655440001', // ID fictício
      airlineId: '550e8400-e29b-41d4-a716-446655440002', // ID fictício
      departureDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // amanhã
      arrivalDate: new Date(Date.now() + 27 * 60 * 60 * 1000), // daqui a 27h
      departureTime: '10:00',
      arrivalTime: '13:00',
      totalSeats: 100,
      availableSeats: 100,
      price: 500,
      currency: 'MZN'
    });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('calculateTotalPrice', () => {
    it('deve calcular preço corretamente para classe econômica', () => {
      const pricing = BookingService.calculateTotalPrice(testFlight, 1, 'economy');

      expect(pricing.basePrice).toBe(500);
      expect(pricing.total).toBeCloseTo(575); // 500 + 15% de taxas
      expect(pricing.currency).toBe('MZN');
      expect(pricing.passengers).toBe(1);
    });

    it('deve aplicar desconto para grupos', () => {
      const pricing = BookingService.calculateTotalPrice(testFlight, 6, 'economy');

      expect(pricing.basePrice).toBeCloseTo(450); // 500 * 0.9 (desconto)
      expect(pricing.total).toBeCloseTo(517.5); // 450 + 15% de taxas
      expect(pricing.passengers).toBe(6);
    });

    it('deve aplicar multiplicador para classe business', () => {
      const pricing = BookingService.calculateTotalPrice(testFlight, 1, 'business');

      expect(pricing.basePrice).toBeCloseTo(1250); // 500 * 2.5
      expect(pricing.total).toBeCloseTo(1437.5); // 1250 + 15% de taxas
    });
  });

  describe('checkFlightAvailability', () => {
    it('deve retornar disponibilidade para voo válido', async () => {
      const result = await BookingService.checkFlightAvailability(testFlight.id, 1);

      expect(result.available).toBe(true);
      expect(result.flight.id).toBe(testFlight.id);
      expect(result.flight.availableSeats).toBe(100);
    });

    it('deve rejeitar voo com poucos assentos', async () => {
      const result = await BookingService.checkFlightAvailability(testFlight.id, 150);

      expect(result.available).toBe(false);
      expect(result.message).toContain('apenas');
    });
  });

  describe('generateBookingReference', () => {
    it('deve gerar referência única', () => {
      const ref1 = BookingService.generateBookingReference();
      const ref2 = BookingService.generateBookingReference();

      expect(ref1).toMatch(/^BK\d{6}[A-Z0-9]{6}$/);
      expect(ref2).toMatch(/^BK\d{6}[A-Z0-9]{6}$/);
      expect(ref1).not.toBe(ref2);
    });
  });
});