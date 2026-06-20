const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Resource description is required'],
    },
    fileUrl: {
      type: String,
      required: [true, 'File upload is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['PDF Notes', 'Images', 'Syllabus', 'Reference Books', 'Past Papers', 'Other'],
      default: 'PDF Notes',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved', // Defaulting to approved to make it simpler, but allowing admin overrides
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Resource', resourceSchema);
