const jwt = require('jsonwebtoken');
const { User } = require('../config/database-connection');
const config = require('../config');

// Gerar token JWT
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
};

// Registrar usuário
const register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Verificar se usuário já existe
    const existingUser = await User.findOne({
      where: {
        email: email.toLowerCase()
      }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email já cadastrado'
      });
    }

    // Verificar se telefone já existe
    const existingPhone = await User.findOne({
      where: { phone }
    });

    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: 'Telefone já cadastrado'
      });
    }

    // Criar usuário
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password
    });

    // Gerar OTP para verificação (se habilitado)
    if (config.otpEnabled) {
      const otp = user.generateOTP();
      await user.save();

      // TODO: Enviar OTP por SMS (simulado)
      console.log(`OTP para ${phone}: ${otp}`);
    }

    // Gerar token
    const token = generateToken(user.id);

    // Remover dados sensíveis da resposta
    const userResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified
    };

    res.status(201).json({
      success: true,
      message: 'Usuário registrado com sucesso',
      data: {
        user: userResponse,
        token
      }
    });

  } catch (error) {
    console.error('Erro no registro:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: error.errors.map(e => e.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Login com email e senha
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar usuário
    const user = await User.findOne({
      where: {
        email: email.toLowerCase(),
        isActive: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }

    // Verificar senha
    const isPasswordValid = await user.checkPassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }

    // Verificar se email está verificado (se OTP estiver habilitado)
    if (config.otpEnabled && !user.emailVerified) {
      return res.status(401).json({
        success: false,
        message: 'Email não verificado. Verifique seu email para obter o código OTP.'
      });
    }

    // Gerar token
    const token = generateToken(user.id);

    // Atualizar última atividade
    user.lastLoginAt = new Date();
    await user.save();

    // Resposta
    const userResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified
    };

    res.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: {
        user: userResponse,
        token
      }
    });

  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Verificar OTP
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Buscar usuário
    const user = await User.findOne({
      where: {
        email: email.toLowerCase(),
        isActive: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Verificar OTP
    const isOTPValid = user.verifyOTP(otp);

    if (!isOTPValid) {
      return res.status(401).json({
        success: false,
        message: 'Código OTP inválido ou expirado'
      });
    }

    // Marcar telefone como verificado
    user.phoneVerified = true;
    user.emailVerified = true;
    user.otp = null;
    user.otpExpiresAt = null;
    await user.save();

    // Gerar token
    const token = generateToken(user.id);

    res.json({
      success: true,
      message: 'OTP verificado com sucesso',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          emailVerified: user.emailVerified,
          phoneVerified: user.phoneVerified
        },
        token
      }
    });

  } catch (error) {
    console.error('Erro na verificação de OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Reenviar OTP
const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    // Buscar usuário
    const user = await User.findOne({
      where: {
        email: email.toLowerCase(),
        isActive: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Gerar novo OTP
    const otp = user.generateOTP();
    await user.save();

    // TODO: Enviar OTP por SMS (simulado)
    console.log(`Novo OTP para ${user.phone}: ${otp}`);

    res.json({
      success: true,
      message: 'OTP reenviado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao reenviar OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Obter perfil do usuário
const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'otp', 'otpExpiresAt'] }
    });

    res.json({
      success: true,
      data: { user }
    });

  } catch (error) {
    console.error('Erro ao obter perfil:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Atualizar perfil
const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Verificar se telefone já existe (se estiver mudando)
    if (phone && phone !== user.phone) {
      const existingPhone = await User.findOne({
        where: { phone }
      });

      if (existingPhone) {
        return res.status(409).json({
          success: false,
          message: 'Telefone já cadastrado'
        });
      }
    }

    // Atualizar dados
    if (name) user.name = name;
    if (phone) user.phone = phone;

    await user.save();

    // Resposta
    const userResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified
    };

    res.json({
      success: true,
      message: 'Perfil atualizado com sucesso',
      data: { user: userResponse }
    });

  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: error.errors.map(e => e.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

module.exports = {
  register,
  login,
  verifyOTP,
  resendOTP,
  getProfile,
  updateProfile
};