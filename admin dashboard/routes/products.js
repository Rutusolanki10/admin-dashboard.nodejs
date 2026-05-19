const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../config/auth');
const Product = require('../models/Product');

const defaultProductImage = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80';

function cleanProductInput(body) {
    return {
        name: body.name ? body.name.trim() : '',
        description: body.description ? body.description.trim() : '',
        imageUrl: body.imageUrl ? body.imageUrl.trim() : defaultProductImage,
        price: Number(body.price),
        category: body.category ? body.category.trim() : 'General',
        stock: Number.parseInt(body.stock, 10) || 0
    };
}

// List Products
router.get('/', ensureAuthenticated, async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 });
    res.render('products/index', { products });
});

// Add Product Page
router.get('/add', ensureAuthenticated, (req, res) => {
    res.render('products/add');
});

// Add Product Handle
router.post('/add', ensureAuthenticated, async (req, res) => {
    const newProduct = new Product(cleanProductInput(req.body));
    await newProduct.save();
    req.flash('success_msg', 'Product added successfully');
    res.redirect('/products');
});

// Edit Product Page
router.get('/edit/:id', ensureAuthenticated, async (req, res) => {
    const product = await Product.findById(req.params.id);
    res.render('products/edit', { product });
});

// Edit Product Handle
router.put('/edit/:id', ensureAuthenticated, async (req, res) => {
    await Product.findByIdAndUpdate(req.params.id, cleanProductInput(req.body));
    req.flash('success_msg', 'Product updated successfully');
    res.redirect('/products');
});

// Delete Product
router.delete('/:id', ensureAuthenticated, async (req, res) => {
    await Product.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Product deleted successfully');
    res.redirect('/products');
});

module.exports = router;
