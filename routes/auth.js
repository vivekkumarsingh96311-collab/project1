const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET /auth/register
// @desc    Show registration form
router.get('/register', (req, res) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    res.render('auth/register', {
        title: 'Register',
        errors: []
    });
});

// @route   POST /auth/register
// @desc    Register user
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate input
        if (!name || !email || !password) {
            return res.render('auth/register', {
                title: 'Register',
                errors: [{ msg: 'All fields are required' }]
            });
        }

        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            return res.render('auth/register', {
                title: 'Register',
                errors: [{ msg: 'User already exists' }]
            });
        }

        // Create new user
        user = new User({
            name: name,
            email: email,
            password: password
        });

        await user.save();

        // Set session
        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email
        };

        res.redirect('/dashboard');
    } catch (error) {
        console.error('Register error:', error);
        res.render('auth/register', {
            title: 'Register',
            errors: [{ msg: 'Server error' }]
        });
    }
});

// @route   GET /auth/login
// @desc    Show login form
router.get('/login', (req, res) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    res.render('auth/login', {
        title: 'Login',
        errors: []
    });
});

// @route   POST /auth/login
// @desc    Login user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.render('auth/login', {
                title: 'Login',
                errors: [{ msg: 'All fields are required' }]
            });
        }

        // Check if user exists and get password
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.render('auth/login', {
                title: 'Login',
                errors: [{ msg: 'Invalid credentials' }]
            });
        }

        // Check password
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.render('auth/login', {
                title: 'Login',
                errors: [{ msg: 'Invalid credentials' }]
            });
        }

        // Set session
        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email
        };

        res.redirect('/dashboard');
    } catch (error) {
        console.error('Login error:', error);
        res.render('auth/login', {
            title: 'Login',
            errors: [{ msg: 'Server error' }]
        });
    }
});

// @route   GET /auth/logout
// @desc    Logout user
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

module.exports = router; 