const User = require('../models/user.model');
const APIError = require('../utils/APIError');
const APIResponse = require('../utils/APIResponse');
const { uploadFile } = require('../services/upload.service');

/**
 * @desc    Get all users (Admin only)
 * @route   GET /api/v1/users
 * @access  Private/Admin
 */
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password');
    res.status(200).json(
      new APIResponse(200, users, 'Users retrieved successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user by ID
 * @route   GET /api/v1/users/:id
 * @access  Private
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return next(new APIError(404, 'User not found.'));
    }

    // Students can only fetch their own user profile, Admins can fetch any
    if (req.user.role !== 'admin' && req.user._id.toString() !== user._id.toString()) {
      return next(new APIError(403, 'Unauthorized to view this profile.'));
    }

    res.status(200).json(
      new APIResponse(200, user, 'User profile retrieved successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile (Name, email, password, and profile image)
 * @route   PATCH /api/v1/users/:id
 * @access  Private
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new APIError(404, 'User not found.'));
    }

    // Limit edit access to self or Admin
    if (req.user.role !== 'admin' && req.user._id.toString() !== user._id.toString()) {
      return next(new APIError(403, 'Unauthorized to modify this profile.'));
    }

    const { name, email, password } = req.body;

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password; // pre-save hook will hash it

    // Handle Profile Image Upload (Multer middleware appends file in req.file)
    if (req.file) {
      const folderName = `campus_connect/profiles/${user._id}`;
      const imageUrl = await uploadFile(req.file, folderName, req);
      user.profileImage = imageUrl;
    }

    await user.save();

    // Return profile without password
    const updatedResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
      createdAt: user.createdAt,
    };

    res.status(200).json(
      new APIResponse(200, updatedResponse, 'Profile updated successfully.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUser,
};
