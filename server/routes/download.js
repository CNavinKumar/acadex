const express = require('express');
const router = express.Router();
const Material = require('../models/Material');
const Settings = require('../models/Settings');
const DownloadHistory = require('../models/DownloadHistory');
const path = require('path');
const fs = require('fs');

// Verify download password
router.post('/verify', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required' });
    }

    const settings = await Settings.findOne();
    const correctPassword = settings ? settings.downloadPassword : 'student123';

    if (password === correctPassword) {
      return res.json({ success: true, message: 'Password verified successfully' });
    } else {
      return res.status(401).json({ success: false, message: 'Incorrect Password' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Download study material by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.query;

    if (!password) {
      return res.status(400).send('Download password is required');
    }

    const settings = await Settings.findOne();
    const correctPassword = settings ? settings.downloadPassword : 'student123';

    if (password !== correctPassword) {
      return res.status(401).send('Incorrect Download Password');
    }

    const material = await Material.findById(id);
    if (!material) {
      return res.status(404).send('Material not found');
    }

    const filePath = path.join(__dirname, '..', material.fileUrl);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('File not found on server');
    }

    // Log the download history
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';
    await DownloadHistory.create({
      materialId: material._id,
      ip: ip.replace('::ffff:', '') // Format standard IPv4 address
    });

    // Increment downloadsCount on the Material
    material.downloadsCount = (material.downloadsCount || 0) + 1;
    await material.save();

    // Stream download file back to the browser
    return res.download(filePath, material.fileName);
  } catch (error) {
    return res.status(500).send(error.message);
  }
});

module.exports = router;
