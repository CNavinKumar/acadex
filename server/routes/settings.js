const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const protectAdmin = require('../middleware/authMiddleware');

router.get('/', settingsController.getSettings);
router.put('/', protectAdmin, settingsController.updateSettings);

module.exports = router;
