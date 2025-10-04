const nodemailer = require('nodemailer');
const config = require('../config');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpPort === 465,
      auth: {
        user: config.smtpUser,
        pass: config.smtpPass
      }
    });
  }

  // Enviar email de confirmação de reserva
  async sendBookingConfirmation(booking, user) {
    try {
      const mailOptions = {
        from: config.emailFrom,
        to: user.email,
        subject: `Confirmação de Reserva - ${booking.bookingReference}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #2563eb;">Confirmação de Reserva</h1>
            <p>Olá ${user.name},</p>
            <p>Sua reserva foi confirmada com sucesso!</p>

            <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Detalhes da Reserva</h3>
              <p><strong>Referência:</strong> ${booking.bookingReference}</p>
              <p><strong>Passageiro:</strong> ${booking.passengerName}</p>
              <p><strong>Voo:</strong> ${booking.flight.flightNumber}</p>
              <p><strong>Origem:</strong> ${booking.flight.origin.name} (${booking.flight.origin.code})</p>
              <p><strong>Destino:</strong> ${booking.flight.destination.name} (${booking.flight.destination.code})</p>
              <p><strong>Data:</strong> ${new Date(booking.flight.departureDate).toLocaleDateString('pt-MZ')}</p>
              <p><strong>Horário:</strong> ${booking.flight.departureTime}</p>
              <p><strong>Valor:</strong> ${booking.totalPrice} ${booking.currency}</p>
            </div>

            <p>Você receberá seu cartão de embarque 24h antes do voo.</p>
            <p>Para qualquer alteração ou cancelamento, entre em contato conosco.</p>

            <p>Atenciosamente,<br>Equipe Mozambique Airlines</p>
          </div>
        `
      };

      if (config.smtpHost) {
        await this.transporter.sendMail(mailOptions);
        console.log(`Email de confirmação enviado para ${user.email}`);
      } else {
        console.log('Email simulado (SMTP não configurado):', mailOptions);
      }

      return true;
    } catch (error) {
      console.error('Erro ao enviar email de confirmação:', error);
      return false;
    }
  }

  // Enviar email de cancelamento
  async sendCancellationNotification(booking, user) {
    try {
      const mailOptions = {
        from: config.emailFrom,
        to: user.email,
        subject: `Cancelamento de Reserva - ${booking.bookingReference}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #dc2626;">Cancelamento de Reserva</h1>
            <p>Olá ${user.name},</p>
            <p>Sua reserva foi cancelada com sucesso.</p>

            <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Detalhes da Reserva Cancelada</h3>
              <p><strong>Referência:</strong> ${booking.bookingReference}</p>
              <p><strong>Voo:</strong> ${booking.flight.flightNumber}</p>
              <p><strong>Origem:</strong> ${booking.flight.origin.name}</p>
              <p><strong>Destino:</strong> ${booking.flight.destination.name}</p>
            </div>

            <p>O reembolso será processado em até 5 dias úteis.</p>

            <p>Atenciosamente,<br>Equipe Mozambique Airlines</p>
          </div>
        `
      };

      if (config.smtpHost) {
        await this.transporter.sendMail(mailOptions);
        console.log(`Email de cancelamento enviado para ${user.email}`);
      } else {
        console.log('Email simulado (SMTP não configurado):', mailOptions);
      }

      return true;
    } catch (error) {
      console.error('Erro ao enviar email de cancelamento:', error);
      return false;
    }
  }

  // Enviar OTP por email
  async sendOTP(email, otp) {
    try {
      const mailOptions = {
        from: config.emailFrom,
        to: email,
        subject: 'Código de Verificação - Mozambique Airlines',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #2563eb;">Verificação de Segurança</h1>
            <p>Seu código de verificação é:</p>

            <div style="background-color: #f8fafc; padding: 30px; text-align: center; margin: 20px 0;">
              <h2 style="color: #2563eb; font-size: 32px; margin: 0; letter-spacing: 4px;">${otp}</h2>
            </div>

            <p>Este código expira em 5 minutos.</p>
            <p>Se você não solicitou este código, ignore este email.</p>

            <p>Atenciosamente,<br>Equipe Mozambique Airlines</p>
          </div>
        `
      };

      if (config.smtpHost) {
        await this.transporter.sendMail(mailOptions);
        console.log(`OTP enviado para ${email}`);
      } else {
        console.log('OTP simulado (SMTP não configurado):', { email, otp });
      }

      return true;
    } catch (error) {
      console.error('Erro ao enviar OTP:', error);
      return false;
    }
  }
}

module.exports = new EmailService();