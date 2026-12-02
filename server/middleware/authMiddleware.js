const adminConfig = require('../config/admin');

const protectAdmin = (req, res, next) => {
  const token = req.headers['x-admin-token'];

  if (!token || token !== adminConfig.adminToken) {
    return res.status(401).json({ message: 'Unauthorized staff access. Invalid or missing token.' });
  }

  next();
};

module.exports = protectAdmin;
