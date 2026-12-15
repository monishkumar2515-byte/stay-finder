
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const Stay = require('./models/stay');
const User = require('./models/user');
const Booking = require('./models/booking');

const app = express();

app.use(cors());
app.use(express.json());

// Test backend
app.get('/', (req, res) => {
  res.send('StayFinder Backend is running!');
});

// Get all stays
app.get('/api/stays', async (req, res) => {
  try {
    const stays = await Stay.find();
    res.json(stays);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stays' });
  }
});

// User registration
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: 'Email already registered'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    await user.save();

    res.status(201).json({
      message: 'Registration successful!'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Registration failed'
    });
  }
});

// User login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: 'Incorrect password'
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful!',
      token,
      name: user.name
    });
  } catch (error) {
    res.status(500).json({
      message: 'Login failed'
    });
  }
});

// Create booking
app.post('/api/bookings', async (req, res) => {
  try {
    const {
      userName,
      userEmail,
      stayName,
      location,
      price
    } = req.body;

    const booking = new Booking({
      userName,
      userEmail,
      stayName,
      location,
      price
    });

    await booking.save();

    res.status(201).json({
      message: 'Booking successful!',
      booking
    });
  } catch (error) {
    res.status(500).json({
      message: 'Booking failed'
    });
  }
});

// Get all bookings
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching bookings'
    });
  }
});

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully!'))
  .catch(error => console.log('MongoDB connection error:', error));

// Start server
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
