const QuestionSet = require('../models/QuestionSet');

// @desc    Get all question sets
// @route   GET /api/question-sets
// @access  Public
exports.getAllQuestionSets = async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;

    const questionSets = await QuestionSet.find()
      .select('title createdAt updatedAt')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await QuestionSet.countDocuments();

    res.json({
      success: true,
      count: questionSets.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: questionSets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single question set by ID
// @route   GET /api/question-sets/:id
// @access  Public
exports.getQuestionSetById = async (req, res) => {
  try {
    const questionSet = await QuestionSet.findById(req.params.id);

    if (!questionSet) {
      return res.status(404).json({
        success: false,
        error: 'Question set not found',
      });
    }

    res.json({
      success: true,
      data: questionSet,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create new question set
// @route   POST /api/question-sets
// @access  Private (Admin)
exports.createQuestionSet = async (req, res) => {
  try {
    const questionSet = await QuestionSet.create(req.body);

    res.status(201).json({
      success: true,
      data: questionSet,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update question set
// @route   PUT /api/question-sets/:id
// @access  Private (Admin)
exports.updateQuestionSet = async (req, res) => {
  try {
    const questionSet = await QuestionSet.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!questionSet) {
      return res.status(404).json({
        success: false,
        error: 'Question set not found',
      });
    }

    res.json({
      success: true,
      data: questionSet,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete question set
// @route   DELETE /api/question-sets/:id
// @access  Private (Admin)
exports.deleteQuestionSet = async (req, res) => {
  try {
    const questionSet = await QuestionSet.findByIdAndDelete(req.params.id);

    if (!questionSet) {
      return res.status(404).json({
        success: false,
        error: 'Question set not found',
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
