import "dotenv/config";
import connectDB from "./src/comman/config/db.js";
import { server } from "./socket.io.js";

const PORT = process.env.PORT || 4000;

const start = async () => {
    await connectDB();
    server.listen(PORT, () => {
        console.log(`Server & Socket running at http://localhost:${PORT}`);
    });
};

start().catch((err) => {
    console.error("Failed to connect:", err);
});