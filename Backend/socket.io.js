import {Server, Socket} from "socket.io"
import http from "node:http";
import app from "./src/app.js"


const server = http.createServer(app);

const io = new Server(server,{
    cors:{
        origin:"http://localhost:5173",
        credentials:true,
    },
});

const userSocketMap = {};
export const getReciverSocketId = (reciverId)=>{
    return userSocketMap[reciverId];
};

io.on("connection", (socket)=>{
    console.log("User connected:", socket.id);
    const userId = socket.handshake.query.userId;

    if(userId && userId !== "undefined"){
        userSocketMap[userId] = socket.id;
    }
    io.emit("getOnlineUser", Object.key(userSocketMap));

    socket.on("disconnect", ()=>{
        console.log("User disconnected:", socket.id);
        if(userId){
            delete userSocketMap[userId];
        }
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });
});

export {io, server};