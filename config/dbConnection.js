import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Prefer a full connection string. DB_USERNAME/DB_PASSWORD with the original
// Atlas host is kept as a fallback for existing deployments.
const mongoURI =
    process.env.MONGODB_URI ||
    `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@speakx.y2ih0.mongodb.net/speakxquestions`;

const RETRY_MS = 30000;

export const isDBConnected = () => mongoose.connection.readyState === 1;

// Never exit on a failed connection: the gRPC server runs next to the Express
// server, and if this process dies every API request fails with ECONNREFUSED.
// Keep the server up and retry instead.
const connectDB = async () => {
    try {
        await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 10000 });
        console.log('Connected to MongoDB');
    } catch (err) {
        console.error(`MongoDB connection error, retrying in ${RETRY_MS / 1000}s:`, err.message);
        setTimeout(connectDB, RETRY_MS);
    }
};

export default connectDB;
