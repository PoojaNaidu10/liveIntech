const mongoose = require('mongoose');
const movieSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  title: String,
  overview: String,
  release_date: String,
  popularity: Number,
  vote_average: Number,
  vote_count: Number,
  revenue: Number,
  genres: [{ type: Number, ref: 'Genre' }],
  cast: [{ type: Number, ref: 'Cast' }]
});
module.exports = mongoose.model('Movie', movieSchema);
