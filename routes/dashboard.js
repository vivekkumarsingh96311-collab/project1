const express = require('express');
const router = express.Router();
const Design = require('../models/Design');
const { auth } = require('../middleware/auth');

// @route   GET /dashboard
// @desc    Show dashboard with user's designs
router.get('/', auth, async (req, res) => {
    try {
        // Get user's designs
        const designs = await Design.find({ user: req.user.id })
            .sort({ updatedAt: -1 }); // Sort by latest first

        res.render('dashboard/index', {
            title: 'Dashboard',
            designs: designs
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Error loading dashboard'
        });
    }
});

// @route   POST /dashboard/designs
// @desc    Create new design from template
router.post('/designs', auth, async (req, res) => {
    try {
        const { name, width, height } = req.body;

        // Create new design
        const design = await Design.create({
            name: name || 'Untitled Design',
            width: width || 800,
            height: height || 600,
            elements: [],
            background: '#ffffff',
            user: req.user.id
        });

        res.json(design);
    } catch (error) {
        console.error('Create design error:', error);
        res.status(500).json({ error: 'Error creating design' });
    }
});

// @route   DELETE /dashboard/designs/:id
// @desc    Delete design
router.delete('/designs/:id', auth, async (req, res) => {
    try {
        const design = await Design.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!design) {
            return res.status(404).json({ error: 'Design not found' });
        }

        await design.remove();
        res.json({ success: true });
    } catch (error) {
        console.error('Delete design error:', error);
        res.status(500).json({ error: 'Error deleting design' });
    }
});

// @route   POST /dashboard/designs/:id/duplicate
// @desc    Duplicate design
router.post('/designs/:id/duplicate', auth, async (req, res) => {
    try {
        const design = await Design.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!design) {
            return res.status(404).json({ error: 'Design not found' });
        }

        // Create new design with same properties
        const newDesign = await Design.create({
            name: `${design.name} (Copy)`,
            width: design.width,
            height: design.height,
            elements: design.elements,
            background: design.background,
            user: req.user.id
        });

        res.json(newDesign);
    } catch (error) {
        console.error('Duplicate design error:', error);
        res.status(500).json({ error: 'Error duplicating design' });
    }
});

module.exports = router; 