const mongoose = require('mongoose');

// Load env variables if file is imported/run independently
require('dotenv').config();

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI is not defined in the environment variables.');
    }

    // Connect to MongoDB Atlas with production-grade configurations
    const conn = await mongoose.connect(uri, {
      maxPoolSize: 10,               // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging indefinitely
      socketTimeoutMS: 45000,        // Close inactive sockets after 45s
      family: 4                      // Force IPv4 to avoid initial IPv6 lookup delays
    });

    console.log(`MongoDB Connected successfully to host: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database initial connection failed: ${error.message}`);
    process.exit(1); // Terminate process on connection failure
  }
};

// Monitor runtime connection state events
mongoose.connection.on('disconnected', () => {
  console.warn('Database connection lost. Reconnecting...');
});

mongoose.connection.on('error', (err) => {
  console.error(`Database runtime error: ${err.message}`);
});

module.exports = connectDB;
