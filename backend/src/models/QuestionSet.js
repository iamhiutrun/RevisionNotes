const mongoose = require('mongoose');

const QuestionSetSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  course: {
    type: String,
    default: '',
  },
  program: {
    type: [String],
    default: [],
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft',
  },
  questions: [
    {
      id: {
        type: String,
        required: true,
      },
      question: {
        type: String,
        required: true,
      },
      type: {
        type: String,
        enum: ['mcq', 'code-output', 'short-answer'],
        default: 'mcq',
      },
      codeBlock: {
        type: String,
        default: '',
      },
      codeLanguage: {
        type: String,
        default: 'java',
      },
      answers: [
        {
          id: String,
          text: String,
          isCorrect: Boolean,
        },
      ],
      explanation: {
        type: String,
        default: '',
      },
      difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium',
      },
      tags: {
        type: [String],
        default: [],
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

QuestionSetSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('QuestionSet', QuestionSetSchema);
