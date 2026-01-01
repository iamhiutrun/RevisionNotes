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

// GET all courses (public access for published courses)
router.get('/', async (req, res) => {
  try {
    const { examBoard, level, status, search } = req.query;
    
    let query = {};
    
    // Only allow public access to published courses unless authenticated
    const token = req.headers.authorization?.split(' ')[1];
    let isAuthenticated = false;
    
    if (token) {
      try {
        jwt.verify(token, process.env.JWT_SECRET);
        isAuthenticated = true;
      } catch (error) {
        // Token invalid, continue as public
      }
    }
    
    // If not authenticated, only show published courses
    if (!isAuthenticated) {
      query.visibility = 'published';
    }
    
    if (examBoard && examBoard !== 'all') {
      query.examBoard = examBoard;
    }
    
    if (level && level !== 'all') {
      query.level = level;
    }
    
    if (status && status !== 'all' && isAuthenticated) {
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
    
    res.json({ success: true, data: courses });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET single course by ID (public access for published courses)
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check authentication
    const token = req.headers.authorization?.split(' ')[1];
    let isAuthenticated = false;
    
    if (token) {
      try {
        jwt.verify(token, process.env.JWT_SECRET);
        isAuthenticated = true;
      } catch (error) {
        // Token invalid, continue as public
      }
    }
    
    // If not authenticated, only allow access to published courses
    if (!isAuthenticated && course.visibility !== 'published') {
      return res.status(403).json({ message: 'Access denied. Course not published.' });
    }
    
    res.json({ success: true, data: course });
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
    if (!title || !program || !level || !examCode) {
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
    const { title, program, level, examCode, examBoard, description, visibility, status } = req.body;
    
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    console.log('Updating course with data:', req.body);
    if (title) course.title = title;
    if (program) course.program = program;
    if (level) course.level = level;
    if (examCode) course.examCode = examCode;
    if (examBoard) course.examBoard = examBoard;
    if (description !== undefined) course.description = description;
    if (status) course.visibility = status;
    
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

// POST add unit or section to course (unified endpoint)
router.post('/:courseId/units', verifyToken, async (req, res) => {
  try {
    const { title, status, description, parentId, blocks, learningObjectives } = req.body;
    
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }
    
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // If parentId is provided, create a section or subsection under the parent
    if (parentId) {
      // First, try to find the parent as a unit
      let unit = course.units.id(parentId);
      
      if (unit) {
        // Parent is a unit, create a section
        const newSection = {
          number: `${unit.sections.length + 1}`,
          title,
          status: status || 'draft',
          blocks: blocks || [],
          learningObjectives: learningObjectives || [],
          difficulty: 'beginner',
          estimatedTime: 15,
          tags: [],
          order: unit.sections.length,
          subsections: [],
        };
        
        unit.sections.push(newSection);
        await course.save();
        
        return res.status(201).json({ success: true, data: course });
      }
      
      // Parent is not a unit, try to find it as a section
      for (const unit of course.units) {
        const section = unit.sections.id(parentId);
        if (section) {
          // Parent is a section, create a subsection
          const newSubsection = {
            number: `${section.subsections ? section.subsections.length + 1 : 1}`,
            title,
            status: status || 'draft',
            blocks: blocks || [],
            learningObjectives: learningObjectives || [],
            difficulty: 'beginner',
            estimatedTime: 15,
            tags: [],
            order: section.subsections ? section.subsections.length : 0,
          };
          
          if (!section.subsections) {
            section.subsections = [];
          }
          
          section.subsections.push(newSubsection);
          await course.save();
          
          return res.status(201).json({ success: true, data: course });
        }
      }
      
      // Parent not found
      return res.status(404).json({ message: 'Parent unit or section not found' });
    } else {
      // Create a new unit
      const newUnit = {
        number: course.units.length + 1,
        title,
        code: `U${course.units.length + 1}`,
        sections: [],
        status: status || 'draft',
        order: course.units.length,
      };
      
      course.units.push(newUnit);
      await course.save();
      
      res.status(201).json({ success: true, data: course });
    }
  } catch (error) {
    console.error('Error creating unit/section/subsection:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT update unit
router.put('/:courseId/units/:unitId', verifyToken, async (req, res) => {
  try {
    const { number, title, code, status, description } = req.body;
    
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
    
    res.json({ success: true, data: course });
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
    
    res.json({ success: true, message: 'Unit deleted successfully', data: course });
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
    
    res.status(201).json({ success: true, data: course });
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
    
    res.json({ success: true, data: course });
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
    
    res.json({ success: true, message: 'Section deleted successfully', data: course });
  } catch (error) {
    console.error('Error deleting section:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== SUBSECTION ROUTES =====

// PUT update subsection
router.put('/:courseId/subsections/:subsectionId', verifyToken, async (req, res) => {
  try {
    const { title, status, description, blocks, learningObjectives, difficulty, estimatedTime, tags } = req.body;
    
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Find the subsection in the nested structure
    let subsection = null;
    let parentSection = null;
    let parentUnit = null;
    
    for (const unit of course.units) {
      for (const section of unit.sections || []) {
        const found = (section.subsections || []).find(sub => sub._id.toString() === req.params.subsectionId);
        if (found) {
          subsection = found;
          parentSection = section;
          parentUnit = unit;
          break;
        }
      }
      if (subsection) break;
    }
    
    if (!subsection) {
      return res.status(404).json({ message: 'Subsection not found' });
    }
    
    if (title) subsection.title = title;
    if (status) subsection.status = status;
    if (blocks) subsection.blocks = blocks;
    if (learningObjectives) subsection.learningObjectives = learningObjectives;
    if (difficulty) subsection.difficulty = difficulty;
    if (estimatedTime !== undefined) subsection.estimatedTime = estimatedTime;
    if (tags) subsection.tags = tags;
    
    await course.save();
    
    res.json({ success: true, data: course });
  } catch (error) {
    console.error('Error updating subsection:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE subsection
router.delete('/:courseId/subsections/:subsectionId', verifyToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Find and delete the subsection in the nested structure
    let found = false;
    
    for (const unit of course.units) {
      for (const section of unit.sections || []) {
        const subsectionIndex = (section.subsections || []).findIndex(
          sub => sub._id.toString() === req.params.subsectionId
        );
        if (subsectionIndex !== -1) {
          section.subsections.splice(subsectionIndex, 1);
          found = true;
          break;
        }
      }
      if (found) break;
    }
    
    if (!found) {
      return res.status(404).json({ message: 'Subsection not found' });
    }
    
    await course.save();
    
    res.json({ success: true, message: 'Subsection deleted successfully', data: course });
  } catch (error) {
    console.error('Error deleting subsection:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
