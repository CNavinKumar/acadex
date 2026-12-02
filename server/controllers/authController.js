const adminConfig = require('../config/admin');

exports.login = (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Please provide both username and password' });
  }

  if (username === adminConfig.username && password === adminConfig.password) {
    return res.json({
      success: true,
      message: 'Login successful',
      token: adminConfig.adminToken
    });
  } else {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
};
