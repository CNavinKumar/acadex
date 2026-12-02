const Settings = require('../models/Settings');
const adminConfig = require('../config/admin');

// Helper to get or create defaults
const getOrCreateSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({
      websiteName: 'Acadex',
      logoUrl: '',
      downloadPassword: 'student123'
    });
  }
  return settings;
};

exports.getSettings = async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    const token = req.headers['x-admin-token'];
    
    // If admin is requesting, return everything including password
    if (token && token === adminConfig.adminToken) {
      return res.json({ success: true, data: settings });
    }
    
    // Otherwise, return safe public settings
    return res.json({
      success: true,
      data: {
        websiteName: settings.websiteName,
        logoUrl: settings.logoUrl
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { websiteName, logoUrl, downloadPassword } = req.body;
    let settings = await getOrCreateSettings();

    if (websiteName !== undefined) settings.websiteName = websiteName;
    if (logoUrl !== undefined) settings.logoUrl = logoUrl;
    if (downloadPassword !== undefined) settings.downloadPassword = downloadPassword;

    await settings.save();
    return res.json({ success: true, message: 'Settings updated successfully', data: settings });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
