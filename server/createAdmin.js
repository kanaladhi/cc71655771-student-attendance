// createAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Admin = require('./models/Admin');

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/college';

async function createAdmin(username, password) {
  await mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });

  const admin = new Admin({ username, password }); // no hashing
  await admin.save();

  console.log('Admin created:', username);
  mongoose.disconnect();
}


// usage from command line: node createAdmin.js admin1 secret123
const [,, username, password] = process.argv;
if (!username || !password) {
  console.error('Usage: node createAdmin.js <username> <password>');
  process.exit(1);
}
createAdmin(username, password).catch(err => {
  console.error(err);
  process.exit(1);
});
