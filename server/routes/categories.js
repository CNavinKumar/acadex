const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const protectAdmin = require('../middleware/authMiddleware');

router.get('/', categoryController.getCategories);
router.post('/', protectAdmin, categoryController.createCategory);
router.put('/:id', protectAdmin, categoryController.updateCategory);
router.delete('/:id', protectAdmin, categoryController.deleteCategory);

module.exports = router;
