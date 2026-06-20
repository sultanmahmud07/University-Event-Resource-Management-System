const express = require('express');
const router = express.Router();
const {
  getResources,
  createResource,
  approveResource,
  deleteResource,
} = require('../controllers/resource.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const validate = require('../middleware/validation.middleware');
const { resourceSchema } = require('../middleware/schemas');

// All resource routes require JWT authentication
router.use(protect);

router.get('/', getResources);

router.post(
  '/',
  upload.single('file'),
  validate({ body: resourceSchema }),
  createResource
);

router.patch('/:id/approve', restrictTo('admin'), approveResource);

router.delete('/:id', deleteResource);

module.exports = router;
