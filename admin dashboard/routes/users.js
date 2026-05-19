const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { ensureAuthenticated, isAdmin } = require('../config/auth');
const User = require('../models/User');

// List Users
router.get('/', ensureAuthenticated, isAdmin, async (req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.render('users/index', { users });
});

// Add User Page
router.get('/add', ensureAuthenticated, isAdmin, (req, res) => {
    res.render('users/add');
});

// Add User Handle
router.post('/add', ensureAuthenticated, isAdmin, async (req, res) => {
    const { name, password } = req.body;
    const email = req.body.email && req.body.email.trim().toLowerCase();
    const role = req.body.role === 'admin' ? 'admin' : 'user';
    let errors = [];

    if (!name || !email || !password) {
        errors.push({ msg: 'Please enter all fields' });
    }

    if (password && password.length < 6) {
        errors.push({ msg: 'Password must be at least 6 characters' });
    }

    if (errors.length > 0) {
        res.render('users/add', { errors, name, email, password, role });
    } else {
        const user = await User.findOne({ email: email });
        if (user) {
            errors.push({ msg: 'Email already exists' });
            res.render('users/add', { errors, name, email, password, role });
        } else {
            const newUser = new User({ name, email, password, role });
            const salt = await bcrypt.genSalt(10);
            newUser.password = await bcrypt.hash(password, salt);
            await newUser.save();
            req.flash('success_msg', 'User added successfully');
            res.redirect('/users');
        }
    }
});

// Edit User Page
router.get('/edit/:id', ensureAuthenticated, isAdmin, async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        req.flash('error_msg', 'User not found');
        return res.redirect('/users');
    }
    res.render('users/edit', { user });
});

// Edit User Handle
router.put('/edit/:id', ensureAuthenticated, isAdmin, async (req, res) => {
    const { name, password } = req.body;
    const email = req.body.email && req.body.email.trim().toLowerCase();
    const role = req.body.role === 'admin' ? 'admin' : 'user';
    const user = await User.findById(req.params.id);

    if (!user) {
        req.flash('error_msg', 'User not found');
        return res.redirect('/users');
    }

    let errors = [];

    if (!name || !email) {
        errors.push({ msg: 'Please enter name and email' });
    }

    if (password && password.length < 6) {
        errors.push({ msg: 'Password must be at least 6 characters' });
    }

    const existingUser = await User.findOne({ email, _id: { $ne: user._id } });
    if (existingUser) {
        errors.push({ msg: 'Email already exists' });
    }

    if (errors.length > 0) {
        user.name = name;
        user.email = email;
        user.role = role;
        return res.render('users/edit', { errors, user });
    }

    user.name = name;
    user.email = email;
    user.role = role;

    if (password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
    }

    await user.save();
    req.flash('success_msg', 'User updated successfully');
    res.redirect('/users');
});

// Delete User
router.delete('/:id', ensureAuthenticated, isAdmin, async (req, res) => {
    if (req.params.id === req.user.id) {
        req.flash('error_msg', 'You cannot delete your own account');
        return res.redirect('/users');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
        req.flash('error_msg', 'User not found');
        return res.redirect('/users');
    }

    if (user.role === 'admin') {
        const adminCount = await User.countDocuments({ role: 'admin' });
        if (adminCount <= 1) {
            req.flash('error_msg', 'At least one admin user is required');
            return res.redirect('/users');
        }
    }

    await User.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'User deleted successfully');
    res.redirect('/users');
});

module.exports = router;
