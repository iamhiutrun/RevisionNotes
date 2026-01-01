const mongoose = require('mongoose');

const RevisionContentSchema = new mongoose.Schema({
  metadata: {
    examBoard: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
      index: true,
    },
    level: {
      type: String,
      required: true,
    },
    topic: {
      type: String,
      required: true,
      index: true,
    },
    subtopic: String,
    contentType: String,
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
      index: true,
    },
    estimatedTime: {
      type: Number,
      default: 10,
    },
  },
  blocks: [
    {
      id: {
        type: String,
        required: true,
      },
      type: {
        type: String,
        required: true,
        enum: ['title', 'text', 'section', 'callout', 'code'],
      },
      content: {
        type: String,
        required: true,
      },
      title: String,
      imageUrl: String,
      calloutType: {
        type: String,
        enum: ['Key Definition', 'Tip', 'Warning'],
      },
      language: String,
      filename: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt timestamp before saving
RevisionContentSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('RevisionContent', RevisionContentSchema);
