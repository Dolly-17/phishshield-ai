// Middleware to ensure user is logged in AND has role: 'admin'
const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access Forbidden: Administrator privileges required.'
    });
  }
  next();
};

module.exports = adminMiddleware;