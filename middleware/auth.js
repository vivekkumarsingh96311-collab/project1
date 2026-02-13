const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Session based authentication
const auth = (req, res, next) => {
    // Check if user is authenticated
    if (req.session && req.session.user) {
        // Add user to request object
        req.user = req.session.user;
        next();
    } else {
        // Redirect to login page
        res.redirect('/auth/login');
    }
};

// JWT based authentication
const protect = async (req, res, next) => {
    try {
        let token;

        // Check for token in cookies
        if (req.cookies.token) {
            token = req.cookies.token;
        }
        // Check for token in Authorization header
        else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.redirect('/auth/login');
        }

        try {
            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-jwt-secret');
            
            // Get user from token
            req.user = await User.findById(decoded.id);
            
            if (!req.user) {
                return res.redirect('/auth/login');
            }

            next();
        } catch (err) {
            return res.redirect('/auth/login');
        }
    } catch (err) {
        console.error('Auth middleware error:', err);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Not authorized to access this route'
        });
    }
};

// Role based authorization
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).render('error', {
                title: 'Error',
                message: 'Not authorized to access this route'
            });
        }
        next();
    };
};

module.exports = {
    auth,
    protect,
    authorize
}; 