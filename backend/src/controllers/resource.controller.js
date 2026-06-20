const Resource = require('../models/resource.model');
const APIError = require('../utils/APIError');
const APIResponse = require('../utils/APIResponse');
const { uploadFile } = require('../services/upload.service');

/**
 * @desc    Get resources with filtering and search
 * @route   GET /api/v1/resources
 * @access  Private
 */
const getResources = async (req, res, next) => {
  try {
    const { search, category, status } = req.query;

    const query = {};

    // Filter by search text
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by category
    if (category && category !== 'All') {
      query.category = category;
    }

    // Admins can see all resources, students can only see approved ones or their own pending submissions
    if (req.user.role === 'admin') {
      if (status) {
        query.status = status;
      }
    } else {
      query.$or = [
        { status: 'approved' },
        { uploadedBy: req.user._id },
      ];
    }

    const resources = await Resource.find(query)
      .populate('uploadedBy', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json(
      new APIResponse(200, resources, 'Resources retrieved successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload study resources (PDF / Images)
 * @route   POST /api/v1/resources
 * @access  Private
 */
const createResource = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;

    if (!req.file) {
      return next(new APIError(400, 'Please upload a file.'));
    }

    // Upload resource file to Cloudinary / local storage
    const fileUrl = await uploadFile(req.file, 'campus_connect/resources', req);

    // Auto-approve resource if uploaded by admin, else pending
    const status = req.user.role === 'admin' ? 'approved' : 'pending';

    const resource = await Resource.create({
      title,
      description,
      category,
      fileUrl,
      uploadedBy: req.user._id,
      status,
    });

    res.status(201).json(
      new APIResponse(201, resource, 'Resource uploaded successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve/Reject resource (Admin only)
 * @route   PATCH /api/v1/resources/:id/approve
 * @access  Private/Admin
 */
const approveResource = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return next(new APIError(400, 'Invalid status selection.'));
    }

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return next(new APIError(404, 'Resource not found.'));
    }

    resource.status = status;
    await resource.save();

    const updatedResource = await Resource.findById(resource._id).populate(
      'uploadedBy',
      'name email profileImage'
    );

    res.status(200).json(
      new APIResponse(200, updatedResource, `Resource status updated to ${status}.`)
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete resource (Admin or resource uploader)
 * @route   DELETE /api/v1/resources/:id
 * @access  Private
 */
const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return next(new APIError(404, 'Resource not found.'));
    }

    // Only creator or admin can delete
    if (req.user.role !== 'admin' && resource.uploadedBy.toString() !== req.user._id.toString()) {
      return next(new APIError(403, 'Unauthorized to delete this resource.'));
    }

    await Resource.deleteOne({ _id: req.params.id });

    res.status(200).json(
      new APIResponse(200, null, 'Resource deleted successfully.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getResources,
  createResource,
  approveResource,
  deleteResource,
};
