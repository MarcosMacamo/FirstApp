require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // OTP settings (simulado)
  otpEnabled: process.env.OTP_ENABLED === 'true' || false,
  otpExpiresIn: 5 * 60 * 1000, // 5 minutos
  
  // Email settings (para notificações)
  emailFrom: process.env.EMAIL_FROM || 'noreply@mozambique-airlines.com',
  smtpHost: process.env.SMTP_HOST,
  smtpPort: process.env.SMTP_PORT || 587,
  smtpUser: process.env.SMTP_USER,
  smtpPass: process.env.SMTP_PASS,
  
  // Rate limiting
  rateLimitWindowMs: 15 * 60 * 1000, // 15 minutos
  rateLimitMax: 100, // limite de 100 requests por janela
};