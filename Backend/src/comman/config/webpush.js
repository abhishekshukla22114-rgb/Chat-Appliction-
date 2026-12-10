import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import * as webpush from "web-push";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

console.log("Loaded VAPID Key:", process.env.VAPID_PUBLIC_KEY ? "YES" : "NO");

webpush.setVapidDetails(
    process.env.VAPID_EMAIL || "mailto:abhishekshukla22114@gmail.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);

export default webpush;