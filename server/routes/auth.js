const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  const header = req.header('Authorization') || '';
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ msg: 'No token, auth denied' });
  }

  const token = header.replace("Bearer ", "");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ msg: 'Invalid token' });
    req.user = user;
    next();
  } catch (err) {
    console.error("JWT Verify error:", err.message);
    return res.status(401).json({ msg: 'Token invalid' });
  }
};

module.exports = auth;
