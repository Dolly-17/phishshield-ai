const jwt = require('jsonwebtoken');

// 1. Strict Guard: Blocks access if no valid token
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access denied. Please log in first.' 
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired session. Please log in again.' 
    });
  }
};

// 2. Optional Guard: Reads user ID if token is provided, but does NOT block if missing
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (err) {
      // Ignore token errors for guest scans
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
};

module.exports = { authMiddleware, optionalAuth };