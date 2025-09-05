// ------------------------
// IMPORTS
// ------------------------
const express = require('express');        // Express framework
const mongoose = require('mongoose');      // ODM for MongoDB
const dotenv = require('dotenv');          // For environment variables

dotenv.config(); // Load variables from .env

// ------------------------
// INITIALIZE SERVER
// ------------------------
const app = express();
app.use(express.json()); // Middleware to parse JSON requests

// ------------------------
// CONNECT TO MONGODB
// ------------------------
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB connected successfully'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// ------------------------
// DEFINE SCHEMA & MODEL
// ------------------------
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    age: { type: Number, min: 0 },
    country: { type: String }
});

const User = mongoose.model('User', userSchema);

// ------------------------
// CRUD ROUTES
// ------------------------

// Test route
app.get('/', (req, res) => {
    res.send('Welcome to Express + MongoDB API!');
});

// CREATE - Add a new user
app.post('/users', async (req, res) => {
    try {
        const newUser = new User(req.body);
        const savedUser = await newUser.save();
        res.status(201).json(savedUser);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// READ - Get all users
app.get('/users', async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// READ - Get one user by ID
app.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// UPDATE - Update a user
app.put('/users/:id', async (req, res) => {
    try {
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedUser) return res.status(404).json({ message: 'User not found' });
        res.json(updatedUser);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE - Delete a user
app.delete('/users/:id', async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);
        if (!deletedUser) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User successfully deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ------------------------
// START SERVER
// ------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
