// Example Node.js/Express backend API
// Install: npm install express mongoose cors

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' })); // For base64 images

// MongoDB Schema for Revision Content
const RevisionContentSchema = new mongoose.Schema({
  metadata: {
    examBoard: String,
    subject: String,
    level: String,
    topic: String,
    subtopic: String,
    contentType: String,
    difficulty: String,
    estimatedTime: Number,
  },
  blocks: [{
    id: String,
    type: String, // 'title', 'text', 'section', 'callout', 'code'
    content: String,
    title: String, // For section and callout
    imageUrl: String, // For section
    calloutType: String, // For callout
    language: String, // For code
    filename: String, // For code
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const RevisionContent = mongoose.model('RevisionContent', RevisionContentSchema);

// MongoDB Schema for Questions
const QuestionSetSchema = new mongoose.Schema({
  title: String,
  questions: [{
    id: String,
    question: String,
    answers: [{
      id: String,
      text: String,
      isCorrect: Boolean,
    }],
    explanation: String,
    difficulty: String,
    tags: [String],
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const QuestionSet = mongoose.model('QuestionSet', QuestionSetSchema);

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/revision-notes', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// ============ REVISION CONTENT ENDPOINTS ============

// Save revision content (Admin)
app.post('/api/revision-content', async (req, res) => {
  try {
    const content = new RevisionContent(req.body);
    await content.save();
    res.json({ success: true, id: content._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all revision content (Student - list view)
app.get('/api/revision-content', async (req, res) => {
  try {
    const { subject, topic, difficulty } = req.query;
    
    let query = {};
    if (subject) query['metadata.subject'] = subject;
    if (topic) query['metadata.topic'] = topic;
    if (difficulty) query['metadata.difficulty'] = difficulty;
    
    const contents = await RevisionContent.find(query)
      .select('metadata createdAt')
      .sort({ createdAt: -1 });
    
    res.json(contents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single revision content by ID (Student - view)
app.get('/api/revision-content/:id', async (req, res) => {
  try {
    const content = await RevisionContent.findById(req.params.id);
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }
    res.json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update revision content (Admin)
app.put('/api/revision-content/:id', async (req, res) => {
  try {
    const content = await RevisionContent.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, content });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete revision content (Admin)
app.delete('/api/revision-content/:id', async (req, res) => {
  try {
    await RevisionContent.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ QUESTION SET ENDPOINTS ============

// Save question set (Admin)
app.post('/api/question-sets', async (req, res) => {
  try {
    const questionSet = new QuestionSet(req.body);
    await questionSet.save();
    res.json({ success: true, id: questionSet._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all question sets (Student)
app.get('/api/question-sets', async (req, res) => {
  try {
    const questionSets = await QuestionSet.find()
      .select('title createdAt')
      .sort({ createdAt: -1 });
    res.json(questionSets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single question set (Student)
app.get('/api/question-sets/:id', async (req, res) => {
  try {
    const questionSet = await QuestionSet.findById(req.params.id);
    if (!questionSet) {
      return res.status(404).json({ error: 'Question set not found' });
    }
    res.json(questionSet);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
