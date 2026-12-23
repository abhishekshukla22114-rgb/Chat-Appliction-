import {Server} from "socket.io";
const userSocketMap = {};
let io;

const initSocket = (server) => {
    io = new Server(server,{
        cors:{
            credentials: true,
            origin:["http://localhost:5173"],
            methods:["GET","POST"],
        },
    });

    io.on("connection", (socket) =>{
        console.log(".................7");
        console.log("Socket Connected:",socket.id);

        const userId = socket.handshake.auth.userId;

        if(userId && userId !== "undefined"){
            userSocketMap[userId] = socket.id;
        }
        console.log("Curent MAp.........", userSocketMap);

        io.emit("getOnlineUsers", Object.keys(userSocketMap));

        socket.on("disconnect", ()=>{
            console.log("Disconnect User:", socket.id);
            delete userSocketMap[userId];
            io.emit("getOnlineUsers", Object.keys(userSocketMap));
        });
    });

    return io;
};

export const getReciverSocketID = (receiverId) =>{
    console.log("............16 diry me dal lieyaa")
    console.log("diry check.......16", receiverId)
    return userSocketMap[receiverId?.toString()];
};
console.log("Socket.io file load");
export {io, initSocket};