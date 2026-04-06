/**
 * Role-Based Access Control (RBAC) Middleware
 * 
 * This is a factory function that returns middleware.
 * It checks if the authenticated user's role is allowed to access the route.
 * 
 * Usage: router.get('/admin-only', authorize('admin'), handler)
 *        router.get('/analyst-plus', authorize('analyst', 'admin'), handler)
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // req.user is set by auth middleware
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    // Check if user's role is in the allowed roles array
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not authorized to access this resource`
      });
    }

    // User has required role, proceed to controller
    next();
  };
};

/**
 * Permission-based middleware for specific operations
 * 
 * Defines what each role can do:
 * - viewer: read-only
 * - analyst: read + create/update (own records) + analytics
 * - admin: full access (all CRUD + user management)
 */
const checkPermission = (permission) => {
  return (req, res, next) => {
    const userRole = req.user.role;
    
    const permissions = {
      viewer: ['read'],
      analyst: ['read', 'create', 'update', 'analytics'],
      admin: ['read', 'create', 'update', 'delete', 'analytics', 'manage_users']
    };

    if (!permissions[userRole].includes(permission)) {
      return res.status(403).json({
        success: false,
        message: `Permission '${permission}' denied for role '${userRole}'`
      });
    }

    next();
  };
};

module.exports = { authorize, checkPermission };