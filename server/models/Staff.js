const mongoose = require('mongoose');

const StaffSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  password: { type: String, required: true }, // store hashed password
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Staff', StaffSchema);
