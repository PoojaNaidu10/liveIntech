const mongoose = require('mongoose');
const castSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  name: String,
  character: String,
  profile_path: String
});
module.exports = mongoose.model('Cast', castSchema);
