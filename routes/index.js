const express = require('express');
const router = express.Router();

// @route   GET /
// @desc    Home page
router.get('/', (req, res) => {
    res.render('home', {
        title: 'Welcome to Plotono Studio',
        user: req.user
    });
});

module.exports = router; 