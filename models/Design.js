const mongoose = require('mongoose');

const DesignSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        default: 'Untitled Design'
    },
    width: {
        type: Number,
        required: true,
        default: 800
    },
    height: {
        type: Number,
        required: true,
        default: 600
    },
    background: {
        type: String,
        default: '#ffffff'
    },
    elements: [{
        type: {
            type: String,
            enum: ['text', 'image', 'rect', 'circle', 'triangle'],
            required: true
        },
        x: Number,
        y: Number,
        width: Number,
        height: Number,
        rotation: Number,
        scaleX: Number,
        scaleY: Number,
        text: String,
        fontSize: Number,
        fontFamily: String,
        color: String,
        src: String,
        fill: String,
        stroke: String,
        strokeWidth: Number
    }],
    thumbnail: {
        type: String,
        default: ''
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sharedWith: [{
        email: String,
        role: {
            type: String,
            enum: ['viewer', 'editor'],
            default: 'viewer'
        }
    }]
}, {
    timestamps: true
});

// Virtual for design URL
DesignSchema.virtual('url').get(function() {
    return `/editor/${this._id}`;
});

// Create thumbnail URL
DesignSchema.methods.getThumbnailUrl = function() {
    return this.thumbnail ? this.thumbnail : '/images/default-thumbnail.png';
};

module.exports = mongoose.model('Design', DesignSchema); 