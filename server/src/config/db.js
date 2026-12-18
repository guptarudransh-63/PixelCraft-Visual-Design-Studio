import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pixelcraft';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Database] MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error(`[Database Error] MongoDB connection failed: ${err.message}`);
    console.log(`[Database] Server will continue, some database operations may fail if Mongo is not running.`);
  }
};
