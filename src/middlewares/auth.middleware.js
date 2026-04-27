const { verifyToken } = require('../utils/jwt');
const { User } = require('../models/User.model');

function requireAuth() {
  return async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const token = header.slice(7);
    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.sub);
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }
      req.user = { id: user._id.toString(), role: user.role, email: user.email, name: user.name };
      next();
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
  };
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
