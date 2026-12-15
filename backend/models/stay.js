
const mongoose = require('mongoose');

const staySchema = new mongoose.Schema({
  name: String,
  location: String,
  price: Number,
  rating: String,
  image: String
});

module.exports = mongoose.model('Stay', staySchema);
