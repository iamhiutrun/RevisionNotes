const express = require('express');
const router = express.Router();
const {
  getAllContent,
  getContentById,
  createContent,
  updateContent,
  deleteContent,
} = require('../controllers/revisionContentController');

// Public routes
router.get('/', getAllContent);
router.get('/:id', getContentById);

// Admin routes (add authentication middleware here when ready)
router.post('/', createContent);
router.put('/:id', updateContent);
router.delete('/:id', deleteContent);

module.exports = router;
