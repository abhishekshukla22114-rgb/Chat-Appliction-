import {io} from 'socket.io-client';

let socket = null;

export function connectSocket(userId){
    console.log("Socket connect hone wla aha.......5")
    if(socket?.connected) return socket;
    console.log("socket ke under kya ha......6",socket);
    socket = io("http://localhost:3000",{
        withCredentials:true,
        auth:{userId},
        
    })
    console.log("......... userID---25",userId);
    console.log("Ab socket ke ander kya ha........7", socket);
    return socket;
}

export function getSocket(){
    return socket;
}

export function disconnectSocket(){
    if(socket){
        socket.disconnect();
        socket = null;
    }
}
