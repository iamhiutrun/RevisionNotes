const mongoose = require('mongoose');

const contentBlockSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['text', 'heading', 'code', 'callout', 'list', 'section'],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  title: String,
  language: String,
  filename: String,
  imageUrl: String,
  imagePosition: {
    type: String,
    enum: ['left', 'right', 'top', 'bottom', 'none'],
    default: 'top'
  },
  calloutType: {
    type: String,
    enum: ['info', 'warning', 'tip', 'definition', 'Exam Tip', 'Key Definition', 'Warning', 'example'],
  },
  listType: {
    type: String,
    enum: ['bullet', 'numbered'],
  },
  order: {
    type: Number,
    required: true,
  },
}, { _id: true });

// Subsection schema (nested within sections)
const subsectionSchema = new mongoose.Schema({
  number: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  blocks: [contentBlockSchema],
  learningObjectives: [String],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  },
  estimatedTime: {
    type: Number,
    default: 15,
  },
  tags: [String],
  order: {
    type: Number,
    required: true,
  },
}, { timestamps: true });

const sectionSchema = new mongoose.Schema({
  number: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  blocks: [contentBlockSchema],
  learningObjectives: [String],
  subsections: [subsectionSchema],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  },
  estimatedTime: {
    type: Number,
    default: 15,
  },
  tags: [String],
  order: {
    type: Number,
    required: true,
  },
}, { timestamps: true });

const unitSchema = new mongoose.Schema({
  number: {
    type: Number,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    required: true,
  },
  sections: [sectionSchema],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  order: {
    type: Number,
    required: true,
  },
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
  },
  program: {
    type: String,
    required: [true, 'Program is required'],
    enum: ['CAMBRIDGE', 'EDEXCEL','AP', 'IB'],
  },
  level: {
    type: String,
    required: [true, 'Level is required'],
    enum: ['IGCSE', 'GCSE', 'O Level', 'AS Level', 'A Level', 'AP', 'IB'],
  },
  examCode: {
    type: String,
    required: [true, 'Exam code is required'],
  },
  examBoard: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  visibility: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft',
  },
  units: [unitSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, { timestamps: true });

// Virtual for total units
courseSchema.virtual('totalUnits').get(function() {
  return this.units.length;
});

// Virtual for total sections
courseSchema.virtual('totalSections').get(function() {
  return this.units.reduce((total, unit) => total + unit.sections.length, 0);
});

module.exports = mongoose.model('Course', courseSchema);
