const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('Ensure MongoDB is installed and running locally, or update MONGODB_URI in the .env file.');
    // Do not crash the process; allow the server to boot up so the user can inspect pages/UI.
  }
};

module.exports = connectDB;
