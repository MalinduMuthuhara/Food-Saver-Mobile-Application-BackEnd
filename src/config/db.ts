import mongoose from 'mongoose';

let connectionPromise: Promise<typeof mongoose> | null = null;

const connectDB = async (): Promise<void> => {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!connectionPromise) {
        const uri = process.env.MONGODB_URI;

        if (!uri) {
            throw new Error('MONGODB_URI Is Not Configured');
        }

        connectionPromise = mongoose.connect(uri).catch((error) => {
            connectionPromise = null;
            throw error;
        });
    }

    await connectionPromise;
};

export default connectDB;
