const express = require('express');
const router = express.Router();
const materialController = require('../controllers/materialController');
const protectAdmin = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Admin stats
router.get('/stats', protectAdmin, materialController.getStats);

// CRUD
router.get('/', materialController.getMaterials);
router.get('/:id', materialController.getMaterialById);
router.post('/', protectAdmin, upload.fields([{ name: 'file', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]), materialController.createMaterial);
router.put('/:id', protectAdmin, upload.fields([{ name: 'file', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]), materialController.updateMaterial);
router.delete('/:id', protectAdmin, materialController.deleteMaterial);

module.exports = router;
