require('dotenv').config({ quiet: true });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

const admin = {
    name: process.env.ADMIN_NAME || 'Admin',
    email: process.env.ADMIN_EMAIL || 'rutusolanki10@gmail.com',
    password: process.env.ADMIN_PASSWORD || '9023rutu',
    role: 'admin'
};

async function seedAdmin() {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is missing from .env');
    }

    await mongoose.connect(process.env.MONGO_URI);

    const password = await bcrypt.hash(admin.password, await bcrypt.genSalt(10));
    const existingAdmin = await User.findOne({ email: admin.email });

    if (existingAdmin) {
        existingAdmin.name = admin.name;
        existingAdmin.password = password;
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log(`Updated admin user: ${admin.email}`);
    } else {
        await User.create({
            name: admin.name,
            email: admin.email,
            password,
            role: admin.role
        });
        console.log(`Created admin user: ${admin.email}`);
    }

    console.log(`Admin password: ${admin.password}`);
}

seedAdmin()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
