const Feedback = require('../models/feedback.model');
const APIError = require('../utils/APIError');
const APIResponse = require('../utils/APIResponse');

/**
 * @desc    Get all feedbacks
 * @route   GET /api/v1/feedbacks
 * @access  Private
 */
const getFeedbacks = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find({})
      .populate('userId', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json(
      new APIResponse(200, feedbacks, 'Feedbacks retrieved successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit a new feedback rating and message
 * @route   POST /api/v1/feedbacks
 * @access  Private
 */
const createFeedback = async (req, res, next) => {
  try {
    const { rating, message } = req.body;

    const feedback = await Feedback.create({
      userId: req.user._id,
      rating,
      message,
    });

    const populatedFeedback = await Feedback.findById(feedback._id).populate(
      'userId',
      'name email profileImage'
    );

    res.status(201).json(
      new APIResponse(201, populatedFeedback, 'Feedback submitted successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update feedback (Uploader only)
 * @route   PATCH /api/v1/feedbacks/:id
 * @access  Private
 */
const updateFeedback = async (req, res, next) => {
  try {
    const { rating, message } = req.body;
    let feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return next(new APIError(404, 'Feedback not found.'));
    }

    // Only owner can update feedback
    if (feedback.userId.toString() !== req.user._id.toString()) {
      return next(new APIError(403, 'Unauthorized to update this feedback.'));
    }

    if (rating !== undefined) feedback.rating = rating;
    if (message !== undefined) feedback.message = message;

    await feedback.save();

    const populatedFeedback = await Feedback.findById(feedback._id).populate(
      'userId',
      'name email profileImage'
    );

    res.status(200).json(
      new APIResponse(200, populatedFeedback, 'Feedback updated successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete feedback (Owner or Admin)
 * @route   DELETE /api/v1/feedbacks/:id
 * @access  Private
 */
const deleteFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return next(new APIError(404, 'Feedback not found.'));
    }

    // Owner or admin can delete
    if (req.user.role !== 'admin' && feedback.userId.toString() !== req.user._id.toString()) {
      return next(new APIError(403, 'Unauthorized to delete this feedback.'));
    }

    await Feedback.deleteOne({ _id: req.params.id });

    res.status(200).json(
      new APIResponse(200, null, 'Feedback deleted successfully.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFeedbacks,
  createFeedback,
  updateFeedback,
  deleteFeedback,
};
