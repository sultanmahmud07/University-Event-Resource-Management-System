const express = require('express');
const router = express.Router();
const {
  getAssignments,
  createAssignment,
  gradeAssignment,
} = require('../controllers/assignment.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const validate = require('../middleware/validation.middleware');
const { assignmentSchema } = require('../middleware/schemas');

// All assignment routes require JWT authentication
router.use(protect);

router.get('/', getAssignments);

router.post(
  '/',
  restrictTo('student'),
  upload.single('file'),
  validate({ body: assignmentSchema }),
  createAssignment
);

router.patch('/:id/grade', restrictTo('admin'), gradeAssignment);

module.exports = router;
