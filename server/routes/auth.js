import express from 'express';
import Employee from '../models/Employee.js';
import { 
    generateToken, 
    generateRefreshToken, 
    verifyRefreshToken,
    authenticateToken 
} from '../middleware/auth.js';
import { eventLogger } from '../utils/logger.js';

const router = express.Router();

// POST /api/auth/login - User login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ 
                error: 'Missing credentials',
                message: 'Email and password are required' 
            });
        }

        // Find user by email
        const employee = await Employee.findOne({ email: email.toLowerCase() });
        
        if (!employee) {
            return res.status(401).json({ 
                error: 'Invalid credentials',
                message: 'No account found with this email' 
            });
        }

        // Check if account is active
        if (!employee.isActive) {
            return res.status(401).json({ 
                error: 'Account deactivated',
                message: 'Your account has been deactivated. Please contact administrator.' 
            });
        }

        // Verify password
        const isPasswordValid = await employee.comparePassword(password);
        
        if (!isPasswordValid) {
            return res.status(401).json({ 
                error: 'Invalid credentials',
                message: 'Incorrect password' 
            });
        }

        // Generate tokens
        const accessToken = generateToken(employee._id);
        const refreshToken = generateRefreshToken(employee._id);

        // Update last login
        employee.lastLogin = new Date();
        await employee.save();

        // Log login event
        eventLogger.info('User logged in', {
            userId: employee._id,
            email: employee.email,
            name: employee.name,
            timestamp: new Date().toISOString()
        });

        // Return user data and tokens
        const userResponse = employee.toPublicJSON();
        
        res.json({
            message: 'Login successful',
            user: userResponse,
            accessToken,
            refreshToken,
            expiresIn: '7d'
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            error: 'Login failed',
            message: 'An error occurred during login' 
        });
    }
});

// POST /api/auth/refresh - Refresh access token
router.post('/refresh', async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({ 
                error: 'Refresh token required',
                message: 'Please provide a refresh token' 
            });
        }

        // Use refresh token middleware
        verifyRefreshToken(req, res, async (err) => {
            if (err) return;

            // Generate new access token
            const newAccessToken = generateToken(req.userId);
            const newRefreshToken = generateRefreshToken(req.userId);

            res.json({
                message: 'Token refreshed successfully',
                accessToken: newAccessToken,
                refreshToken: newRefreshToken,
                expiresIn: '7d'
            });
        });

    } catch (error) {
        console.error('Token refresh error:', error);
        res.status(500).json({ 
            error: 'Token refresh failed',
            message: 'An error occurred while refreshing the token' 
        });
    }
});

// POST /api/auth/logout - User logout (optional, client-side mostly)
router.post('/logout', authenticateToken, async (req, res) => {
    try {
        // Log logout event
        eventLogger.info('User logged out', {
            userId: req.userId,
            email: req.user.email,
            name: req.user.name,
            timestamp: new Date().toISOString()
        });

        res.json({
            message: 'Logout successful'
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ 
            error: 'Logout failed',
            message: 'An error occurred during logout' 
        });
    }
});

// GET /api/auth/me - Get current user profile
router.get('/me', authenticateToken, async (req, res) => {
    try {
        res.json({
            user: req.user.toPublicJSON()
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ 
            error: 'Failed to get profile',
            message: 'An error occurred while fetching profile' 
        });
    }
});

// PUT /api/auth/me - Update current user profile
router.put('/me', authenticateToken, async (req, res) => {
    try {
        const { name, position, notificationPreference } = req.body;
        const userId = req.userId;

        // Find and update user
        const employee = await Employee.findById(userId);
        
        if (!employee) {
            return res.status(404).json({ 
                error: 'User not found',
                message: 'User profile not found' 
            });
        }

        // Update allowed fields
        if (name) employee.name = name.trim();
        if (position) employee.position = position.trim();
        if (notificationPreference && ['email', 'sms'].includes(notificationPreference)) {
            employee.notificationPreference = notificationPreference;
        }

        await employee.save();

        res.json({
            message: 'Profile updated successfully',
            user: employee.toPublicJSON()
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ 
            error: 'Profile update failed',
            message: 'An error occurred while updating profile' 
        });
    }
});

// PUT /api/auth/change-password - Change password
router.put('/change-password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.userId;

        // Validate input
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ 
                error: 'Missing passwords',
                message: 'Current password and new password are required' 
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ 
                error: 'Weak password',
                message: 'New password must be at least 6 characters long' 
            });
        }

        // Find user
        const employee = await Employee.findById(userId);
        
        if (!employee) {
            return res.status(404).json({ 
                error: 'User not found',
                message: 'User not found' 
            });
        }

        // Verify current password
        const isCurrentPasswordValid = await employee.comparePassword(currentPassword);
        
        if (!isCurrentPasswordValid) {
            return res.status(401).json({ 
                error: 'Invalid current password',
                message: 'The current password you entered is incorrect' 
            });
        }

        // Update password (will be automatically hashed by pre-save middleware)
        employee.password = newPassword;
        await employee.save();

        // Log password change
        eventLogger.info('Password changed', {
            userId: employee._id,
            email: employee.email,
            timestamp: new Date().toISOString()
        });

        res.json({
            message: 'Password changed successfully'
        });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ 
            error: 'Password change failed',
            message: 'An error occurred while changing password' 
        });
    }
});

// POST /api/auth/verify-token - Verify if token is valid
router.post('/verify-token', authenticateToken, async (req, res) => {
    try {
        res.json({
            valid: true,
            user: req.user.toPublicJSON()
        });
    } catch (error) {
        console.error('Token verification error:', error);
        res.status(500).json({ 
            error: 'Token verification failed',
            message: 'An error occurred while verifying token' 
        });
    }
});

export default router;
