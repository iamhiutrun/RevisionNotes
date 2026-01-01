const mongoose = require('mongoose');

const QuestionSetSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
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
      answers: [
        {
          id: String,
          text: String,
          isCorrect: Boolean,
        },
      ],
      explanation: String,
      difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium',
      },
      tags: [String],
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
