const mongoose = require('mongoose');

const downloadHistorySchema = new mongoose.Schema({
  materialId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Material',
    required: true
  },
  downloadedAt: {
    type: Date,
    default: Date.now
  },
  ip: {
    type: String,
    default: 'Unknown'
  }
}, { timestamps: true });

module.exports = mongoose.model('DownloadHistory', downloadHistorySchema);
