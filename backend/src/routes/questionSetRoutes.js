const express = require('express');
const router = express.Router();
const {
  getAllQuestionSets,
  getQuestionSetById,
  createQuestionSet,
  updateQuestionSet,
  deleteQuestionSet,
} = require('../controllers/questionSetController');

// Public routes
router.get('/', getAllQuestionSets);
router.get('/:id', getQuestionSetById);

// Admin routes (add authentication middleware here when ready)
router.post('/', createQuestionSet);
router.put('/:id', updateQuestionSet);
router.delete('/:id', deleteQuestionSet);

module.exports = router;
