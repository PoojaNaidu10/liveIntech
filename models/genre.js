const mongoose = require('mongoose');
const genreSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  name: String
});
module.exports = mongoose.model('Genre', genreSchema);
