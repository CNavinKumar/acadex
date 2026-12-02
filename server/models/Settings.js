const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  websiteName: {
    type: String,
    default: 'Acadex'
  },
  logoUrl: {
    type: String,
    default: ''
  },
  downloadPassword: {
    type: String,
    default: 'student123'
  }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
