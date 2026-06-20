const Event = require('../models/event.model');
const APIError = require('../utils/APIError');
const APIResponse = require('../utils/APIResponse');
const { uploadFile } = require('../services/upload.service');

/**
 * @desc    Get all events (Search, Filter, Sort, Pagination)
 * @route   GET /api/v1/events
 * @access  Public
 */
const getEvents = async (req, res, next) => {
  try {
    const { search, location, sort, page = 1, limit = 10 } = req.query;
    
    // Construct Query Filters
    const query = {};
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Sorting
    let sortOptions = { date: 1 }; // Default: upcoming first
    if (sort === 'desc') {
      sortOptions = { date: -1 };
    } else if (sort === 'createdAt') {
      sortOptions = { createdAt: -1 };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const totalCount = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('createdBy', 'name email profileImage')
      .populate('registeredStudents', 'name email profileImage')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json(
      new APIResponse(
        200,
        {
          events,
          pagination: {
            total: totalCount,
            page: parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(totalCount / limit),
          },
        },
        'Events retrieved successfully.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new event
 * @route   POST /api/v1/events
 * @access  Private/Admin
 */
const createEvent = async (req, res, next) => {
  try {
    const { title, description, location, date, organizer } = req.body;
    
    let imageUrl = '';
    
    // Banner Upload to Cloudinary / Local storage
    if (req.file) {
      imageUrl = await uploadFile(req.file, 'campus_connect/events', req);
    }

    const event = await Event.create({
      title,
      description,
      location,
      date,
      organizer,
      image: imageUrl,
      createdBy: req.user._id,
    });

    res.status(201).json(
      new APIResponse(201, event, 'Event created successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an event
 * @route   PATCH /api/v1/events/:id
 * @access  Private/Admin
 */
const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);
    
    if (!event) {
      return next(new APIError(404, 'Event not found.'));
    }

    const { title, description, location, date, organizer } = req.body;
    
    if (title) event.title = title;
    if (description) event.description = description;
    if (location) event.location = location;
    if (date) event.date = date;
    if (organizer) event.organizer = organizer;

    // Handle new banner image upload
    if (req.file) {
      const imageUrl = await uploadFile(req.file, 'campus_connect/events', req);
      event.image = imageUrl;
    }

    await event.save();

    res.status(200).json(
      new APIResponse(200, event, 'Event updated successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an event
 * @route   DELETE /api/v1/events/:id
 * @access  Private/Admin
 */
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(new APIError(404, 'Event not found.'));
    }

    await Event.deleteOne({ _id: req.params.id });

    res.status(200).json(
      new APIResponse(200, null, 'Event deleted successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle student registration for an event
 * @route   POST /api/v1/events/:id/register
 * @access  Private
 */
const toggleEventRegistration = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(new APIError(404, 'Event not found.'));
    }

    const userId = req.user._id;
    const isRegistered = event.registeredStudents.includes(userId);

    let message = '';
    if (isRegistered) {
      // Unregister
      event.registeredStudents = event.registeredStudents.filter(
        (id) => id.toString() !== userId.toString()
      );
      message = 'Withdrawn from event successfully.';
    } else {
      // Register
      event.registeredStudents.push(userId);
      message = 'Registered for event successfully.';
    }

    await event.save();
    
    // Fetch updated list populated
    const updatedEvent = await Event.findById(event._id)
      .populate('createdBy', 'name email profileImage')
      .populate('registeredStudents', 'name email profileImage');

    res.status(200).json(
      new APIResponse(200, updatedEvent, message)
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleEventRegistration,
};
