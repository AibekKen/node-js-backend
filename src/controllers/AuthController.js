const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Token = require('../models/Token');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, { expiresIn: '10m' });
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

exports.signup = async (req, res) => {
  const { id, password } = req.body;
  if (!id || !password) {
    return res.status(400).json({ message: 'ID and password are required' });
  }

  try {
    const existingUser = await User.findById(id);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    await User.create(id, password);
    const tokens = generateTokens(id);
    await Token.create(id, tokens.refreshToken);

    res.status(201).json(tokens);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.signin = async (req, res) => {
  const { id, password } = req.body;
  try {
    const user = await User.findById(id);
    if (!user || !(await User.comparePassword(password, user.password))) {
      return res.status(401).json({ message: 'Invalid ID or password' });
    }

    const tokens = generateTokens(id);
    await Token.create(id, tokens.refreshToken);

    res.json(tokens);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.newToken = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ message: 'Refresh token is required' });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const storedToken = await Token.find(decoded.id, refreshToken);
    if (!storedToken) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // Удаляем старый refresh token
    await Token.delete(decoded.id, refreshToken);

    const tokens = generateTokens(decoded.id);
    await Token.create(decoded.id, tokens.refreshToken);

    res.json(tokens);
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
};

exports.logout = async (req, res) => {
  // Поскольку нам нужно заблокировать ТЕКУЩИЕ токены, а logout требует JWT авторизации,
  // мы можем передать refresh token в теле или заголовке для удаления из БД.
  // Требование гласит "заблокировать текущие токены пользователя".
  // Обычно это означает удаление refresh token из БД.
  const authHeader = req.headers.authorization;
  const { refreshToken } = req.body; // Предположим, клиент присылает и refresh token для логаута

  try {
      if (refreshToken) {
          await Token.delete(req.user.id, refreshToken);
      }
      res.json({ message: 'Logged out successfully' });
  } catch (error) {
      res.status(500).json({ message: error.message });
  }
};

exports.info = async (req, res) => {
  res.json({ id: req.user.id });
};
