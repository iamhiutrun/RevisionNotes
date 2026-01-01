const RevisionContent = require('../models/RevisionContent');

// @desc    Get all revision content with optional filters
// @route   GET /api/revision-content
// @access  Public
exports.getAllContent = async (req, res) => {
  try {
    const { subject, topic, difficulty, limit = 50, page = 1 } = req.query;

    const query = {};
    if (subject) query['metadata.subject'] = subject;
    if (topic) query['metadata.topic'] = new RegExp(topic, 'i');
    if (difficulty) query['metadata.difficulty'] = difficulty;

    const contents = await RevisionContent.find(query)
      .select('metadata createdAt updatedAt')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await RevisionContent.countDocuments(query);

    res.json({
      success: true,
      count: contents.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: contents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single revision content by ID
// @route   GET /api/revision-content/:id
// @access  Public
exports.getContentById = async (req, res) => {
  try {
    const content = await RevisionContent.findById(req.params.id);

    if (!content) {
      return res.status(404).json({
        success: false,
        error: 'Content not found',
      });
    }

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create new revision content
// @route   POST /api/revision-content
// @access  Private (Admin)
exports.createContent = async (req, res) => {
  try {
    const content = await RevisionContent.create(req.body);

    res.status(201).json({
      success: true,
      data: content,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update revision content
// @route   PUT /api/revision-content/:id
// @access  Private (Admin)
exports.updateContent = async (req, res) => {
  try {
    const content = await RevisionContent.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!content) {
      return res.status(404).json({
        success: false,
        error: 'Content not found',
      });
    }

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete revision content
// @route   DELETE /api/revision-content/:id
// @access  Private (Admin)
exports.deleteContent = async (req, res) => {
  try {
    const content = await RevisionContent.findByIdAndDelete(req.params.id);

    if (!content) {
      return res.status(404).json({
        success: false,
        error: 'Content not found',
      });
    }

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
