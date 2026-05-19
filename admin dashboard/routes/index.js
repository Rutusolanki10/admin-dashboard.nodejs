const express = require('express');
const router = express.Router();
const { ensureAuthenticated, isAdmin } = require('../config/auth');
const User = require('../models/User');
const Product = require('../models/Product');

// Dashboard
router.get('/', ensureAuthenticated, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalProducts = await Product.countDocuments();
        const recentProducts = await Product.find().sort({ createdAt: -1 }).limit(4);

        // Simple report: count users by role
        const adminCount = await User.countDocuments({ role: 'admin' });
        const userCount = await User.countDocuments({ role: 'user' });

        res.render('dashboard', {
            user: req.user,
            totalUsers,
            totalProducts,
            recentProducts,
            report: {
                adminCount,
                userCount
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
