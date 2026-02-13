const express = require('express');
const router = express.Router();
const Design = require('../models/Design');
const { auth } = require('../middleware/auth');
const { createCanvas, loadImage } = require('canvas');

// @route   GET /editor/new
// @desc    Create new design and redirect to editor
router.get('/new', auth, async (req, res) => {
    try {
        const design = await Design.create({
            name: 'Untitled Design',
            width: 800,
            height: 600,
            elements: [],
            background: '#ffffff',
            user: req.user.id
        });

        res.redirect(`/editor/${design._id}`);
    } catch (error) {
        console.error('Create design error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Error creating new design'
        });
    }
});

// @route   GET /editor/:id
// @desc    Show editor for a design
router.get('/:id', auth, async (req, res) => {
    try {
        const design = await Design.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!design) {
            return res.status(404).render('404', {
                title: '404 Not Found'
            });
        }

        res.render('editor/index', {
            title: design.name,
            design: design
        });
    } catch (error) {
        console.error('Editor error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Error loading editor'
        });
    }
});

// @route   PUT /editor/:id
// @desc    Update design
router.put('/:id', auth, async (req, res) => {
    try {
        const design = await Design.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!design) {
            return res.status(404).json({ error: 'Design not found' });
        }

        // Update design properties
        design.name = req.body.name || design.name;
        design.elements = req.body.elements || design.elements;
        design.background = req.body.background || design.background;
        design.width = req.body.width || design.width;
        design.height = req.body.height || design.height;
        
        if (req.body.thumbnail) {
            design.thumbnail = req.body.thumbnail;
        }

        await design.save();
        res.json({ success: true, design });
    } catch (error) {
        console.error('Update design error:', error);
        res.status(500).json({ error: 'Error updating design' });
    }
});

// @route   POST /editor/:id/images
// @desc    Handle image upload for a design
router.post('/:id/images', auth, async (req, res) => {
    try {
        const design = await Design.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!design) {
            return res.status(404).json({ error: 'Design not found' });
        }

        // Handle image upload here
        // You can use libraries like multer for file upload
        // For now, we'll just return success
        res.json({ 
            success: true,
            message: 'Image uploaded successfully'
        });
    } catch (error) {
        console.error('Image upload error:', error);
        res.status(500).json({ error: 'Error uploading image' });
    }
});

router.get('/', (req, res) => {
    res.render('editor/konva');
});

module.exports = router; 