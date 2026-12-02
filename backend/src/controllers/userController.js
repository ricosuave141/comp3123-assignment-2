const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

exports.signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const exists = await User.findOne({ $or: [{ username }, { email: email.toLowerCase() }] });
    if (exists) throw new ApiError(409, 'User with this username or email already exists');

    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, password: hash });
    logger.info('User signed up', { userId: String(user._id) });
    res.status(201).json({ message: 'User created successfully.', user_id: user._id });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const query = email ? { email: email.toLowerCase() } : { username };
    const user = await User.findOne(query);
    // Same message whether user is missing or password wrong (no user enumeration).
    if (!user || !(await bcrypt.compare(password, user.password))) {
      logger.warn('Failed login');
      throw new ApiError(401, 'Invalid username/email or password');
    }
    const token = jwt.sign({ sub: String(user._id), username: user.username }, jwtSecret, { expiresIn: jwtExpiresIn });
    logger.info('User logged in', { userId: String(user._id) });
    res.status(200).json({
      message: 'Login successful.',
      jwt_token: token,
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};
