import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

async function connectDB() {
    try {
        const MongosUri = process.env.MongoDB;
        if(!MongosUri) throw new Error("MongoDB URI is not defined in environment variables");

        const connectionInstance = await mongoose.connect(MongosUri);
        console.log("Database connected successfully:", connectionInstance.connection.host);
    }catch(error){
        console.error("MongoDB connection faild:", error.message);
        process.exit(1);
    }
};

export default connectDB;