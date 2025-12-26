const express = require('express');
const router = express.Router();
const Course = require('../models/Course');

// Middleware to verify token (you can import from auth.js or duplicate here)
const jwt = require('jsonwebtoken');
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// GET all courses
router.get('/', verifyToken, async (req, res) => {
  try {
    const { examBoard, level, status, search } = req.query;
    
    let query = {};
    
    if (examBoard && examBoard !== 'all') {
      query.examBoard = examBoard;
    }
    
    if (level && level !== 'all') {
      query.level = level;
    }
    
    if (status && status !== 'all') {
      query.visibility = status;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { examCode: { $regex: search, $options: 'i' } },
      ];
    }
    
    const courses = await Course.find(query)
      .select('-units.sections.blocks') // Exclude blocks for performance
      .sort({ createdAt: -1 });
    
    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET single course by ID
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json(course);
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST create new course
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, program, level, examCode, examBoard, description, visibility } = req.body;
    
    // Validation
    if (!title || !program || !level || !examCode || !examBoard) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const course = new Course({
      title,
      program,
      level,
      examCode,
      examBoard,
      description: description || '',
      visibility: visibility || 'draft',
      units: [],
      createdBy: req.userId,
    });
    
    await course.save();
    
    res.status(201).json(course);
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT update course
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { title, program, level, examCode, examBoard, description, visibility } = req.body;
    
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Update fields
    if (title) course.title = title;
    if (program) course.program = program;
    if (level) course.level = level;
    if (examCode) course.examCode = examCode;
    if (examBoard) course.examBoard = examBoard;
    if (description !== undefined) course.description = description;
    if (visibility) course.visibility = visibility;
    
    await course.save();
    
    res.json(course);
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE course
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    await course.deleteOne();
    
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== UNIT ROUTES =====

// POST add unit to course
router.post('/:courseId/units', verifyToken, async (req, res) => {
  try {
    const { number, title, code } = req.body;
    
    if (!number || !title || !code) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const newUnit = {
      number,
      title,
      code,
      sections: [],
      status: 'draft',
      order: course.units.length,
    };
    
    course.units.push(newUnit);
    await course.save();
    
    res.status(201).json(course);
  } catch (error) {
    console.error('Error creating unit:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT update unit
router.put('/:courseId/units/:unitId', verifyToken, async (req, res) => {
  try {
    const { number, title, code, status } = req.body;
    
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const unit = course.units.id(req.params.unitId);
    
    if (!unit) {
      return res.status(404).json({ message: 'Unit not found' });
    }
    
    if (number !== undefined) unit.number = number;
    if (title) unit.title = title;
    if (code) unit.code = code;
    if (status) unit.status = status;
    
    await course.save();
    
    res.json(course);
  } catch (error) {
    console.error('Error updating unit:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE unit
router.delete('/:courseId/units/:unitId', verifyToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    course.units.id(req.params.unitId).deleteOne();
    await course.save();
    
    res.json({ message: 'Unit deleted successfully', course });
  } catch (error) {
    console.error('Error deleting unit:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== SECTION ROUTES =====

// POST add section to unit
router.post('/:courseId/units/:unitId/sections', verifyToken, async (req, res) => {
  try {
    const { number, title } = req.body;
    
    if (!number || !title) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const unit = course.units.id(req.params.unitId);
    
    if (!unit) {
      return res.status(404).json({ message: 'Unit not found' });
    }
    
    const newSection = {
      number,
      title,
      status: 'draft',
      blocks: [],
      learningObjectives: [],
      difficulty: 'beginner',
      estimatedTime: 15,
      tags: [],
      order: unit.sections.length,
    };
    
    unit.sections.push(newSection);
    await course.save();
    
    res.status(201).json(course);
  } catch (error) {
    console.error('Error creating section:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT update section
router.put('/:courseId/units/:unitId/sections/:sectionId', verifyToken, async (req, res) => {
  try {
    const { number, title, status, blocks, learningObjectives, difficulty, estimatedTime, tags } = req.body;
    
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const unit = course.units.id(req.params.unitId);
    
    if (!unit) {
      return res.status(404).json({ message: 'Unit not found' });
    }
    
    const section = unit.sections.id(req.params.sectionId);
    
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }
    
    if (number) section.number = number;
    if (title) section.title = title;
    if (status) section.status = status;
    if (blocks) section.blocks = blocks;
    if (learningObjectives) section.learningObjectives = learningObjectives;
    if (difficulty) section.difficulty = difficulty;
    if (estimatedTime !== undefined) section.estimatedTime = estimatedTime;
    if (tags) section.tags = tags;
    
    await course.save();
    
    res.json(course);
  } catch (error) {
    console.error('Error updating section:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET single section
router.get('/:courseId/units/:unitId/sections/:sectionId', verifyToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const unit = course.units.id(req.params.unitId);
    
    if (!unit) {
      return res.status(404).json({ message: 'Unit not found' });
    }
    
    const section = unit.sections.id(req.params.sectionId);
    
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }
    
    res.json({
      course: {
        id: course._id,
        title: course.title,
      },
      unit: {
        id: unit._id,
        title: unit.title,
      },
      section,
    });
  } catch (error) {
    console.error('Error fetching section:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE section
router.delete('/:courseId/units/:unitId/sections/:sectionId', verifyToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const unit = course.units.id(req.params.unitId);
    
    if (!unit) {
      return res.status(404).json({ message: 'Unit not found' });
    }
    
    unit.sections.id(req.params.sectionId).deleteOne();
    await course.save();
    
    res.json({ message: 'Section deleted successfully', course });
  } catch (error) {
    console.error('Error deleting section:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
