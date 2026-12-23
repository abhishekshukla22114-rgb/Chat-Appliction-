import "dotenv/config";
import http from "http";
import connectDB from "./src/comman/config/db.js";
import app from "./src/app.js";
import { initSocket } from "./socket.io.js";

const PORT = process.env.PORT || 4000;
const server = http.createServer(app);
initSocket(server);

const start = async () => {
    await connectDB();
    server.listen(PORT, () => {
        console.log(`Server & Socket running at http://localhost:${PORT}`);
    });
};

start().catch((err) => {
    console.error("Failed to connect:", err);
});