import express from 'express'
import cors from 'cors'
import authRouter from './module/auth/auth.route.js'
import messageRoutes from "./module/message/message.routes.js"

const app = express();
app.use(express.json());

app.use(cors({
    origin: ["http://localhost:5173","http://10.126.6.31:5173"],
    credentials: true
}))
app.use('/auth', authRouter);
app.use("/messages", messageRoutes);


export default app;