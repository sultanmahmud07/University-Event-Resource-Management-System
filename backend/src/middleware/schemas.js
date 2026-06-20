const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'student']).optional(),
});

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const userUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
});

const eventSchema = z.object({
  title: z.string().min(3, 'Event title must be at least 3 characters'),
  description: z.string().min(5, 'Event description must be at least 5 characters'),
  location: z.string().min(2, 'Location is required'),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid date format'),
  organizer: z.string().min(2, 'Organizer name is required'),
});

const resourceSchema = z.object({
  title: z.string().min(3, 'Resource title must be at least 3 characters'),
  description: z.string().min(5, 'Resource description must be at least 5 characters'),
  category: z.enum(['PDF Notes', 'Images', 'Syllabus', 'Reference Books', 'Past Papers', 'Other']).default('PDF Notes'),
});

const assignmentSchema = z.object({
  title: z.string().min(3, 'Assignment title must be at least 3 characters'),
});

const feedbackSchema = z.object({
  rating: z.preprocess(
    (val) => parseInt(val, 10),
    z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5')
  ),
  message: z.string().min(3, 'Message must be at least 3 characters'),
});

const feedbackUpdateSchema = z.object({
  rating: z.preprocess(
    (val) => (val !== undefined ? parseInt(val, 10) : undefined),
    z.number().int().min(1).max(5).optional()
  ),
  message: z.string().min(3).optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  userUpdateSchema,
  eventSchema,
  resourceSchema,
  assignmentSchema,
  feedbackSchema,
  feedbackUpdateSchema,
};
