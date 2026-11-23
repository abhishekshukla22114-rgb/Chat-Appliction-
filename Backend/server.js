import "dotenv/config"
import app from "./src/app.js";
import connectDB from "./src/comman/config/db.js";
import {server} from "./socket.io.js";

const  PORT = 4000 || process.env.PORT

const start = async()=>{
    //db connection
    await connectDB();
    app.listen(PORT, ()=>{
        console.log(`http://localhost:${PORT}`)
    })
}

start().catch((err) =>{
    console.error("Faild to connection",err)
})