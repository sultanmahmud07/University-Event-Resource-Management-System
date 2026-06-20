const express = require('express');
const router = express.Router();
const { getUsers, getUserById, updateUser } = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const validate = require('../middleware/validation.middleware');
const { userUpdateSchema } = require('../middleware/schemas');

// All user routes require JWT authentication
router.use(protect);

router.get('/', restrictTo('admin'), getUsers);
router.get('/:id', getUserById);

// Profiles support single file upload (profileImage) and body parameters updates
router.patch(
  '/:id',
  upload.single('profileImage'),
  validate({ body: userUpdateSchema }),
  updateUser
);

module.exports = router;
