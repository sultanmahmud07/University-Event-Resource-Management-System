const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const APIError = require('../utils/APIError');
const APIResponse = require('../utils/APIResponse');

// Helper to sign JWT tokens
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'campus_connect_super_secret_key_msc_degree', {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return next(new APIError(400, 'User with this email already exists.'));
    }

    // Create user (role can be specified, defaults to student)
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
    });

    const token = generateToken(user._id);

    // Exclude password from response
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
      createdAt: user.createdAt,
    };

    res.status(201).json(
      new APIResponse(201, { user: userResponse, token }, 'Registration successful.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user and get token
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new APIError(400, 'Please provide both email and password.'));
    }

    // Fetch user and explicitly select password field
    const user = await User.findOne({ email }).select('+password');
    
    if (!user || !(await user.matchPassword(password))) {
      return next(new APIError(401, 'Invalid email or password credentials.'));
    }

    const token = generateToken(user._id);

    // Exclude password from response
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
      createdAt: user.createdAt,
    };

    res.status(200).json(
      new APIResponse(200, { user: userResponse, token }, 'Login successful.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
};
