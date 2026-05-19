require('dotenv').config({ quiet: true });
const express = require('express');
const mongoose = require('mongoose');
const passport = require('passport');
const session = require('express-session');
const flash = require('./config/flash');
const methodOverride = require('method-override');
const path = require('path');
const net = require('net');
const connectDB = require('./config/db');

const app = express();


require('./config/passport')(passport);


connectDB();


app.set('view engine', 'ejs');


app.use(express.urlencoded({ extended: false }));


app.use(express.static(path.join(__dirname, 'public')));


app.use(methodOverride('_method'));


app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: true,
        saveUninitialized: true
    })
);


app.use(passport.initialize());
app.use(passport.session());

app.use(flash());


app.use((req, res, next) => {
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.error = req.flash('error');
    res.locals.user = req.user || null;
    next();
});


app.use('/', require('./routes/index'));
app.use('/users', require('./routes/users'));
app.use('/products', require('./routes/products'));
app.use('/auth', require('./routes/auth'));

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const MAX_PORT_RETRIES = 10;

function canUsePort(port) {
    return new Promise((resolve) => {
        const tester = net.createServer()
            .once('error', () => resolve(false))
            .once('listening', () => {
                tester.close(() => resolve(true));
            })
            .listen(port, HOST);
    });
}

async function startServer(port, retries = 0) {
    const isAvailable = await canUsePort(port);

    if (!isAvailable) {
        if (retries >= MAX_PORT_RETRIES) {
            console.error(`No available port found between ${PORT} and ${port}.`);
            process.exit(1);
        }

        const nextPort = port + 1;
        console.warn(`Port ${port} is already in use or blocked. Trying http://localhost:${nextPort}`);
        return startServer(nextPort, retries + 1);
    }

    const server = app.listen(port, HOST, () => {
        console.log(`Server running on http://localhost:${port}`);
    });

    server.on('error', (err) => {
        if ((err.code === 'EADDRINUSE' || err.code === 'EACCES') && retries < MAX_PORT_RETRIES) {
            const nextPort = port + 1;
            console.warn(`Port ${port} is already in use or blocked. Trying http://localhost:${nextPort}`);
            startServer(nextPort, retries + 1);
            return;
        }

        console.error(err);
        process.exit(1);
    });
}

startServer(PORT).catch((err) => {
    console.error(err);
    process.exit(1);
});
