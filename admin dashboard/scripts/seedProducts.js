

require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const Product = require('../models/Product');

const productImages = {
    mouse: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=900&q=80',
    keyboard: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    hub: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=80',
    stand: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
    speaker: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
    webcam: 'https://images.unsplash.com/photo-1616587894289-86480e533129?auto=format&fit=crop&w=900&q=80',
    lamp: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    ssd: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=900&q=80',
    headphones: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    watch: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'
};

const products = [
    {
        name: 'Wireless Mouse',
        description: 'Compact wireless mouse with adjustable DPI.',
        imageUrl: productImages.mouse,
        price: 19.99,
        category: 'Accessories',
        stock: 45
    },
    {
        name: 'Mechanical Keyboard',
        description: 'Backlit mechanical keyboard for office and gaming use.',
        imageUrl: productImages.keyboard,
        price: 79.99,
        category: 'Accessories',
        stock: 28
    },
    {
        name: 'USB-C Hub',
        description: 'Multi-port USB-C hub with HDMI, USB, and card reader.',
        imageUrl: productImages.hub,
        price: 34.5,
        category: 'Electronics',
        stock: 36
    },
    {
        name: 'Laptop Stand',
        description: 'Adjustable aluminum laptop stand.',
        imageUrl: productImages.stand,
        price: 29.99,
        category: 'Office',
        stock: 22
    },
    {
        name: 'Bluetooth Speaker',
        description: 'Portable speaker with clear audio and long battery life.',
        imageUrl: productImages.speaker,
        price: 49.99,
        category: 'Audio',
        stock: 18
    },
    {
        name: 'Webcam HD',
        description: '1080p webcam with built-in microphone.',
        imageUrl: productImages.webcam,
        price: 39.99,
        category: 'Electronics',
        stock: 31
    },
    {
        name: 'Desk Lamp',
        description: 'LED desk lamp with brightness control.',
        imageUrl: productImages.lamp,
        price: 24.99,
        category: 'Office',
        stock: 40
    },
    {
        name: 'External SSD 1TB',
        description: 'Fast portable solid-state drive for backups and files.',
        imageUrl: productImages.ssd,
        price: 109.99,
        category: 'Storage',
        stock: 14
    },
    {
        name: 'Noise Cancelling Headphones',
        description: 'Over-ear headphones with active noise cancellation.',
        imageUrl: productImages.headphones,
        price: 129.99,
        category: 'Audio',
        stock: 16
    },
    {
        name: 'Smart Watch',
        description: 'Fitness tracking smart watch with notifications.',
        imageUrl: productImages.watch,
        price: 89.99,
        category: 'Wearables',
        stock: 25
    }
];

async function seedProducts() {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is missing from .env');
    }

    await mongoose.connect(process.env.MONGO_URI);

    for (const product of products) {
        await Product.findOneAndUpdate(
            { name: product.name },
            product,
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );
    }

    console.log(`Seeded ${products.length} products`);
}

seedProducts()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
