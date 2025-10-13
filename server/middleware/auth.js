import jwt from 'jsonwebtoken';
import Employee from '../models/Employee.js';

// JWT Secret (should be in environment variables in production)
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Middleware to verify JWT token
export const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({ 
                error: 'Access token required',
                message: 'Please provide a valid authentication token' 
            });
        }

        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Fetch user from database
        const employee = await Employee.findById(decoded.userId).select('-password');
        
        if (!employee) {
            return res.status(401).json({ 
                error: 'Invalid token',
                message: 'User not found' 
            });
        }

        if (!employee.isActive) {
            return res.status(401).json({ 
                error: 'Account deactivated',
                message: 'Your account has been deactivated' 
            });
        }

        // Add user info to request object
        req.user = employee;
        req.userId = employee._id;
        req.userRole = employee.role;
        
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                error: 'Invalid token',
                message: 'The provided token is invalid' 
            });
        } else if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                error: 'Token expired',
                message: 'Your token has expired, please login again' 
            });
        }
        
        console.error('Authentication error:', error);
        return res.status(500).json({ 
            error: 'Authentication failed',
            message: 'An error occurred during authentication' 
        });
    }
};

// Middleware to check if user is admin
export const requireAdmin = (req, res, next) => {
    if (!req.user || req.userRole !== 'admin') {
        return res.status(403).json({ 
            error: 'Access denied',
            message: 'Admin access required' 
        });
    }
    next();
};

// Middleware to check if user can access resource (own data or admin)
export const requireOwnershipOrAdmin = (req, res, next) => {
    const targetUserId = parseInt(req.params.id || req.params.userId);
    const currentUserId = req.userId;
    const isAdmin = req.userRole === 'admin';
    
    // User can access their own data or admin can access any data
    if (currentUserId === targetUserId || isAdmin) {
        return next();
    }
    
    return res.status(403).json({ 
        error: 'Access denied',
        message: 'You can only access your own data' 
    });
};

// Function to generate JWT token
export const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
};

// Function to generate refresh token (longer lived)
export const generateRefreshToken = (userId) => {
    return jwt.sign(
        { userId, type: 'refresh' },
        JWT_SECRET,
        { expiresIn: '30d' }
    );
};

// Middleware to verify refresh token
export const verifyRefreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        
        if (!refreshToken) {
            return res.status(401).json({ 
                error: 'Refresh token required',
                message: 'Please provide a refresh token' 
            });
        }

        const decoded = jwt.verify(refreshToken, JWT_SECRET);
        
        if (decoded.type !== 'refresh') {
            return res.status(401).json({ 
                error: 'Invalid token type',
                message: 'Please provide a valid refresh token' 
            });
        }

        const employee = await Employee.findById(decoded.userId).select('-password');
        
        if (!employee || !employee.isActive) {
            return res.status(401).json({ 
                error: 'Invalid refresh token',
                message: 'User not found or inactive' 
            });
        }

        req.user = employee;
        req.userId = employee._id;
        
        next();
    } catch (error) {
        console.error('Refresh token error:', error);
        return res.status(401).json({ 
            error: 'Invalid refresh token',
            message: 'The provided refresh token is invalid or expired' 
        });
    }
};

export default {
    authenticateToken,
    requireAdmin,
    requireOwnershipOrAdmin,
    generateToken,
    generateRefreshToken,
    verifyRefreshToken
};
