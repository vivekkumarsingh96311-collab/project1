const express = require('express');
const router = express.Router();
const Design = require('../models/Design');
const auth = require('../middleware/auth');

// @route   DELETE /designs/:id
// @desc    Delete a design
router.delete('/:id', auth, async (req, res) => {
    try {
        const design = await Design.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!design) {
            return res.status(404).json({ error: 'Design not found' });
        }

        await design.remove();
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   POST /designs/:id/duplicate
// @desc    Duplicate a design
router.post('/:id/duplicate', auth, async (req, res) => {
    try {
        const design = await Design.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!design) {
            return res.status(404).json({ error: 'Design not found' });
        }

        // Create new design with same properties
        const newDesign = new Design({
            name: `${design.name} (Copy)`,
            width: design.width,
            height: design.height,
            background: design.background,
            elements: design.elements,
            user: req.user._id
        });

        await newDesign.save();
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router; 