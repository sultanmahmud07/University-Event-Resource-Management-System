const express = require('express');
const router = express.Router();
const {
  getFeedbacks,
  createFeedback,
  updateFeedback,
  deleteFeedback,
} = require('../controllers/feedback.controller');
const { protect } = require('../middleware/auth.middleware');
const validate = require('../middleware/validation.middleware');
const { feedbackSchema, feedbackUpdateSchema } = require('../middleware/schemas');

// All feedback routes require authentication
router.use(protect);

router.get('/', getFeedbacks);
router.post('/', validate({ body: feedbackSchema }), createFeedback);
router.patch('/:id', validate({ body: feedbackUpdateSchema }), updateFeedback);
router.delete('/:id', deleteFeedback);

module.exports = router;
