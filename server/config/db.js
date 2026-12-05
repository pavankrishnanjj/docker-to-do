const mongoose = require("mongoose");

/**
 * Connect to MongoDB using the MONGODB_URI environment variable.
 * Exits the process if the connection fails so the API does not
 * accept normal traffic without a database connection.
 */
async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI is not defined. Please configure it in server/.env."
    );
  }

  const connection = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${connection.connection.host}`);
  return connection;
}

module.exports = connectDB;
