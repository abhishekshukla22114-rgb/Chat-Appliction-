import express from 'express'
import cors from 'cors'
import authRouter from './module/auth/auth.route.js'

const app = express();
app.use(express.json());

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))
app.use('/auth', authRouter);

export default app;