const express = require('express');
const router = express.Router();
const {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleEventRegistration,
} = require('../controllers/event.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const validate = require('../middleware/validation.middleware');
const { eventSchema } = require('../middleware/schemas');

// Event browsing is public
router.get('/', getEvents);

// Event mutation routes require auth
router.post(
  '/',
  protect,
  restrictTo('admin'),
  upload.single('image'),
  validate({ body: eventSchema }),
  createEvent
);

router.patch(
  '/:id',
  protect,
  restrictTo('admin'),
  upload.single('image'),
  validate({ body: eventSchema }),
  updateEvent
);

router.delete('/:id', protect, restrictTo('admin'), deleteEvent);

router.post('/:id/register', protect, toggleEventRegistration);

module.exports = router;
