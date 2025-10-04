const { Booking, Flight } = require('../config/database-connection');
const emailService = require('./emailService');

class BookingService {
  // Calcular preço total baseado em regras de negócio
  calculateTotalPrice(flight, passengers = 1, seatClass = 'economy') {
    let basePrice = parseFloat(flight.price);

    // Aplicar multiplicadores por classe
    const classMultipliers = {
      economy: 1,
      premium: 1.5,
      business: 2.5,
      first: 4
    };

    basePrice *= classMultipliers[seatClass] || 1;

    // Aplicar desconto para grupos (mais de 5 passageiros)
    if (passengers > 5) {
      basePrice *= 0.9; // 10% desconto
    }

    // Taxas adicionais
    const taxes = basePrice * 0.15; // 15% de taxas
    const total = (basePrice + taxes) * passengers;

    return {
      basePrice: parseFloat(basePrice.toFixed(2)),
      taxes: parseFloat(taxes.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      currency: flight.currency,
      passengers,
      seatClass
    };
  }

  // Verificar disponibilidade de voo
  async checkFlightAvailability(flightId, passengers = 1) {
    try {
      const flight = await Flight.findByPk(flightId);

      if (!flight) {
        return {
          available: false,
          message: 'Voo não encontrado'
        };
      }

      if (!flight.isActive || flight.status !== 'scheduled') {
        return {
          available: false,
          message: 'Voo não disponível'
        };
      }

      if (flight.availableSeats < passengers) {
        return {
          available: false,
          message: `Apenas ${flight.availableSeats} assentos disponíveis`
        };
      }

      // Verificar se voo não parte em menos de 2 horas
      const flightTime = new Date(flight.departureDate);
      const now = new Date();
      const timeDiff = (flightTime.getTime() - now.getTime()) / (1000 * 60 * 60);

      if (timeDiff < 2) {
        return {
          available: false,
          message: 'Voo parte em menos de 2 horas'
        };
      }

      return {
        available: true,
        flight: {
          id: flight.id,
          flightNumber: flight.flightNumber,
          availableSeats: flight.availableSeats,
          price: flight.price,
          currency: flight.currency
        }
      };
    } catch (error) {
      console.error('Erro ao verificar disponibilidade:', error);
      return {
        available: false,
        message: 'Erro interno do servidor'
      };
    }
  }

  // Processar reserva
  async processBooking(bookingData, userId) {
    try {
      const { flightId, passengers, passengerInfo, seatClass } = bookingData;

      // Verificar disponibilidade
      const availability = await this.checkFlightAvailability(flightId, passengers);

      if (!availability.available) {
        return {
          success: false,
          message: availability.message
        };
      }

      const flight = availability.flight;

      // Calcular preço total
      const pricing = this.calculateTotalPrice(flight, passengers, seatClass);

      // Criar reserva
      const booking = await Booking.create({
        userId,
        flightId,
        bookingReference: this.generateBookingReference(),
        passengerName: passengerInfo.name,
        passengerEmail: passengerInfo.email,
        passengerPhone: passengerInfo.phone,
        totalPrice: pricing.total,
        currency: pricing.currency,
        specialRequests: passengerInfo.specialRequests,
        status: 'confirmed'
      });

      // Atualizar assentos disponíveis
      await Flight.update(
        { availableSeats: flight.availableSeats - passengers },
        { where: { id: flightId } }
      );

      // Enviar email de confirmação
      await emailService.sendBookingConfirmation(booking, { email: passengerInfo.email, name: passengerInfo.name });

      return {
        success: true,
        booking: {
          id: booking.id,
          reference: booking.bookingReference,
          totalPrice: booking.totalPrice,
          currency: booking.currency,
          status: booking.status
        }
      };

    } catch (error) {
      console.error('Erro ao processar reserva:', error);
      return {
        success: false,
        message: 'Erro interno do servidor'
      };
    }
  }

  // Cancelar reserva
  async cancelBooking(bookingId, userId) {
    try {
      const booking = await Booking.findOne({
        where: { id: bookingId, userId },
        include: [{ model: Flight, as: 'flight' }]
      });

      if (!booking) {
        return {
          success: false,
          message: 'Reserva não encontrada'
        };
      }

      if (!['pending', 'confirmed'].includes(booking.status)) {
        return {
          success: false,
          message: 'Reserva não pode ser cancelada'
        };
      }

      // Verificar política de cancelamento
      const flightTime = new Date(booking.flight.departureDate);
      const now = new Date();
      const hoursUntilFlight = (flightTime.getTime() - now.getTime()) / (1000 * 60 * 60);

      // Política: reembolso total se cancelado com mais de 24h de antecedência
      const refundPercentage = hoursUntilFlight > 24 ? 1.0 : 0.5;

      // Atualizar reserva
      await booking.update({
        status: 'cancelled',
        refundAmount: parseFloat((booking.totalPrice * refundPercentage).toFixed(2))
      });

      // Devolver assentos
      await booking.flight.update({
        availableSeats: booking.flight.availableSeats + 1
      });

      // Enviar email de cancelamento
      await emailService.sendCancellationNotification(booking, { email: booking.passengerEmail, name: booking.passengerName });

      return {
        success: true,
        refundAmount: booking.refundAmount,
        message: 'Reserva cancelada com sucesso'
      };

    } catch (error) {
      console.error('Erro ao cancelar reserva:', error);
      return {
        success: false,
        message: 'Erro interno do servidor'
      };
    }
  }

  // Gerar referência única de reserva
  generateBookingReference() {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `BK${timestamp}${random}`;
  }

  // Obter estatísticas de reservas (admin)
  async getBookingStats() {
    try {
      const stats = await Booking.findAll({
        attributes: [
          'status',
          [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      });

      const totalBookings = await Booking.count();

      return {
        total: totalBookings,
        byStatus: stats.reduce((acc, stat) => {
          acc[stat.status] = parseInt(stat.count);
          return acc;
        }, {})
      };

    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return null;
    }
  }
}

module.exports = new BookingService();