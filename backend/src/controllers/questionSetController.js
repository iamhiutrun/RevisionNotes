const QuestionSet = require('../models/QuestionSet');

// Helper function to calculate overall difficulty from questions
const calculateOverallDifficulty = (questions) => {
  if (!questions || questions.length === 0) return 'Medium';
  
  const difficultyCounts = { easy: 0, medium: 0, hard: 0 };
  questions.forEach(q => {
    if (q.difficulty) {
      difficultyCounts[q.difficulty] = (difficultyCounts[q.difficulty] || 0) + 1;
    }
  });
  
  // Return the most common difficulty, or Medium if tied
  const max = Math.max(difficultyCounts.easy, difficultyCounts.medium, difficultyCounts.hard);
  if (difficultyCounts.hard === max) return 'Hard';
  if (difficultyCounts.easy === max) return 'Easy';
  return 'Medium';
};

// Helper function to aggregate unique topics from question tags
const aggregateTopics = (questions) => {
  if (!questions || questions.length === 0) return [];
  
  const topicsSet = new Set();
  questions.forEach(q => {
    if (q.tags && Array.isArray(q.tags)) {
      q.tags.forEach(tag => topicsSet.add(tag));
    }
  });
  
  return Array.from(topicsSet);
};

// Helper function to transform question set for student view
const transformForStudent = (questionSet) => {
  const overallDifficulty = calculateOverallDifficulty(questionSet.questions);
  const topics = aggregateTopics(questionSet.questions);
  
  return {
    _id: questionSet._id,
    title: questionSet.title,
    description: questionSet.description || '',
    course: questionSet.course || '',
    program: questionSet.program || [],
    difficulty: overallDifficulty, // 'Easy', 'Medium', or 'Hard'
    topics: topics,
    questions: questionSet.questions || [],
    status: questionSet.status || 'draft',
    createdAt: questionSet.createdAt,
    updatedAt: questionSet.updatedAt,
  };
};

// @desc    Get all question sets
// @route   GET /api/question-sets
// @access  Public
exports.getAllQuestionSets = async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;

    const questionSets = await QuestionSet.find()
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await QuestionSet.countDocuments();

    // Transform data for student view
    const transformedData = questionSets.map(transformForStudent);

    res.json({
      success: true,
      count: transformedData.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: transformedData,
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

    // Transform data for student view
    const transformedData = transformForStudent(questionSet);

    res.json({
      success: true,
      data: transformedData,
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
