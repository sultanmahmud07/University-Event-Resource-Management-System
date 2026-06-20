const Assignment = require('../models/assignment.model');
const APIError = require('../utils/APIError');
const APIResponse = require('../utils/APIResponse');
const { uploadFile } = require('../services/upload.service');

/**
 * @desc    Get assignments list (Student: own submissions, Admin: all submissions)
 * @route   GET /api/v1/assignments
 * @access  Private
 */
const getAssignments = async (req, res, next) => {
  try {
    const query = {};

    // Filter by studentId if role is student
    if (req.user.role === 'student') {
      query.studentId = req.user._id;
    }

    const assignments = await Assignment.find(query)
      .populate('studentId', 'name email profileImage')
      .sort({ submittedAt: -1 });

    res.status(200).json(
      new APIResponse(200, assignments, 'Assignments retrieved successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit a new assignment PDF
 * @route   POST /api/v1/assignments
 * @access  Private/Student
 */
const createAssignment = async (req, res, next) => {
  try {
    const { title } = req.body;

    if (!req.file) {
      return next(new APIError(400, 'Please upload an assignment document (PDF).'));
    }

    // Upload PDF file to Cloudinary / local storage
    const fileUrl = await uploadFile(req.file, 'campus_connect/assignments', req);

    const assignment = await Assignment.create({
      title,
      studentId: req.user._id,
      fileUrl,
      status: 'pending',
    });

    res.status(201).json(
      new APIResponse(201, assignment, 'Assignment submitted successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Grade / review student assignment submission (Admin only)
 * @route   PATCH /api/v1/assignments/:id/grade
 * @access  Private/Admin
 */
const gradeAssignment = async (req, res, next) => {
  try {
    const { status, grade, feedback } = req.body;

    if (!['pending', 'graded', 'rejected'].includes(status)) {
      return next(new APIError(400, 'Invalid status selection.'));
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return next(new APIError(404, 'Assignment not found.'));
    }

    if (status) assignment.status = status;
    if (grade !== undefined) assignment.grade = grade;
    if (feedback !== undefined) assignment.feedback = feedback;

    await assignment.save();

    const updatedAssignment = await Assignment.findById(assignment._id).populate(
      'studentId',
      'name email profileImage'
    );

    res.status(200).json(
      new APIResponse(200, updatedAssignment, 'Assignment graded successfully.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAssignments,
  createAssignment,
  gradeAssignment,
};
